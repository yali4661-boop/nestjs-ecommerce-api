import { IsNumber, IsOptional, Min } from "class-validator";

export class CreateTaxDto {
    @IsNumber()
    @IsOptional()
    @Min(0, { message: 'Tax price must be 0 or greater' })
    taxPrice: number;

    @IsNumber()
    @IsOptional()
    @Min(0, { message: 'Shipping price must be 0 or greater' })
    shippingPrice: number;
}
