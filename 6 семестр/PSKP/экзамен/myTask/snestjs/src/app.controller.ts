import { Body, Controller, Get, Param, ParseIntPipe, Post, UseFilters } from '@nestjs/common';
import { AppService } from './app.service';
import { HttpExceptionFilter } from './http-exception.filter';

@Controller('items')
@UseFilters(HttpExceptionFilter)
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getItems() {
    return this.appService.getItems();
  }

  @Get(':id')
  getItem(@Param('id', ParseIntPipe) id: number) {
    return this.appService.getItem(id);
  }

  @Post()
  createItem(@Body('name') name: string) {
    return this.appService.createItem(name);
  }
}