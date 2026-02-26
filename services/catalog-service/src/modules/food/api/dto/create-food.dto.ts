import { IsString, IsNumber, IsOptional, IsBoolean } from 'class-validator';

export class CreateFoodDto {
    @IsString()
    name: string;

    @IsNumber()
    price: number;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsBoolean()
    isAvailable?: boolean;
}
