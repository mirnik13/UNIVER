import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'CELEBRITIES' })   // ← явно указываем таблицу в БД
export class Item {
  @PrimaryGeneratedColumn({ name: 'ID' })
  id: number;

  @Column({ name: 'FULL_NAME', length: 200 })
  full_name: string;

  @Column({ name: 'NATIONALITY', length: 100, nullable: true })
  nationality: string;

  @Column({ name: 'REQ_PHOTO_PATH', length: 500, nullable: true })
  req_photo_path: string;
}