import { BadRequestException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateRequestProductDto } from './dto/create-request-product.dto';
import { UpdateRequestProductDto } from './dto/update-request-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { RequestProduct } from './entities/request-product.entity';
import { Repository } from 'typeorm';
import { User } from 'src/user/entities/user.entity';

interface ReqPayload {
  id: number,
  role?: string,
  email?: string
}


@Injectable()
export class RequestProductService {

  constructor(
    @InjectRepository(RequestProduct) private readonly requestProduct: Repository<RequestProduct>,
  ) { }

  async create(createRequestProductDto: CreateRequestProductDto, req: ReqPayload): Promise<RequestProduct> {
    const isExist = await this.requestProduct.findOne({
      where: {
        titleNeed: createRequestProductDto.titleNeed,
        user: { id: req.id }
      }
    })
    if (isExist) {
      throw new BadRequestException("You already have a request with this title")
    }
    const ReqProduct = this.requestProduct.create(createRequestProductDto);
    ReqProduct.user = { id: req.id } as User;

    return await this.requestProduct.save(ReqProduct);
  }

  async findAll(): Promise<RequestProduct[]> {
    return await this.requestProduct.find();
  }

  async findOne(id: number, req: ReqPayload): Promise<RequestProduct> {
    console.log(id, "----------------------------")
    console.log("Request", req);
    console.log("Owner Id", req.id);
    const requestProduct = await this.requestProduct.findOne({
      where: { id },
      relations: ['user']
    });
    if (!requestProduct) {
      throw new NotFoundException(`Request product not found`);
    }
    const isOwner = req.id === requestProduct.user.id;
    const isAdmin = req.role === "Admin";

    if (!isOwner && !isAdmin) {
      throw new UnauthorizedException('You do not have permission to access this resource');
    }
    return requestProduct;
  }

  async update(id: number, updateRequestProductDto: UpdateRequestProductDto, req: ReqPayload): Promise<RequestProduct> {
    const requestProduct = await this.findOne(id, req);
    Object.assign(requestProduct, updateRequestProductDto);
    return await this.requestProduct.save(requestProduct);
  }

  async remove(id: number, req: ReqPayload): Promise<{ id: number }> {
    const requestProduct = await this.findOne(id, req);
    await this.requestProduct.remove(requestProduct);
    return { id };
  }
}


