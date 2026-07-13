import { IsEnum, IsNumber } from 'class-validator';

export enum OrderStatus {
    Pending = 'pending',
    Delivered = 'delivered',
    Cancelled = 'cancelled',
}

export class UpdateOrderDto {
    @IsNumber()
    orderId: number;

    @IsEnum(OrderStatus)
    status: OrderStatus;
}
