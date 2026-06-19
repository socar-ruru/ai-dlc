import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Table } from './entities/table.entity';
import { TableSession } from './entities/table-session.entity';
import { OrderHistory } from './entities/order-history.entity';
import { TokenService } from './token.service';
import { TableSessionService } from './table-session.service';
import { TableSessionController } from './table-session.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Table, TableSession, OrderHistory])],
  controllers: [TableSessionController],
  providers: [TokenService, TableSessionService],
  exports: [
    TableSessionService, // U3(Ordering), U5(OperatorConsole)가 세션 보장/완료에 사용
    TokenService,        // 필요 시 외부 모듈에서 직접 토큰 검증
  ],
})
export class TableSessionModule {}
