import { IsBoolean, IsNumber } from "class-validator";




export class UpdatePaidCashDto {
    @IsNumber()
    orderId: number;

    @IsBoolean()
    isPaid: boolean;
}