import { IsNotEmpty, IsEnum, ValidateNested, IsObject } from 'class-validator';
import { Type } from 'class-transformer';
import { PaymentMethod } from '../entities/order.entity';
import { ShippingAddressDto } from './shipping-address.dto';

export class CreateOrderDto {
    @IsObject()
    @IsNotEmpty()
    @ValidateNested()
    @Type(() => ShippingAddressDto)
    shippingAddress: ShippingAddressDto;

    @IsEnum(PaymentMethod, {
        message: 'Payment method must be either cash or card',
    })
    @IsNotEmpty({ message: "Payment method is required" })
    paymentMethodType: PaymentMethod;
}