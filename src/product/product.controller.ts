import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query } from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { UseGuards } from '@nestjs/common';
import { Roles } from 'src/user/decorator/roles.decorator';
import { UserRole } from 'src/user/dto/Enums';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('v1/product')
@UseGuards(AuthGuard)
@ApiBearerAuth('bearer')
export class ProductController {
  constructor(private readonly productService: ProductService) { }

  @Post()
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Product created successfully')
  create(@Body() createProductDto: CreateProductDto) {
    return this.productService.create(createProductDto);
  }

  @Get()
  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage('Products fetched successfully')
  findAll(@Query() query: any) {
    return this.productService.findAll(query);
  }

  @Get(':id')
  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage('Product fetched successfully')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productService.findOne(id);
  }

  @Patch(':id')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Product updated successfully')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateProductDto: UpdateProductDto) {
    return this.productService.update(id, updateProductDto);
  }

  @Delete(':id')
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Product deleted successfully')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productService.remove(id);
  }
}
