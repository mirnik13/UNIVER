import { Injectable, NotFoundException } from '@nestjs/common';

export interface Item {
  id: number;
  name: string;
}

@Injectable()
export class AppService {
  private items: Item[] = [{ id: 1, name: 'Item 1' }];

  getItems(): Item[] {
    return this.items;
  }

  getItem(id: number): Item {
    const item = this.items.find(i => i.id === id);
    if (!item) throw new NotFoundException(`Item ${id} not found`);
    return item;
  }

  createItem(name: string): Item {
    const newItem = { id: this.items.length + 1, name };
    this.items.push(newItem);
    return newItem;
  }
}