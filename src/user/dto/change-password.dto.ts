import { IsNotEmpty, IsString, Length, Matches } from "class-validator";

export class ChangePasswordDto {

    @IsString()
    @IsNotEmpty()
    @Length(8, 20, { message: 'Password must be between 8 and 20 characters' })
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/,
        {
            message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)',
        }
    )
    currentPassword: string;

    @IsString()
    @IsNotEmpty()
    @Length(8, 20, { message: 'Password must be between 8 and 20 characters' })
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,20}$/,
        {
            message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)',
        }
    )
    newPassword: string;
}