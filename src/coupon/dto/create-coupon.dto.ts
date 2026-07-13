import { IsString, IsNotEmpty, IsDate, Min, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCouponDto {
    @IsString()
    @IsNotEmpty({ message: 'Name is required' })
    name: string;

    @IsDate()
    @Type(() => Date)
    expirdate: Date;

    @IsNumber()
    @Min(0, { message: 'Discount must be at least 0' })
    discount: number;
}
