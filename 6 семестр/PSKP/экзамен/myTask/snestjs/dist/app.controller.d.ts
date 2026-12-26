import { AppService } from './app.service';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    getItems(): import("./app.service").Item[];
    getItem(id: number): import("./app.service").Item;
    createItem(name: string): import("./app.service").Item;
}
