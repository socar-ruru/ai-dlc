import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

/**
 * TypeORM + MySQL 연결. PoC 이므로 synchronize=true 로 엔티티 자동 동기화.
 * (운영 환경에서는 마이그레이션 사용 권장 — 본 PoC 범위 밖)
 */
@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 3306),
      username: process.env.DB_USER ?? 'cto',
      password: process.env.DB_PASSWORD ?? 'cto_pw',
      database: process.env.DB_NAME ?? 'context_table_order',
      autoLoadEntities: true,
      synchronize: true,
    }),
  ],
})
export class DatabaseModule {}
