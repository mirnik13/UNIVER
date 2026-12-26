// src/item.controller.ts
import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ItemService } from './app.service';
import { Item } from './item.entity';

@Controller('CELEBRITIES')
export class ItemController {
  constructor(private readonly itemService: ItemService) {}

  @Get()
  findAll(): Promise<Item[]> {
    return this.itemService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Item | null> {
    return this.itemService.findOne(+id);
  }

  @Post()
  create(@Body() itemData: Partial<Item>): Promise<Item> {
    return this.itemService.create(itemData);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() itemData: Partial<Item>): Promise<Item | null> {
    return this.itemService.update(+id, itemData);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.itemService.remove(+id);
  }
}