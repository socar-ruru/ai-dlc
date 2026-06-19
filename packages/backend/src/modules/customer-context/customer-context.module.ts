import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerContext } from './entities/customer-context.entity';
import { CustomerContextService } from './customer-context.service';
import { CustomerContextController } from './customer-context.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerContext])],
  controllers: [CustomerContextController],
  providers: [CustomerContextService],
  exports: [CustomerContextService], // U3(Ordering)에서 세션 바인딩 시 사용
})
export class CustomerContextModule {}
