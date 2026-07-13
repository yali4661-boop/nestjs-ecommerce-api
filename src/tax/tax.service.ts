import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaxDto } from './dto/create-tax.dto';
import { UpdateTaxDto } from './dto/update-tax.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Tax } from './entities/tax.entity';
import { Repository } from 'typeorm';

@Injectable()
export class TaxService {

  constructor(
    @InjectRepository(Tax) private readonly tax: Repository<Tax>,
  ) { }

  async create(createTaxDto: CreateTaxDto): Promise<Tax> {
    const tax = this.tax.create(createTaxDto);
    return await this.tax.save(tax);
  }

  async findAll(): Promise<Tax[]> {
    return await this.tax.find();
  }

  async findOne(id: number): Promise<Tax> {
    const tax = await this.tax.findOne({ where: { id } });
    if (!tax) {
      throw new NotFoundException('Tax record not found');
    }
    return tax;
  }

  async update(id: number, updateTaxDto: UpdateTaxDto): Promise<Tax> {
    const tax = await this.findOne(id);
    Object.assign(tax, updateTaxDto);
    return await this.tax.save(tax);
  }

  async remove(id: number): Promise<{ id: number }> {
    const tax = await this.findOne(id);
    await this.tax.remove(tax);
    return { id };
  }
}
