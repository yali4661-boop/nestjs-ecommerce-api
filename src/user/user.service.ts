import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { ILike, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AdminResetPasswordDto } from './dto/admin-reset-password.dto';
import { PaginationDto } from './dto/pagination.dto';
import { ConfigService } from '@nestjs/config';
import { UserRole } from './dto/Enums';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly user: Repository<User>,
    private readonly configService: ConfigService,
  ) { }


  async onModuleInit() {
    await this.seedAdminUser();
  }

  private async seedAdminUser() {
    try {
      const adminEmail = this.configService.get<string>('DEFAULT_ADMIN_EMAIL') || 'admin@system.com';
      const adminExists = await this.user.findOneBy({ email: adminEmail, role: UserRole.ADMIN });

      if (!adminExists) {
        const adminName = this.configService.get<string>('DEFAULT_ADMIN_NAME') || 'System Admin';
        const adminPassword = this.configService.get<string>('DEFAULT_ADMIN_PASSWORD') || 'AdminPass123!';

        const hashPassword = await bcrypt.hash(adminPassword, 10);

        const defaultAdmin = this.user.create({
          name: adminName,
          email: adminEmail,
          password: hashPassword,
          role: UserRole.ADMIN,
          active: true
        });

        await this.user.save(defaultAdmin);

        console.log(`\x1b[32m[Database Seed] Default Admin Created Successfully (${adminEmail})\x1b[0m`);
      }
    } catch (error) {
      console.error('[Database Seed] Failed to seed admin user:', error);
    }
  }


  async create(createUserDto: CreateUserDto): Promise<User> {
    const checkUser = await this.user.findOneBy({ email: createUserDto.email });
    if (checkUser) {
      throw new BadRequestException(`User with this email already exists`);
    }
    const hashPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = {
      password: hashPassword,
      role: createUserDto.role ?? "User",
      active: createUserDto.active ?? true
    }
    const newUser = this.user.create({ ...createUserDto, ...user });
    return await this.user.save(newUser);
  }

  async findAll(paginationDto: PaginationDto): Promise<{ users: User[]; total: number; page: number; limit: number }> {
    const { page = 1, limit = 10, name, email, role } = paginationDto;
    const skip = (page - 1) * limit;

    const whereConditions: any = {};

    if (name) {
      whereConditions.name = ILike(`%${name}%`);
    }

    if (email) {
      whereConditions.email = ILike(`%${email}%`);
    }

    if (role) {
      whereConditions.role = role;
    }

    const [users, total] = await this.user.findAndCount({
      where: whereConditions,
      skip: skip,
      take: limit,
      order: { id: 'DESC' },
    });

    return {
      users,
      total,
      page,
      limit,
    };
  }

  async findOne(id: number): Promise<User> {
    const user = await this.user.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    const updateData = { ...updateUserDto }

    const updateUser = Object.assign(user, updateData);
    return await this.user.save(updateUser);
  }

  async adminResetPassword(id: number, adminResetPasswordDto: AdminResetPasswordDto): Promise<void> {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    user.password = await bcrypt.hash(adminResetPasswordDto.newPassword, 10);
    await this.user.save(user);
    return;
  }

  async changeRole(id: number, updateRoleDto: UpdateRoleDto): Promise<void> {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    user.role = updateRoleDto.role;
    await this.user.save(user);
    return;
  }

  async remove(id: number): Promise<{ id: number }> {
    const user = await this.findOne(id);
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    await this.user.remove(user);
    return { id };
  }
}
