import { IsOptional, IsEnum, IsBoolean, IsDateString, IsInt, Min, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { OrderStatus } from './update-order.dto';
import { PaymentMethod } from '../entities/order.entity';

export class QueryOrderDto {
    @IsOptional()
    @IsEnum(OrderStatus)
    status?: OrderStatus;

    @IsOptional()
    @IsEnum(PaymentMethod)
    paymentMethodType?: PaymentMethod;

    @IsOptional()
    @Type(() => Boolean)
    @IsBoolean()
    isPaid?: boolean;

    @IsOptional()
    @IsDateString()
    startDate?: string;

    @IsOptional()
    @IsDateString()
    endDate?: string;

    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    limit?: number = 10;

    @IsOptional()
    @IsString()
    sortBy?: string = 'createdAt';

    @IsOptional()
    @IsEnum(['ASC', 'DESC'])
    sortOrder?: 'ASC' | 'DESC' = 'DESC';
}