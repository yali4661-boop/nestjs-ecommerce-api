import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { RequestProductService } from './request-product.service';
import { CreateRequestProductDto } from './dto/create-request-product.dto';
import { UpdateRequestProductDto } from './dto/update-request-product.dto';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { UseGuards } from '@nestjs/common';
import { Roles } from 'src/user/decorator/roles.decorator';
import { UserRole } from 'src/user/dto/Enums';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { Req } from '@nestjs/common';
import { User } from 'src/user/entities/user.entity';
import { ApiBearerAuth } from '@nestjs/swagger';

interface ReqWithUser extends Request {
  user: User;
}

@Controller('v1/request-product')
@UseGuards(AuthGuard)
@ApiBearerAuth('bearer')
export class RequestProductController {
  constructor(private readonly requestProductService: RequestProductService) { }

  @Post()
  @Roles([UserRole.USER])
  @ResponseMessage('Request product created successfully')
  create(@Body() createRequestProductDto: CreateRequestProductDto, @Req() req: ReqWithUser) {
    return this.requestProductService.create(createRequestProductDto, req.user);
  }

  @Get()
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Request product fetched successfully')
  findAll() {
    return this.requestProductService.findAll();
  }

  @Get(':id')
  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage('Request product fetched successfully')
  findOne(@Param('id', ParseIntPipe) id: number, @Req() req: ReqWithUser) {
    return this.requestProductService.findOne(id, req.user);
  }

  @Patch(':id')
  @Roles([UserRole.USER])
  @ResponseMessage('Request product updated successfully')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateRequestProductDto: UpdateRequestProductDto, @Req() req: ReqWithUser) {
    return this.requestProductService.update(id, updateRequestProductDto, req.user);
  }

  @Delete(':id')
  @Roles([UserRole.USER])
  @ResponseMessage('Request product deleted successfully')
  remove(@Param('id', ParseIntPipe) id: number, @Req() req: ReqWithUser) {
    return this.requestProductService.remove(id, req.user);
  }
}
