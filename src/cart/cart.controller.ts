import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards, ParseIntPipe, Query } from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { User } from 'src/user/entities/user.entity';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { Roles } from 'src/user/decorator/roles.decorator';
import { UserRole } from 'src/user/dto/Enums';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { Cart } from './entities/cart.entity';
import { ApiBearerAuth } from '@nestjs/swagger';

interface ReqUser extends Request {
  user: User
}

@Controller('v1/cart')
@UseGuards(AuthGuard)
@ApiBearerAuth('bearer')
export class CartController {
  constructor(private readonly cartService: CartService) { }

  @Post()
  @Roles([UserRole.USER])
  @ResponseMessage("Cart created successfully")
  create(@Body() createCartDto: CreateCartDto, @Req() req: ReqUser) {
    return this.cartService.create(createCartDto, req.user);
  }

  @Post('apply-coupon')
  @Roles([UserRole.USER])
  @ResponseMessage("Coupon applied successfully")
  applyCoupon(@Body() body: { couponName: string }, @Req() req: ReqUser) {
    return this.cartService.applyCoupon(body.couponName, req.user);
  }

  @Get()
  @Roles([UserRole.ADMIN])
  @ResponseMessage("Carts fetched successfully")
  findAll(): Promise<Cart[]> {
    return this.cartService.findAll();
  }

  @Get('/my-cart')
  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage("My Cart fetched successfully")
  findOne(@Req() req: ReqUser): Promise<Cart> {
    return this.cartService.findOne(req.user);
  }

  @Patch()
  @Roles([UserRole.USER])
  @ResponseMessage("Cart updated successfully")
  update(@Body() updateCartDto: UpdateCartDto, @Req() req: ReqUser) {
    return this.cartService.update(updateCartDto, req.user);
  }

  @Delete('remove-item/:productId')
  @Roles([UserRole.USER])
  @ResponseMessage("Item removed successfully")
  removeItem(@Param('productId', ParseIntPipe) productId: number, @Query('color') color: string, @Req() req: ReqUser): Promise<{ id: number }> {
    return this.cartService.removeItem(productId, color, req.user);
  }

  @Delete('clear-cart')
  @Roles([UserRole.USER])
  @ResponseMessage("Cart deleted successfully")
  cleanCart(@Req() req: ReqUser): Promise<{ id: number }> {
    return this.cartService.cleanCart(req.user);
  }
}
