import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';
import { UpdateSubCategoryDto } from './dto/update-sub-category.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { SubCategory } from './entities/sub-category.entity';
import { Not, Repository } from 'typeorm';
import { Category } from 'src/category/entities/category.entity';

@Injectable()
export class SubCategoryService {
  constructor(@InjectRepository(SubCategory) private readonly subCategory: Repository<SubCategory>,
    @InjectRepository(Category) private readonly category: Repository<Category>) { }


  async create(createSubCategoryDto: CreateSubCategoryDto): Promise<SubCategory> {
    const isExist = await this.subCategory.findOneBy({ name: createSubCategoryDto.name });
    if (isExist) {
      throw new ConflictException(`Sub Category already exists`);
    }

    const isCategoryExist = await this.category.findOneBy({ id: createSubCategoryDto.categoryId });
    if (!isCategoryExist) {
      throw new NotFoundException(`Category not found`);
    }

    const newSubCategory = this.subCategory.create({
      name: createSubCategoryDto.name,
      category: { id: createSubCategoryDto.categoryId }
    });
    return await this.subCategory.save(newSubCategory);
  }

  async findAll(): Promise<SubCategory[]> {
    return await this.subCategory.find({ relations: { 'category': true } });
  }

  async findOne(id: number): Promise<SubCategory> {
    const subcategory = await this.subCategory.findOne({ where: { id }, relations: { 'category': true } });
    if (!subcategory) {
      throw new NotFoundException(`Sub Category not found`);
    }
    return subcategory;
  }

  async update(id: number, updateSubCategoryDto: UpdateSubCategoryDto): Promise<SubCategory> {
    const subcategory = await this.subCategory.findOneBy({ id });
    if (!subcategory) {
      throw new NotFoundException(`Sub Category not found`);
    }

    if (updateSubCategoryDto.name) {
      const isNameExist = await this.subCategory.findOne({
        where: {
          name: updateSubCategoryDto.name,
          id: Not(id)
        }
      });
      if (isNameExist) {
        throw new ConflictException(`Sub Category already exists`);
      }
      subcategory.name = updateSubCategoryDto.name;
    }
    if (updateSubCategoryDto.categoryId) {
      const isCategoryExist = await this.category.findOneBy({ id: updateSubCategoryDto.categoryId });
      if (!isCategoryExist) {
        throw new NotFoundException(`Category not found`);
      }
      subcategory.category = { id: updateSubCategoryDto.categoryId } as Category;
    }

    return await this.subCategory.save(subcategory);
  }

  async remove(id: number): Promise<void> {
    const subcategory = await this.subCategory.findOneBy({ id });
    if (!subcategory) {
      throw new NotFoundException(`Sub Category not found`);
    }
    await this.subCategory.remove(subcategory);
    return;
  }
}
