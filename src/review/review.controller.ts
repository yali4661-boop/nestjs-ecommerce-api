import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, Req } from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { Roles } from 'src/user/decorator/roles.decorator';
import { UserRole } from 'src/user/dto/Enums';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { User } from 'src/user/entities/user.entity';
import { Request } from 'express';
import { ApiBearerAuth } from '@nestjs/swagger';

interface ReqUser extends Request {
  user: User;
}

@Controller('v1/review')
@UseGuards(AuthGuard)
@ApiBearerAuth('bearer')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) { }

  @Post()
  @Roles([UserRole.USER])
  @ResponseMessage('Review created successfully ')
  create(@Body() createReviewDto: CreateReviewDto, @Req() req: ReqUser) {
    return this.reviewService.create(createReviewDto, req.user);
  }

  @Get()
  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage('Review fetched successfully')
  findAll() {
    return this.reviewService.findAll();
  }

  @Get(':id')
  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage('Review fetched successfully')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.reviewService.findOne(id);
  }

  @Get('product/:productId')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Reviews fetched successfully')
  findByProduct(@Param('productId', ParseIntPipe) productId: number) {
    return this.reviewService.findByProduct(productId);
  }

  @Get('user/:userId')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Reviews fetched successfully')
  findByUser(@Param('userId', ParseIntPipe) userId: number) {
    return this.reviewService.findByUser(userId);
  }

  @Patch(':id')
  @Roles([UserRole.USER])
  @ResponseMessage('Review updated successfully')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateReviewDto: UpdateReviewDto, @Req() req: ReqUser) {
    return this.reviewService.update(id, updateReviewDto, req.user);
  }

  @Delete(':id')
  @Roles([UserRole.USER])
  @ResponseMessage('Review deleted successfully')
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: ReqUser) {
    return this.reviewService.remove(id, req.user);
  }
}
