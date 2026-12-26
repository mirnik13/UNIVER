import { ItemService } from './app.service';
import { Item } from './item.entity';
export declare class ItemController {
    private readonly itemService;
    constructor(itemService: ItemService);
    findAll(): Promise<Item[]>;
    findOne(id: string): Promise<Item | null>;
    create(itemData: Partial<Item>): Promise<Item>;
    update(id: string, itemData: Partial<Item>): Promise<Item | null>;
    remove(id: string): Promise<void>;
}
