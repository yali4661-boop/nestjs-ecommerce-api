import { Type } from "class-transformer";
import { IsNotEmpty, IsString, Length, IsNumber } from "class-validator";

export class CreateSubCategoryDto {
    @IsNotEmpty()
    @IsString()
    @Length(3, 50, { message: 'Name must be between 3 and 50 characters' })
    name: string;

    @IsNotEmpty()
    @IsNumber()
    @Type(() => Number)
    categoryId: number;
}
