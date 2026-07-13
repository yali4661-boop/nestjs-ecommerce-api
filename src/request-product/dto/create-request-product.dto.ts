import { IsNotEmpty, IsString, MinLength, IsNumber, Min, IsOptional } from "class-validator";

export class CreateRequestProductDto {
    @IsString()
    @IsNotEmpty({ message: 'Title is required' })
    titleNeed: string;

    @IsString()
    @MinLength(5, { message: 'Details must be at least 5 characters long' })
    details: string;

    @IsNumber()
    @Min(1, { message: 'Quantity must be at least 1' })
    qauntity: number;

    @IsOptional()
    @IsString()
    category: string;
}
