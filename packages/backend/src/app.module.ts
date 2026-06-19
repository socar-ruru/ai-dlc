import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { CatalogModule } from './modules/catalog/catalog.module';
import { CustomerContextModule } from './modules/customer-context/customer-context.module';
import { TableSessionModule } from './modules/table-session/table-session.module';

@Module({
  imports: [DatabaseModule, CatalogModule, CustomerContextModule, TableSessionModule],
})
export class AppModule {}
