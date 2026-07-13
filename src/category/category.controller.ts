import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { UseGuards } from '@nestjs/common';
import { Roles } from 'src/user/decorator/roles.decorator';
import { UserRole } from 'src/user/dto/Enums';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { Query } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery } from '@nestjs/swagger';


@Controller('v1/category')
@UseGuards(AuthGuard)
@ApiBearerAuth('bearer')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) { }

  @Roles([UserRole.ADMIN])
  @ResponseMessage("Category created successfully")
  @Post()
  create(@Body() createCategoryDto: CreateCategoryDto): Promise<Category> {
    return this.categoryService.create(createCategoryDto);
  }

  @Roles([UserRole.ADMIN])
  @ResponseMessage("Category fetched successfully")
  @Get()
  @ApiQuery({ name: 'name', required: false, description: 'Filter categories by name (Optional)' })
  findAll(@Query('name') name?: string): Promise<Category[]> {
    return this.categoryService.findAll(name);
  }

  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage("Category fetched successfully")
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Category> {
    return this.categoryService.findOne(id);
  }

  @Roles([UserRole.ADMIN])
  @ResponseMessage("Category updated successfully")
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    return this.categoryService.update(+id, updateCategoryDto);
  }

  @Roles([UserRole.ADMIN])
  @ResponseMessage("Category deleted successfully")
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.categoryService.remove(+id);
  }
}
