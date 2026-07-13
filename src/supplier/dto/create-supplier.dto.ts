import { IsUrl, IsString, IsNotEmpty } from "class-validator";

export class CreateSupplierDto {
    @IsString()
    @IsNotEmpty({ message: "Name is required" })
    name: string;

    @IsUrl()
    @IsNotEmpty({ message: "Website is required" })
    website: string;
}
