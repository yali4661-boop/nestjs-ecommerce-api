
import { Exclude } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, Length, Matches } from 'class-validator';

export class ResetPasswordDto {

    @IsEmail({}, { message: 'Email is invalid' })
    email: string;

    @IsString()
    @Length(8, 20, { message: 'Password must be between 8 and 20 characters' })
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d[@$!%*?&]{8,20}$/,
        {
            message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)',
        }
    )
    @Exclude({ toPlainOnly: true })
    password: string;

    @IsString()
    @IsNotEmpty()
    code: string;
}
