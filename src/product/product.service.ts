import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Between, ILike, LessThanOrEqual, Like, MoreThanOrEqual, Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from 'src/category/entities/category.entity';
import { SubCategory } from 'src/sub-category/entities/sub-category.entity';
import { Brand } from 'src/brand/entities/brand.entity';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private readonly product: Repository<Product>,
    @InjectRepository(Category)
    private readonly category: Repository<Category>,
    @InjectRepository(SubCategory)
    private readonly subCategory: Repository<SubCategory>,
    @InjectRepository(Brand)
    private readonly brand: Repository<Brand>,
  ) { }


  async create(createProductDto: CreateProductDto): Promise<Product> {
    const isExist = await this.product.findOne({ where: { title: createProductDto.title } });
    if (isExist) {
      throw new BadRequestException('Product already exists');
    }
    const category = await this.category.findOne({ where: { id: createProductDto.categoryId } });
    if (!category) {
      throw new NotFoundException(`Category with ID ${createProductDto.categoryId} does not exist`);
    }

    if (createProductDto.brandId) {
      const brand = await this.brand.findOne({ where: { id: createProductDto.brandId } });
      if (!brand) {
        throw new NotFoundException(`Brand with ID ${createProductDto.brandId} does not exist`);
      }
    }

    if (createProductDto.subCategoryId) {
      const subCategory = await this.subCategory.findOne({ where: { id: createProductDto.subCategoryId } });
      if (!subCategory) {
        throw new NotFoundException(`SubCategory with ID ${createProductDto.subCategoryId} does not exist`);
      }
    }
    const product = this.product.create(createProductDto);
    return this.product.save(product);
  }

  async findAll(query: any): Promise<Product[]> {
    const { minPrice, maxPrice, sold, ratingAverage, search, sort, category, brand, subCategory } = query;

    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter: any = {};

    if (minPrice || maxPrice) {
      const gte = minPrice;
      const lte = maxPrice;
      if (gte && lte) filter.price = Between(Number(gte), Number(lte));
      else if (gte) filter.price = MoreThanOrEqual(Number(gte));
      else if (lte) filter.price = LessThanOrEqual(Number(lte));
    }

    if (sold) {
      const gte = sold['$gte'];
      const lte = sold['$lte'];
      if (gte && lte) filter.sold = Between(Number(gte), Number(lte));
      else if (gte) filter.sold = MoreThanOrEqual(Number(gte));
      else if (lte) filter.sold = LessThanOrEqual(Number(lte));
    }

    if (ratingAverage) {
      const gte = ratingAverage['$gte'];
      const lte = ratingAverage['$lte'];
      if (gte && lte) filter.ratingAverage = Between(Number(gte), Number(lte));
      else if (gte) filter.ratingAverage = MoreThanOrEqual(Number(gte));
      else if (lte) filter.ratingAverage = LessThanOrEqual(Number(lte));
    }

    if (search) {
      filter.title = ILike(`%${search}%`);
    }

    if (category) filter.category = { id: Number(category) };
    if (brand) filter.brand = { id: Number(brand) };
    if (subCategory) filter.subCategory = { id: Number(subCategory) };

    const order: any = {};
    if (sort) {
      const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
      const sortOrder = sort.startsWith('-') ? 'DESC' : 'ASC';
      order[sortField] = sortOrder;
    }

    return await this.product.find({
      relations: ["category", "subCategory", "brand"],
      where: filter,
      skip,
      take: limit,
      order: Object.keys(order).length ? order : { createdAt: 'DESC' }
    });
  }


  async findOne(id: number): Promise<Product> {
    const isExist = await this.product.findOne({ where: { id }, relations: ["category", "subCategory", "brand"] });
    if (!isExist) {
      throw new NotFoundException('Product not found');
    }
    return isExist;
  }

  async update(id: number, updateProductDto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);

    if (updateProductDto.title && updateProductDto.title !== product.title) {
      const titleExist = await this.product.findOne({ where: { title: updateProductDto.title } });
      if (titleExist) {
        throw new BadRequestException('Product with this title already exists');
      }
    }

    Object.assign(product, updateProductDto);
    return await this.product.save(product);
  }

  async remove(id: number): Promise<Product> {
    const product = await this.findOne(id);
    return await this.product.remove(product);
  }
}
