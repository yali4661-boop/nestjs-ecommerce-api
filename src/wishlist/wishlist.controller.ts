import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Req } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { UpdateWishlistDto } from './dto/update-wishlist.dto';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { UseGuards } from '@nestjs/common';
import { Roles } from 'src/user/decorator/roles.decorator';
import { UserRole } from 'src/user/dto/Enums';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { Request } from 'express';
import { User } from 'src/user/entities/user.entity';
import { ApiBearerAuth } from '@nestjs/swagger';

interface ReqUser extends Request {
  user: User;
}

@Controller('v1/wishlist')
@UseGuards(AuthGuard)
@ApiBearerAuth('bearer')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) { }

  @Post()
  @Roles([UserRole.USER])
  @ResponseMessage('Product added to wishlist successfully')
  create(@Body() createWishlistDto: CreateWishlistDto, @Req() req: ReqUser) {
    return this.wishlistService.create(createWishlistDto, req.user);
  }

  @Get()
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Wishlist retrieved successfully')
  findAll() {
    return this.wishlistService.findAll();
  }

  @Get('/my-wishlist')
  @Roles([UserRole.USER])
  @ResponseMessage('Wishlist retrieved successfully')
  findOne(@Req() req: ReqUser) {
    return this.wishlistService.findOne(req.user);
  }

  @Delete('/product/:id')
  @Roles([UserRole.USER])
  @ResponseMessage('Product removed from wishlist successfully')
  removeProduct(@Param('id', ParseIntPipe) id: number, @Req() req: ReqUser) {
    return this.wishlistService.removeProduct(id, req.user);
  }

  @Delete()
  @Roles([UserRole.USER])
  @ResponseMessage('Wishlist cleared successfully')
  remove(@Req() req: ReqUser): Promise<void> {
    return this.wishlistService.remove(req.user);
  }
}
