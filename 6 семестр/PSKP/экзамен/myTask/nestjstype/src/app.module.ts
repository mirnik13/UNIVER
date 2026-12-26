// src/app.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ItemController } from './app.controller';
import { ItemService } from './app.service';
import { Item } from './item.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'oracle',
      host: 'localhost',
      port: 1521,
      username: 'KPIZZA',          // ваше имя пользователя
      password: '555555',          // ваш пароль
      serviceName: 'KIPIZZA_PDB',  // или SID: 'KIPIZZA_PDB'
      entities: [Item],
      synchronize: false, // отключайте в production, чтобы не потерять данные
      logging: true,
    }),
    TypeOrmModule.forFeature([Item]),
  ],
  controllers: [ItemController],
  providers: [ItemService],
})
export class AppModule {}