import { IsString, MinLength, MaxLength, IsOptional, IsUrl } from "class-validator";

export class CreateBrandDto {
    @IsString()
    @MinLength(3, { message: 'Brand name must be at least 3 characters long' })
    @MaxLength(100, { message: 'Brand name cannot exceed 100 characters' })
    name: string;

    @IsOptional()
    @IsUrl({}, { message: 'Brand image must be a valid URL' })
    image: string;
}
