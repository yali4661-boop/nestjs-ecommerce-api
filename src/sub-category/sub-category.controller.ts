import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { SubCategoryService } from './sub-category.service';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';
import { UpdateSubCategoryDto } from './dto/update-sub-category.dto';
import { UserRole } from 'src/user/dto/Enums';
import { Roles } from 'src/user/decorator/roles.decorator';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { SubCategory } from './entities/sub-category.entity';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

@Controller('v1/sub-category')
@UseGuards(AuthGuard)
@ApiBearerAuth('bearer')
export class SubCategoryController {
  constructor(private readonly subCategoryService: SubCategoryService) { }

  @Post()
  @Roles([UserRole.ADMIN])
  @ResponseMessage("Sub-Category created successfully")
  create(@Body() createSubCategoryDto: CreateSubCategoryDto): Promise<SubCategory> {
    return this.subCategoryService.create(createSubCategoryDto);
  }

  @Get()
  @Roles([UserRole.ADMIN])
  @ResponseMessage("Sub-Categories fetched successfully")
  findAll(): Promise<SubCategory[]> {
    return this.subCategoryService.findAll();
  }

  @Get(':id')
  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage("Sub-Category fetched successfully")
  findOne(@Param('id', ParseIntPipe) id: number): Promise<SubCategory> {
    return this.subCategoryService.findOne(id);
  }

  @Patch(':id')
  @Roles([UserRole.ADMIN])
  @ResponseMessage("Sub-Category updated successfully")
  update(@Param('id', ParseIntPipe) id: number, @Body() updateSubCategoryDto: UpdateSubCategoryDto): Promise<SubCategory> {
    return this.subCategoryService.update(id, updateSubCategoryDto);
  }

  @Delete(':id')
  @Roles([UserRole.ADMIN])
  @ResponseMessage("Sub-Category deleted successfully")
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.subCategoryService.remove(id);
  }
}
