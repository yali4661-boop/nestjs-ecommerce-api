import { IsNotEmpty, IsNumber, Min } from 'class-validator';

export class CreateWishlistDto {
    @IsNotEmpty()
    @IsNumber()
    @Min(1)
    productId: number;

}
