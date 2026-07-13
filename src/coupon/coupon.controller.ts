import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { UseGuards } from '@nestjs/common';
import { Roles } from 'src/user/decorator/roles.decorator';
import { UserRole } from 'src/user/dto/Enums';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';


@Controller('v1/coupon')
@UseGuards(AuthGuard)
@ApiBearerAuth('bearer')
export class CouponController {
  constructor(private readonly couponService: CouponService) { }

  @Post()
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Coupon created successfully')
  create(@Body() createCouponDto: CreateCouponDto) {
    return this.couponService.create(createCouponDto);
  }

  @Get()
  @ResponseMessage('Coupon fetched successfully')
  @Roles([UserRole.ADMIN])
  findAll() {
    return this.couponService.findAll();
  }

  @Get(':id')
  @ResponseMessage('Coupon fetched successfully')
  @Roles([UserRole.ADMIN])
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.couponService.findOne(id);
  }

  @Patch(':id')
  @ResponseMessage('Coupon updated successfully')
  @Roles([UserRole.ADMIN])
  update(@Param('id', ParseIntPipe) id: number, @Body() updateCouponDto: UpdateCouponDto) {
    return this.couponService.update(id, updateCouponDto);
  }

  @Delete(':id')
  @ResponseMessage('Coupon deleted successfully')
  @Roles([UserRole.ADMIN])
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.couponService.remove(id);
  }
}
