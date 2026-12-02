import { IsNotEmpty, IsNumber } from "class-validator";

export class CreateReservationDto {
    @IsNotEmpty()
    @IsNumber()
    offerId: number

    @IsNotEmpty()
    @IsNumber()
    quantity: number
}