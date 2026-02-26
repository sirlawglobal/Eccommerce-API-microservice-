import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Food } from './domain/food.entity';
import { FoodRepository } from './infrastructure/food.repository';
import { FoodService } from './application/food.service';
import { FoodController } from './api/food.controller';

@Module({
    imports: [TypeOrmModule.forFeature([Food])],
    controllers: [FoodController],
    providers: [
        FoodService,
        {
            provide: 'IFoodRepository',
            useClass: FoodRepository,
        },
    ],
    exports: [FoodService],
})
export class FoodModule { }
