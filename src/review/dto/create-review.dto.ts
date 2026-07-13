import { IsString, IsNumber, Min, Max, MinLength, IsNotEmpty } from 'class-validator';

export class CreateReviewDto {
    @IsString()
    @MinLength(3, { message: 'Review text must be at least 3 characters long' })
    reviewText: string;

    @IsNumber()
    @Min(1)
    @Max(5)
    rating: number;

    @IsNotEmpty()
    productId: number;
}