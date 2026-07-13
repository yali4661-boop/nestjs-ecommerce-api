import { IsNotEmpty, IsString, IsUrl, Length, IsOptional } from "class-validator";

export class CreateCategoryDto {
    @IsNotEmpty()
    @IsString()
    @Length(3, 50, { message: 'Name must be between 3 and 50 characters' })
    name: string;

    @IsOptional()
    @IsString()
    @IsUrl({}, { message: 'Image must be a valid URL' })
    image: string;

}
