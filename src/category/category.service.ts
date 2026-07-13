import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Like, Repository } from 'typeorm';

@Injectable()
export class CategoryService {
  constructor(@InjectRepository(Category) private readonly category: Repository<Category>) { }

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const isExist = await this.category.findOneBy({ name: createCategoryDto.name });
    if (isExist) {
      throw new ConflictException(`Category already exists`);
    }
    const categoty = this.category.create(createCategoryDto);
    return await this.category.save(categoty);
  }

  async findAll(searchQuery?: string): Promise<Category[]> {
    if (searchQuery) {
      return await this.category.find({ where: { name: ILike(`%${searchQuery}%`) } })
    }
    return await this.category.find();
  }

  async findOne(id: number): Promise<Category> {
    const categoty = await this.category.findOneBy({ id });
    if (!categoty) {
      throw new NotFoundException(`Category not found`);
    }
    return categoty;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const categoty = await this.findOne(id);
    if (!categoty) {
      throw new NotFoundException(`Category not found`);
    }
    Object.assign(categoty, updateCategoryDto);
    return await this.category.save(categoty);
  }

  async remove(id: number): Promise<void> {
    const categoty = await this.findOne(id);
    if (!categoty) {
      throw new NotFoundException(`Category not found`);
    }
    await this.category.remove(categoty);
    return;
  }
}
