export interface IBaseRepository<T> {
  findAll(): Promise<T[]>;
  findOne(id: string): Promise<T | null>;
  create(data: Partial<T>): T;
  save(entity: T): Promise<T>;
  delete(id: string): Promise<void>;
}
