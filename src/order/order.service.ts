import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderStatus, UpdateOrderDto } from './dto/update-order.dto';
import { UserRole } from 'src/user/dto/Enums';
import { Order, OrderItem, PaymentMethod } from './entities/order.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from 'src/cart/entities/cart.entity';
import { Product } from 'src/product/entities/product.entity';
import { User } from 'src/user/entities/user.entity';
import { Tax } from 'src/tax/entities/tax.entity';
import { CartItem } from 'src/cart/entities/cart-item.entity';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { UpdatePaidCashDto } from './dto/update-paid.dto';
import { Cron, CronExpression } from '@nestjs/schedule';
import { QueryOrderDto } from './dto/query-order.dto';

interface ReqUser { id: number, email?: string, role?: UserRole }


@Injectable()
export class OrderService {

  private stripe: Stripe;

  constructor(
    @InjectRepository(Order) private readonly order: Repository<Order>,
    @InjectRepository(Cart) private readonly cart: Repository<Cart>,
    @InjectRepository(Product) private readonly product: Repository<Product>,
    @InjectRepository(User) private readonly user: Repository<User>,
    @InjectRepository(Tax) private readonly tax: Repository<Tax>,
    @InjectRepository(CartItem) private readonly cartItem: Repository<CartItem>,

    private readonly configService: ConfigService,
  ) {
    this.stripe = new Stripe(
      this.configService.get<string>('STRIPE_SECRET_KEY')!,
    );
  }


