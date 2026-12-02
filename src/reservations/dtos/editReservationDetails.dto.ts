import { IsNotEmpty, IsInt, IsPositive } from "class-validator";

export class EditReservationDetailsDto {
    @IsNotEmpty()
    @IsInt()
    @IsPositive()
    quantity: number
}