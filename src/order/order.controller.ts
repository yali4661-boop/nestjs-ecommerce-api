import { Controller, Get, Post, Body, Patch, Param, Delete, Req, Headers, ParseIntPipe, RawBodyRequest, Query } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { UseGuards } from '@nestjs/common';
import { Roles } from 'src/user/decorator/roles.decorator';
import { UserRole } from 'src/user/dto/Enums';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { Request } from 'express';
import { UpdatePaidCashDto } from './dto/update-paid.dto';
import { Order } from './entities/order.entity';
import { QueryOrderDto } from './dto/query-order.dto';
import { ApiBearerAuth } from '@nestjs/swagger';


interface ReqUser extends Request {
  user: { id: number, email?: string, role?: UserRole }
}

@Controller('v1/order')

export class OrderController {
  constructor(private readonly orderService: OrderService) { }

  @Post()
  @UseGuards(AuthGuard)
  @ApiBearerAuth('bearer')
  @Roles([UserRole.USER])
  @ResponseMessage('Order Created Successfully')
  create(@Body() createOrderDto: CreateOrderDto, @Req() req: ReqUser): Promise<{ order: Order; checkoutUrl?: string }> {
    return this.orderService.create(createOrderDto, req.user);
  }


  @Post('webhook')
  async stripeWebhook(
    @Req() req: any,
    @Headers('stripe-signature') signature: string,
  ) {
    console.log("WEHBEK", req.rawBody);
    console.log("signature", signature);
    return this.orderService.handleStripeWebhook(

      req.rawBody,
      signature,
    );
  }


  @Post('/cancel-stale-orders')
  @UseGuards(AuthGuard)
  @ApiBearerAuth('bearer')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Stale Orders Cancelled Successfully')
  cancelStaleOrders(): Promise<{ cancelled: number }> {
    return this.orderService.cancelStalePendingOrders();
  }


  @Get()
  @UseGuards(AuthGuard)
  @ApiBearerAuth('bearer')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Orders Fetched Successfully')
  findAll(): Promise<Order[]> {
    return this.orderService.findAll();
  }

  @Get("/my-order")
  @UseGuards(AuthGuard)
  @ApiBearerAuth('bearer')
  @Roles([UserRole.USER])
  @ResponseMessage('Order Fetched Successfully')
  findOne(@Req() req: ReqUser): Promise<Order[]> {
    return this.orderService.findOne(req.user);
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth('bearer')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Order Fetched Successfully')
  findOneOrder(@Param('id', ParseIntPipe) id: number): Promise<Order> {
    return this.orderService.findOneOrder(id);
  }

  @Patch('/update-order-status')
  @UseGuards(AuthGuard)
  @ApiBearerAuth('bearer')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Order Status Updated Successfully')
  updateOrderStatus(@Body() updateOrderDto: UpdateOrderDto): Promise<Order> {
    return this.orderService.updateOrderStatus(updateOrderDto);
  }

  @Patch('/cash-order-paid')
  @UseGuards(AuthGuard)
  @ApiBearerAuth('bearer')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Cash Order Marked as Paid Successfully')
  cashOrderPaid(@Body() updatePaidCashDto: UpdatePaidCashDto): Promise<Order> {
    return this.orderService.cashOrderPaid(updatePaidCashDto);
  }



  // Dashboard For Admin 

  @Get('/admin/stats')
  @UseGuards(AuthGuard)
  @ApiBearerAuth('bearer')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Order Statistics Fetched Successfully')
  getOrderStats() {
    return this.orderService.getOrderStats();
  }

  @Get('/admin/list')
  @UseGuards(AuthGuard)
  @ApiBearerAuth('bearer')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Orders Fetched Successfully')
  findAllAdmin(@Query() query: QueryOrderDto) {
    return this.orderService.findAllAdmin(query);
  }

}
