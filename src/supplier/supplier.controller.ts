import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { SupplierService } from './supplier.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { UseGuards } from '@nestjs/common';
import { UserRole } from 'src/user/dto/Enums';
import { Roles } from 'src/user/decorator/roles.decorator';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('v1/supplier')
@UseGuards(AuthGuard)
@ApiBearerAuth('bearer')
export class SupplierController {
  constructor(private readonly supplierService: SupplierService) { }

  @Post()
  @Roles([UserRole.ADMIN])
  @ResponseMessage('Supplier created successfully')
  create(@Body() createSupplierDto: CreateSupplierDto) {
    return this.supplierService.create(createSupplierDto);
  }

  @Get()
  @ResponseMessage('Supplier list fetched successfully')
  @Roles([UserRole.ADMIN, UserRole.USER])
  findAll() {
    return this.supplierService.findAll();
  }

  @Get(':id')
  @ResponseMessage('Supplier fetched successfully')
  @Roles([UserRole.ADMIN, UserRole.USER])
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.supplierService.findOne(id);
  }

  @Patch(':id')
  @ResponseMessage('Supplier updated successfully')
  @Roles([UserRole.ADMIN])
  update(@Param('id', ParseIntPipe) id: number, @Body() updateSupplierDto: UpdateSupplierDto) {
    return this.supplierService.update(id, updateSupplierDto);
  }

  @Delete(':id')
  @ResponseMessage('Supplier deleted successfully')
  @Roles([UserRole.ADMIN])
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.supplierService.remove(id);
  }
}
