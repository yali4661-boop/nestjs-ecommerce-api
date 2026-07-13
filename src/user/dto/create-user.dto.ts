import { IsEmail, IsEnum, IsOptional, IsString, Length, Matches, Min, Max, IsUrl, IsBoolean } from "class-validator";
import { UserRole, UserGender } from './Enums';

export class CreateUserDto {

    @IsString()
    @Length(3, 30, { message: 'Name must be between 3 and 30 characters' })
    name: string;

    @IsEmail({}, { message: 'Email is invalid' })
    email: string;

    @IsString()
    @Length(8, 20, { message: 'Password must be between 8 and 20 characters' })
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/, // تم إصلاح القوس هنا
        {
            message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)',
        }
    )
    password: string;

    @IsEnum(UserRole)
    role: UserRole;

    @IsOptional()
    @IsString()
    @IsUrl()
    avatar?: string;

    @IsOptional()
    @Min(1)
    @Max(120)
    age?: number;

    @IsOptional()
    @Matches(/^01[0125][0-9]{8}$/, { message: 'Phone number is invalid' })
    phoneNumber?: string;

    @IsOptional()
    @IsString()
    address?: string;


    @IsOptional()
    @IsBoolean()
    active?: boolean;

    @IsOptional()
    @IsEnum(UserGender)
    gender?: UserGender;

    @IsOptional()
    @IsString()
    verificationCode?: string;
}