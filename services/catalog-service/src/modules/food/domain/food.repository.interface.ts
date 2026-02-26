import { Food } from '../domain/food.entity';
import { IBaseRepository } from '../../../../../../common/interfaces/base.repository.interface';

export interface IFoodRepository extends IBaseRepository<Food> {
    findAvailable(): Promise<Food[]>;
}
