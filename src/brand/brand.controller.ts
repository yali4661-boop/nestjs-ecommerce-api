import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe } from '@nestjs/common';
import { BrandService } from './brand.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { Roles } from 'src/user/decorator/roles.decorator';
import { UserRole } from 'src/user/dto/Enums';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('v1/brand')
@UseGuards(AuthGuard)
@ApiBearerAuth('bearer')
export class BrandController {
  constructor(private readonly brandService: BrandService) { }

  @Post()
  @Roles([UserRole.ADMIN])
  @ResponseMessage("Brand created successfully")
  create(@Body() createBrandDto: CreateBrandDto) {
    return this.brandService.create(createBrandDto);
  }

  @Roles([UserRole.ADMIN])
  @ResponseMessage("Brands fetched successfully")
  @Get()
  findAll() {
    return this.brandService.findAll();
  }

  @Get(':id')
  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage("Brand fetched successfully")
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.brandService.findOne(id);
  }

  @Patch(':id')
  @Roles([UserRole.ADMIN])
  @ResponseMessage("Brand updated successfully")
  update(@Param('id', ParseIntPipe) id: number, @Body() updateBrandDto: UpdateBrandDto) {
    return this.brandService.update(id, updateBrandDto);
  }

  @Delete(':id')
  @Roles([UserRole.ADMIN])
  @ResponseMessage("Brand deleted successfully")
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.brandService.remove(id);
  }
}
