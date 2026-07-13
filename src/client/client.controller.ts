import { Controller, Get, Body, Patch, Delete, Req, UseGuards } from '@nestjs/common';
import { ClientService } from './client.service';
import { Roles } from 'src/user/decorator/roles.decorator';
import { UserRole } from 'src/user/dto/Enums';
import { AuthGuard } from 'src/user/guard/auth-guard';
import { ResponseMessage } from 'src/common/decorator/response-message.decorator';
import { UpdateUserDto } from 'src/user/dto/update-user.dto';
import { Request } from 'express';
import { User } from 'src/user/entities/user.entity';
import { ApiBearerAuth } from '@nestjs/swagger';

interface AuthRequest extends Request {
  user: User;
}


@Controller('v1/client')
@UseGuards(AuthGuard)
@ApiBearerAuth('bearer')
export class ClientController {
  constructor(private readonly clientService: ClientService) { }



  @Get()
  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage('Client Fetched Successfully')
  findOne(@Req() req: AuthRequest): Promise<User> {
    return this.clientService.findOne(req.user);
  }

  @Patch()
  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage('Client Updated Successfully')
  update(@Req() req: AuthRequest, @Body() updateClientDto: UpdateUserDto): Promise<User> {
    return this.clientService.update(req.user, updateClientDto);
  }

  @Delete()
  @Roles([UserRole.ADMIN, UserRole.USER])
  @ResponseMessage('Client Deleted Successfully')
  remove(@Req() req: AuthRequest): Promise<User> {
    return this.clientService.remove(req.user);
  }

}
