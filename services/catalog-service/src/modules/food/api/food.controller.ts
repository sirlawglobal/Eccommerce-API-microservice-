import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { FoodService } from '../application/food.service';
import { CreateFoodDto } from './dto/create-food.dto';

@Controller('foods')
export class FoodController {
    constructor(private readonly foodService: FoodService) { }

    @Get()
    getAll() {
        return this.foodService.getAvailableFoods();
    }

    @Get(':id')
    getOne(@Param('id') id: string) {
        return this.foodService.getFoodById(id);
    }

    @Post()
    create(@Body() dto: CreateFoodDto) {
        return this.foodService.createFood(dto);
    }

    @Put(':id')
    update(@Param('id') id: string, @Body() dto: Partial<CreateFoodDto>) {
        return this.foodService.updateFood(id, dto);
    }

    @Delete(':id')
    delete(@Param('id') id: string) {
        return this.foodService.deleteFood(id);
    }
}