  async create(createOrderDto: CreateOrderDto, req: ReqUser): Promise<{ order: Order; checkoutUrl?: string }> {
    const userId = req.id;
    const { shippingAddress, paymentMethodType } = createOrderDto;

    const cart = await this.cart.findOne({ where: { userId }, relations: ['cartItems', 'cartItems.product', 'coupon'] });

    if (!cart || cart.cartItems.length === 0) {
      throw new BadRequestException(`Cart Is Empty`);
    }

    const systemTax = await this.tax.findOne({ where: {} });
    const taxPrice = systemTax ? Number(systemTax.taxPrice) : 0;
    const shippingPrice = systemTax ? Number(systemTax.shippingPrice) : 0;

    let calculatedBasePrice = 0;

    const orderItems: OrderItem[] = cart.cartItems.map((item) => {
      const finalPrice = item.product.priceAfterDiscount > 0
        ? Number(item.product.priceAfterDiscount)
        : Number(item.product.price);

      calculatedBasePrice += finalPrice * item.quantity;

      return {
        productId: item.product.id,
        title: item.product.title,
        quantity: item.quantity,
        color: item.color,
        price: finalPrice,
      };
    });

    if (cart.totalPriceAfterDiscount > 0 && cart.totalPrice > 0) {
      calculatedBasePrice = Number(cart.totalPriceAfterDiscount);
    }

    const totalOrderPrice = calculatedBasePrice + taxPrice + shippingPrice;

    const newOrder = this.order.create({
      userId,
      shippingAddress,
      paymentMethodType,
      cartItems: orderItems,
      taxPrice,
      shippingPrice,
      totalOrderPrice,
      isPaid: paymentMethodType === PaymentMethod.CASH,
    });

    if (paymentMethodType === PaymentMethod.CASH) {
      const savedOrder = await this.order.save(newOrder);

      for (const item of cart.cartItems) {
        item.product.quantity -= item.quantity;
        item.product.sold += item.quantity;
        await this.product.save(item.product);
      }
      await this.cartItem.delete({ cart: { id: cart.id } });
      cart.totalPrice = 0;
      cart.totalPriceAfterDiscount = 0;
      cart.coupon = null;
      await this.cart.save(cart);
      return { order: savedOrder };
    }

    if (paymentMethodType === PaymentMethod.CARD) {
      const savedOrder = await this.order.save(newOrder);

      const stripeBasePrice = Math.max(1, Math.round(calculatedBasePrice * 100));
      const stripeShippingPrice = Math.round(shippingPrice * 100);
      const stripeTaxPrice = Math.round(taxPrice * 100);

      const lineItems = [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: 'Order Products' },
            unit_amount: stripeBasePrice,
          },
          quantity: 1,
        },
      ];

      if (stripeShippingPrice > 0) {
        lineItems.push({
          price_data: {
            currency: 'usd',
            product_data: { name: 'Shipping' },
            unit_amount: stripeShippingPrice,
          },
          quantity: 1,
        });
      }

      if (stripeTaxPrice > 0) {
        lineItems.push({
          price_data: {
            currency: 'usd',
            product_data: { name: 'Tax' },
            unit_amount: stripeTaxPrice,
          },
          quantity: 1,
        });
      }

      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'payment',
        customer_email: req.email || undefined,
        line_items: lineItems,
        success_url: 'http://localhost:3000/orders/success?session_id={CHECKOUT_SESSION_ID}',
        cancel_url: 'http://localhost:3000/cart',
        metadata: {
          orderId: savedOrder.id.toString(),
          userId: userId.toString(),
        },
      });

      savedOrder.stripeSessionId = session.id;
      await this.order.save(savedOrder);

      return {
        order: savedOrder,
        checkoutUrl: session.url ?? undefined,
      };
    }

    throw new BadRequestException('Invalid Payment Method');
  }


  async handleStripeWebhook(rawBody: Buffer, signature: string) {
    let event: any;

    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        this.configService.get<string>('STRIPE_WEBHOOK_SECRET')!,
      );
    } catch (error) {
      throw new BadRequestException(`Webhook Error: ${error.message}`);
    }

    try {
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as any;

        let order = await this.order.findOne({
          where: { stripeSessionId: session.id },
        });

        if (!order && session.metadata?.orderId) {
          order = await this.order.findOne({ where: { id: Number(session.metadata.orderId) } });
        }

        if (!order) {
          console.log('Order not found for session:', session.id);
          return { received: true };
        }

        if (order.isPaid) {
          console.log('Order already marked as paid.');
          return { received: true };
        }

        let items: any[] = [];
        try {
          items = typeof order.cartItems === 'string' ? JSON.parse(order.cartItems) : order.cartItems;
        } catch (e) {
          console.error('Failed to parse cartItems JSON:', e);
        }

        if (Array.isArray(items)) {
          for (const item of items) {
            try {
              const pId = item.productId || item.id;
              if (!pId) continue;

              const product = await this.product.findOne({ where: { id: pId } });
              if (product) {
                product.quantity -= Number(item.quantity || 1);
                product.sold += Number(item.quantity || 1);
                await this.product.save(product);
              }
            } catch (prodError) {
              console.error(`Error updating product ID ${item?.productId}:`, prodError.message);
            }
          }
        }

        order.isPaid = true;
        order.paidAt = new Date();
        await this.order.save(order);

        const cart = await this.cart.findOne({ where: { userId: order.userId } });

        if (cart) {
          await this.cartItem.delete({ cart: { id: cart.id } });

          await this.cart.update(cart.id, {
            totalPrice: 0,
            totalPriceAfterDiscount: 0,
            coupon: null,
          });
          console.log('SUCCESS: Cart cleared completely.');
        } else {
          console.log('No cart found to clear for this user.');
        }
      }

      // ✨ هاندلر جديد: التعامل مع انتهاء صلاحية جلسة الدفع
      if (event.type === 'checkout.session.expired') {
        const session = event.data.object as any;

        let order = await this.order.findOne({
          where: { stripeSessionId: session.id },
        });

        if (!order && session.metadata?.orderId) {
          order = await this.order.findOne({ where: { id: Number(session.metadata.orderId) } });
        }

        if (!order) {
          console.log('Order not found for expired session:', session.id);
          return { received: true };
        }

        if (order.isPaid) {
          console.log('Order already paid, ignoring expiration event.');
          return { received: true };
        }

        order.status = OrderStatus.Cancelled;
        await this.order.save(order);
        console.log(`Order ${order.id} marked as CANCELLED due to session expiration.`);
      }
    } catch (error) {
      console.error('CRITICAL WEBHOOK ERROR:', error);
      throw new BadRequestException(`Webhook Logic Failed: ${error.message}`);
    }

    return { received: true };
  }

  @Cron(CronExpression.EVERY_HOUR)
  async cancelStalePendingOrders(): Promise<{ cancelled: number }> {
    const cutoff = new Date();
    cutoff.setHours(cutoff.getHours() - 24);

    const staleOrders = await this.order.find({
      where: {
        paymentMethodType: PaymentMethod.CARD,
        isPaid: false,
        status: OrderStatus.Pending,
      },
    });

    const toCancel = staleOrders.filter((o) => new Date(o.createdAt) < cutoff);

    for (const order of toCancel) {
      order.status = OrderStatus.Cancelled;
      await this.order.save(order);
    }

    console.log(`Cancelled ${toCancel.length} stale pending orders.`);
    return { cancelled: toCancel.length };
  }

  async findAll(): Promise<Order[]> {
    return await this.order.find({ relations: ['user'] });
  }

  async findOne(req: ReqUser): Promise<Order[]> {
    const userId = req.id;
    return await this.order.find({ where: { userId }, relations: ['user'] });
  }

  async findOneOrder(id: number): Promise<Order> {
    const order = await this.order.findOne({ where: { id }, relations: ['user'] });
    if (!order) {
      throw new NotFoundException(
        'Order not found',
      );
    }
    return order;
  }

  async updateOrderStatus(updateOrderDto: UpdateOrderDto): Promise<Order> {
    const order = await this.order.findOne({ where: { id: updateOrderDto.orderId }, relations: ['user'] });
    if (!order) {
      throw new NotFoundException(
        'Order not found',
      );
    }
    if (order.status === OrderStatus.Delivered) {
      throw new BadRequestException(
        'Order is already delivered',
      );
    }
    order.status = updateOrderDto.status;
    order.isDelivered = updateOrderDto.status === OrderStatus.Delivered;
    order.deliveredAt = order.isDelivered ? new Date() : null;
    return await this.order.save(order);
  }

  async cashOrderPaid(updatePaidCashDto: UpdatePaidCashDto): Promise<Order> {
    const order = await this.order.findOne({ where: { id: updatePaidCashDto.orderId }, relations: ['user'] });
    if (!order) {
      throw new NotFoundException(
        'Order not found',
      );
    }
    order.isPaid = updatePaidCashDto.isPaid;
    order.paidAt = new Date();
    return await this.order.save(order);
  }




  // Dashboard For Admin 

  async findAllAdmin(query: QueryOrderDto): Promise<{
    data: Order[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const {
      status,
      paymentMethodType,
      isPaid,
      startDate,
      endDate,
      search,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const qb = this.order
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user');

    if (status) {
      qb.andWhere('order.status = :status', { status });
    }

    if (paymentMethodType) {
      qb.andWhere('order.paymentMethodType = :paymentMethodType', { paymentMethodType });
    }

    if (isPaid !== undefined) {
      qb.andWhere('order.isPaid = :isPaid', { isPaid });
    }

    if (startDate) {
      qb.andWhere('order.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      qb.andWhere('order.createdAt <= :endDate', { endDate });
    }

    if (search) {
      const isNumeric = !isNaN(Number(search));
      if (isNumeric) {
        qb.andWhere('order.id = :searchId', { searchId: Number(search) });
      } else {
        qb.andWhere('(user.email ILIKE :search OR user.name ILIKE :search)', {
          search: `%${search}%`,
        });
      }
    }

    qb.orderBy(`order.${sortBy}`, sortOrder)
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
    };
  }

  async getOrderStats(): Promise<{
    totalOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    paidOrders: number;
    unpaidOrders: number;
    cashOrders: number;
    cardOrders: number;
    todayOrders: number;
    thisMonthRevenue: number;
  }> {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      pendingOrders,
      deliveredOrders,
      cancelledOrders,
      paidOrders,
      unpaidOrders,
      cashOrders,
      cardOrders,
      todayOrders,
    ] = await Promise.all([
      this.order.count(),
      this.order.count({ where: { status: OrderStatus.Pending } }),
      this.order.count({ where: { status: OrderStatus.Delivered } }),
      this.order.count({ where: { status: OrderStatus.Cancelled } }),
      this.order.count({ where: { isPaid: true } }),
      this.order.count({ where: { isPaid: false } }),
      this.order.count({ where: { paymentMethodType: PaymentMethod.CASH } }),
      this.order.count({ where: { paymentMethodType: PaymentMethod.CARD } }),
      this.order
        .createQueryBuilder('order')
        .where('order.createdAt >= :startOfToday', { startOfToday })
        .getCount(),
    ]);

    const revenueResult = await this.order
      .createQueryBuilder('order')
      .select('SUM(order.totalOrderPrice)', 'sum')
      .where('order.isPaid = true')
      .getRawOne();

    const monthRevenueResult = await this.order
      .createQueryBuilder('order')
      .select('SUM(order.totalOrderPrice)', 'sum')
      .where('order.isPaid = true')
      .andWhere('order.paidAt >= :startOfMonth', { startOfMonth })
      .getRawOne();

    return {
      totalOrders,
      totalRevenue: Number(revenueResult?.sum) || 0,
      pendingOrders,
      deliveredOrders,
      cancelledOrders,
      paidOrders,
      unpaidOrders,
      cashOrders,
      cardOrders,
      todayOrders,
      thisMonthRevenue: Number(monthRevenueResult?.sum) || 0,
    };
  }


}
