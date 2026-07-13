import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Brand } from './entities/brand.entity';
import { Repository } from 'typeorm';

@Injectable()
export class BrandService {

  constructor(
    @InjectRepository(Brand) private readonly brand: Repository<Brand>
  ) { }

  async create(createBrandDto: CreateBrandDto): Promise<Brand> {
    const isExist = await this.brand.findOne({ where: { name: createBrandDto.name } })
    if (isExist) {
      throw new BadRequestException("Brand already exists")
    }
    const brand = this.brand.create(createBrandDto);
    return await this.brand.save(brand);
  }

  async findAll(): Promise<Brand[]> {
    return await this.brand.find();
  }

  async findOne(id: number): Promise<Brand> {
    const brand = await this.brand.findOne({ where: { id } })
    if (!brand) {
      throw new NotFoundException("Brand not found")
    }
    return brand;
  }

  async update(id: number, updateBrandDto: UpdateBrandDto): Promise<Brand> {
    const brand = await this.findOne(id)
    if (!brand) {
      throw new NotFoundException("Brand not found")
    }
    const updateBrand = Object.assign(brand, updateBrandDto);
    return await this.brand.save(updateBrand);
  }

  async remove(id: number): Promise<{ id: number }> {
    const brand = await this.findOne(id)
    if (!brand) {
      throw new NotFoundException("Brand not found")
    }
    await this.brand.remove(brand);
    return { id };
  }
}
