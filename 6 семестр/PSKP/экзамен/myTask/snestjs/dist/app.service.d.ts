export interface Item {
    id: number;
    name: string;
}
export declare class AppService {
    private items;
    getItems(): Item[];
    getItem(id: number): Item;
    createItem(name: string): Item;
}
