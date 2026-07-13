import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { Product } from 'src/product/entities/product.entity';
import { User } from 'src/user/entities/user.entity';
import { Coupon } from 'src/coupon/entities/coupon.entity';

interface ReqPayload {
  id: number;
  email?: string;
  role?: string;
}

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart) private cart: Repository<Cart>,
    @InjectRepository(CartItem) private cartItem: Repository<CartItem>,
    @InjectRepository(Product) private product: Repository<Product>,
    @InjectRepository(User) private user: Repository<User>,
    @InjectRepository(Coupon) private coupon: Repository<Coupon>,
  ) { }

  async applyCoupon(couponName: string, req: ReqPayload): Promise<Cart> {
    const userId = req.id;
    const cart = await this.cart.findOne({
      where: { userId },
      relations: ['cartItems', 'cartItems.product', 'coupon'],
    });
    if (!cart) {
      throw new NotFoundException('Cart not found! Add items to cart first.');
    }

    const coupon = await this.coupon.findOne({ where: { name: couponName } });
    if (!coupon) {
      throw new NotFoundException('Invalid coupon code!');
    }
    if (coupon.expirdate && new Date() > new Date(coupon.expirdate)) {
      throw new BadRequestException('This coupon has expired!');
    }
    if (cart.coupon) {
      throw new ConflictException("Cart Already Have A Coupon ")
    }
    cart.coupon = coupon;
    this.calculateCartTotals(cart);
    return await this.cart.save(cart);
  }

  private calculateCartTotals(cart: Cart): void {
    cart.totalPrice = cart.cartItems.reduce((total, item) => {
      let price = 0;
      if (item.product.priceAfterDiscount > 0) {
        price = item.product ? Number(item.product.priceAfterDiscount) : 0;
      }
      else {
        price = item.product ? Number(item.product.price) : 0;
      }
      return total + (item.quantity * price);
    }, 0);

    if (!cart.coupon) {
      cart.totalPriceAfterDiscount = cart.totalPrice;
    } else {
      let totalDiscountPercentage = cart.coupon.discount;
      if (totalDiscountPercentage > 100) totalDiscountPercentage = 100;

      const discountAmount = (cart.totalPrice * totalDiscountPercentage) / 100;
      cart.totalPriceAfterDiscount = cart.totalPrice - discountAmount;
    }
  }

  async create(createCartDto: CreateCartDto, req: ReqPayload): Promise<Cart> {
    const userId = req.id;

    let cart = await this.cart.findOne({
      where: { userId },
      relations: ['cartItems', 'cartItems.product', 'coupon'],
    });

    if (!cart) {
      cart = this.cart.create({
        userId,
        cartItems: [],
        totalPrice: 0,
        totalPriceAfterDiscount: 0,
        coupon: null,
      });
      cart = await this.cart.save(cart);
    }

    for (const itemDto of createCartDto.items) {
      const { productId, quantity, color } = itemDto;

      const product = await this.product.findOne({ where: { id: productId } });
      if (!product) {
        throw new NotFoundException(`Product with ID ${productId} not Found!`);
      }
      if (color && !product.color.includes(color)) {
        throw new BadRequestException("Please provide a valid color for this product");
      }

      const existingItem = cart.cartItems.find(
        (item) => item.productId === productId && item.color === color,
      );

      if (existingItem) {
        if (existingItem.quantity + quantity > product.quantity) {
          throw new BadRequestException(`Product quantity exceeded available stock. Available: ${product.quantity}`);
        }
        existingItem.quantity += quantity;
        await this.cartItem.save(existingItem);
      } else {
        if (quantity && quantity > product.quantity) {
          throw new BadRequestException(`Product quantity exceeded available stock. Available: ${product.quantity}`);
        }

        const newItem = this.cartItem.create({
          productId,
          product,
          quantity,
          color,
          // cart: cart,
        });

        const savedItem = await this.cartItem.save(newItem);
        savedItem.product = product;
        cart.cartItems.push(savedItem);
      }
    }

    this.calculateCartTotals(cart);
    return await this.cart.save(cart);
  }

  async findAll(): Promise<Cart[]> {
    return await this.cart.find({ relations: ['user', 'cartItems', 'cartItems.product', 'coupon'] });
  }

  async findOne(req: ReqPayload): Promise<Cart> {
    const userId = req.id;
    const cart = await this.cart.findOne({
      where: { userId },
      relations: ['cartItems', 'cartItems.product', 'coupon'],
    });
    if (!cart) {
      throw new NotFoundException('Cart not found!');
    }
    return cart;
  }

  async update(updateCartDto: UpdateCartDto, req: ReqPayload): Promise<Cart> {
    if (!updateCartDto.items || updateCartDto.items.length === 0) {
      throw new BadRequestException("No items provided to update!");
    }
    const userId = req.id;

    let cart = await this.cart.findOne({
      where: { userId },
      relations: ['cartItems', 'cartItems.product', 'coupon'],
    });

    if (!cart) {
      throw new NotFoundException("Cart not found!");
    }

    for (const itemDto of updateCartDto.items) {
      const { productId, quantity, color } = itemDto;

      const product = await this.product.findOne({ where: { id: productId } });
      if (!product) {
        throw new NotFoundException(`Product with ID not Found!`);
      }

      const existingItem = cart.cartItems.find(
        (item) => item.productId === productId && item.color === color,
      );

      if (!existingItem) {
        throw new NotFoundException(`Product with ID and color not found in your cart!`);
      }

      if (quantity !== undefined) {
        if (quantity <= 0) {
          cart.cartItems = cart.cartItems.filter((item) => item !== existingItem);
          await this.cartItem.remove(existingItem);
          continue;
        }

        if (quantity > product.quantity) {
          throw new BadRequestException(`Product quantity exceeded available stock`);
        }

        existingItem.quantity = quantity;
        await this.cartItem.save(existingItem);
      }
    }

    this.calculateCartTotals(cart);
    return await this.cart.save(cart);
  }

  async removeItem(productId: number, color: string, req: ReqPayload): Promise<{ id: number }> {
    const userId = req.id;

    let cart = await this.cart.findOne({
      where: { userId },
      relations: ['cartItems', 'cartItems.product', 'coupon'],
    });

    if (!cart) {
      throw new NotFoundException("Cart not found!");
    }

    const existingItem = cart.cartItems.find(
      (item) => item.productId === productId && item.color === color,
    );

    if (!existingItem) {
      throw new NotFoundException(`Product with ID and color not found in your cart!`);
    }

    cart.cartItems = cart.cartItems.filter((item) => item !== existingItem);
    await this.cartItem.remove(existingItem);

    this.calculateCartTotals(cart);
    await this.cart.save(cart);
    return { id: cart.id };
  }

  async cleanCart(req: ReqPayload): Promise<{ id: number }> {
    const userId = req.id;

    let cart = await this.cart.findOne({
      where: { userId },
      relations: ['cartItems', 'cartItems.product', 'coupon'],
    });

    if (!cart) {
      throw new NotFoundException("Cart not found!");
    }

    if (cart.cartItems.length > 0) {
      await this.cartItem.remove(cart.cartItems);
      cart.cartItems = [];
    }

    cart.totalPrice = 0;
    cart.totalPriceAfterDiscount = 0;
    cart.coupon = null;

    await this.cart.save(cart);
    return { id: cart.id };
  }
}