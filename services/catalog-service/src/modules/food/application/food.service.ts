import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { IFoodRepository } from '../domain/food.repository.interface';
import { CreateFoodDto } from '../api/dto/create-food.dto';
import { Food } from '../domain/food.entity';

@Injectable()
export class FoodService {
    constructor(
        @Inject('IFoodRepository')
        private readonly foodRepository: IFoodRepository,
    ) { }

    async getAllFoods(): Promise<Food[]> {
        return this.foodRepository.findAll();
    }

    async getAvailableFoods(): Promise<Food[]> {
        return this.foodRepository.findAvailable();
    }

    async getFoodById(id: string): Promise<Food> {
        const food = await this.foodRepository.findOne(id);
        if (!food) throw new NotFoundException('Food item not found');
        return food;
    }

    async createFood(dto: CreateFoodDto): Promise<Food> {
        const food = this.foodRepository.create(dto);
        return this.foodRepository.save(food);
    }

    async updateFood(id: string, dto: Partial<CreateFoodDto>): Promise<Food> {
        const food = await this.getFoodById(id);
        Object.assign(food, dto);
        return this.foodRepository.save(food);
    }

    async deleteFood(id: string): Promise<void> {
        await this.foodRepository.delete(id);
    }
}
