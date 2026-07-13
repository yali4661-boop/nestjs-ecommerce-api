import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { UpdateClientDto } from './dto/update-client.dto';
import { ExceptionsHandler } from '@nestjs/core/exceptions/exceptions-handler';
import { User } from 'src/user/entities/user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateUserDto } from 'src/user/dto/update-user.dto';
import { Exclude, plainToInstance, TransformPlainToInstance } from 'class-transformer';

interface JwtPayload {
  id: number;
  role?: string;
  email?: string;
}

@Injectable()
export class ClientService {
  constructor(
    @InjectRepository(User)
    private readonly user: Repository<User>
  ) { }

  async findOne(payload: JwtPayload): Promise<User> {
    if (!payload?.id) {
      throw new NotFoundException("Not Found User ");
    }
    const client = await this.user.findOneBy({ id: payload.id });
    if (!client) {
      throw new NotFoundException("Not Found User");
    }

    return client;
  }

  async update(payload: JwtPayload, updateClientDto: UpdateUserDto): Promise<User> {
    if (!payload?.id) {
      throw new NotFoundException("Client ID missing from token");
    }

    const result = await this.user
      .createQueryBuilder()
      .update(User)
      .set(updateClientDto)
      .where("id = :id AND active = :active", { id: payload.id, active: true })
      .returning("*")
      .execute();

    const updatedClient = result.raw[0];

    if (!updatedClient) {
      throw new NotFoundException("Client Not Found or Account is Inactive");
    }

    return plainToInstance(User, updatedClient);
  }


  async remove(payload: JwtPayload): Promise<User> {
    if (!payload?.id) {
      throw new NotFoundException("Client ID missing from token");
    }

    const result = await this.user
      .createQueryBuilder()
      .update(User)
      .set({ active: false })
      .where("id = :id AND active = :active", { id: payload.id, active: true })
      .returning("*")
      .execute();

    const RemovedClient = result.raw[0]

    if (!RemovedClient) {
      throw new NotFoundException("Not Found User")
    }
    return plainToInstance(User, RemovedClient);
  }
}
