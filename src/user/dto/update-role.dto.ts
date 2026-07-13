import { IsEnum, IsNotEmpty } from 'class-validator';
import { UserRole } from './Enums';

export class UpdateRoleDto {
    @IsEnum(UserRole, { message: 'Invalid role type' })
    @IsNotEmpty()
    role: UserRole;
}