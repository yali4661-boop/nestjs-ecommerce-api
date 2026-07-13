import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class ShippingAddressDto {
    @IsString()
    @IsOptional()
    alias?: string;

    @IsString()
    @IsNotEmpty({ message: 'Address details are required' })
    details: string;

    @IsString()
    @IsNotEmpty({ message: 'Phone number is required' })
    phone: string;

    @IsString()
    @IsNotEmpty({ message: 'City is required' })
    city: string;

    @IsString()
    @IsOptional()
    postalCode?: string;
}