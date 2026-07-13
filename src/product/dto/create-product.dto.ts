import { IsNumber, IsString, IsNotEmpty, IsUrl, IsOptional, Min, Max, IsArray, MinLength } from "class-validator";

export class CreateProductDto {
    @IsString()
    @IsNotEmpty({ message: "Title is required" })
    @MinLength(3, { message: "Title must be at least 3 characters long" })
    title: string;

    @IsString()
    @IsNotEmpty({ message: "Description is required" })
    @MinLength(20, { message: "Description must be at least 20 characters long" })
    description: string;

    @IsNumber()
    @Min(1, { message: "Quantity must be at least 1" })
    @Max(500, { message: "Quantity cannot exceed 500" })
    @IsNotEmpty({ message: "Quantity is required" })
    quantity: number;

    @IsUrl()
    @IsNotEmpty({ message: "Image cover is required" })
    imageCover: string;

    @IsArray()
    @IsOptional()
    @IsUrl({}, { each: true })
    images?: string[];

    @IsOptional()
    @IsNumber()
    sold?: number;

    @IsNumber()
    @IsNotEmpty({ message: "Price is required" })
    @Min(1, { message: "Price must be at least 1" })
    @Max(20000, { message: "Price cannot exceed 20000" })
    price: number;

    @IsOptional()
    @IsNumber()
    @Min(1, { message: "Price after discount must be at least 1" })
    @Max(20000, { message: "Price after discount cannot exceed 20000" })
    priceAfterDiscount?: number;

    @IsArray()
    @IsOptional()
    @IsString({ each: true })
    color?: string[];

    @IsNumber()
    @IsNotEmpty({ message: "Category is required" })
    categoryId: number;

    @IsNumber()
    @IsOptional()
    subCategoryId?: number;

    @IsNumber()
    @IsOptional()
    brandId?: number;

    @IsOptional()
    @IsNumber()
    ratingsAverage?: number;

    @IsOptional()
    @IsNumber()
    ratingsQuantity?: number;
}
