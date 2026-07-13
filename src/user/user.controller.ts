import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, UseGuards, Query } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { AuthGuard } from './guard/auth-guard';
import { Roles } from './decorator/roles.decorator';
import { UserRole } from './dto/Enums';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AdminResetPasswordDto } from './dto/admin-reset-password.dto';
import { PaginationDto } from './dto/pagination.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('/v1/users')
@UseGuards(AuthGuard)
@ApiTags('Admin')
@ApiBearerAuth('bearer')
export class UserController {
  constructor(private readonly userService: UserService) { }

  @ResponseMessage('User Created Successfully')
  @Roles([UserRole.ADMIN])
  @Post()
  create(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.userService.create(createUserDto);
  }

  @ResponseMessage('Users Fetched Successfully')
  @Roles([UserRole.ADMIN])
  @Get()
  findAll(@Query() paginationDto: PaginationDto): Promise<{ users: User[]; total: number; page: number; limit: number }> {
    return this.userService.findAll(paginationDto);
  }

  @ResponseMessage('User Fetched Successfully')
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<User> {
    return this.userService.findOne(id);
  }

  @ResponseMessage('User Updated Successfully')
  @Roles([UserRole.ADMIN])
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateUserDto: UpdateUserDto): Promise<User> {
    return this.userService.update(id, updateUserDto);
  }

  @ResponseMessage('User Password Reset by Admin Successfully')
  @Roles([UserRole.ADMIN])
  @Patch('reset-password/:id')
  adminResetPassword(
    @Param('id', ParseIntPipe) id: number,
    @Body() adminResetPasswordDto: AdminResetPasswordDto
  ): Promise<void> {
    return this.userService.adminResetPassword(id, adminResetPasswordDto);
  }

  @ResponseMessage('User Role Changed Successfully')
  @Roles([UserRole.ADMIN])
  @Patch('change-role/:id')
  changeRole(@Param('id', ParseIntPipe) id: number, @Body() updateRoleDto: UpdateRoleDto): Promise<void> {
    return this.userService.changeRole(id, updateRoleDto);
  }

  @ResponseMessage('User Deleted Successfully')
  @Roles([UserRole.ADMIN])
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<{ id: number }> {
    return this.userService.remove(id);
  }
}
