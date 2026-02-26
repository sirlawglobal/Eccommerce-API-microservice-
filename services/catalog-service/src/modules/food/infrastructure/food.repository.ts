import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Food } from '../domain/food.entity';
import { IFoodRepository } from '../domain/food.repository.interface';

@Injectable()
export class FoodRepository implements IFoodRepository {
    constructor(
        @InjectRepository(Food)
        private readonly repository: Repository<Food>,
    ) { }

    async findAll(): Promise<Food[]> {
        return this.repository.find();
    }

    async findOne(id: string): Promise<Food | null> {
        return this.repository.findOneBy({ id } as any);
    }

    async findAvailable(): Promise<Food[]> {
        return this.repository.find({ where: { isAvailable: true } });
    }

    create(data: Partial<Food>): Food {
        return this.repository.create(data);
    }

    async save(food: Food): Promise<Food> {
        return this.repository.save(food);
    }

    async delete(id: string): Promise<void> {
        await this.repository.delete(id);
    }
}
