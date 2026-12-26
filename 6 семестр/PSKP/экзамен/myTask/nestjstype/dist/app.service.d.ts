import { Repository } from 'typeorm';
import { Item } from './item.entity';
export declare class ItemService {
    private itemRepository;
    constructor(itemRepository: Repository<Item>);
    findAll(): Promise<Item[]>;
    findOne(id: number): Promise<Item | null>;
    create(itemData: Partial<Item>): Promise<Item>;
    update(id: number, itemData: Partial<Item>): Promise<Item | null>;
    remove(id: number): Promise<void>;
}
