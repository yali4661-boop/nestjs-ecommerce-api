import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Supplier } from './entities/supplier.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SupplierService {

  constructor(
    @InjectRepository(Supplier) private readonly supplier: Repository<Supplier>,
  ) { }

  async create(createSupplierDto: CreateSupplierDto): Promise<Supplier> {
    const isExist = await this.supplier.findOne({ where: { name: createSupplierDto.name } });
    if (isExist) {
      throw new BadRequestException('Supplier already exists');
    }
    const supplier = this.supplier.create(createSupplierDto);
    return await this.supplier.save(supplier);
  }

  async findAll(): Promise<Supplier[]> {
    return await this.supplier.find();
  }

  async findOne(id: number): Promise<Supplier> {
    const supplier = await this.supplier.findOne({ where: { id: id } });
    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }
    return supplier;
  }

  async update(id: number, updateSupplierDto: UpdateSupplierDto): Promise<Supplier> {
    const supplier = await this.findOne(id);
    Object.assign(supplier, updateSupplierDto);
    return await this.supplier.save(supplier);
  }

  async remove(id: number): Promise<{ id: number }> {
    const supplier = await this.findOne(id);
    await this.supplier.remove(supplier);
    return { id };
  }
}
