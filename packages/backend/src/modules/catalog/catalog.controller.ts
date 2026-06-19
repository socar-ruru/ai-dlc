import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CategoryView, DEFAULT_LANG, isLang, Lang } from '@cto/shared';
import { CatalogService } from './catalog.service';
import {
  CreateMenuDto,
  PetOptionDto,
  ReorderDto,
  SetTagsDto,
  StoreNoticeDto,
  UpdateMenuDto,
} from './dto/catalog.dto';

@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  // ---- 고객 ----
  /** US-C3: 현지화 메뉴 조회 */
  @Get('menu')
  getMenu(
    @Query('storeId') storeId: string,
    @Query('lang') langRaw?: string,
  ): Promise<CategoryView[]> {
    const lang: Lang = isLang(langRaw) ? langRaw : DEFAULT_LANG;
    return this.catalog.getMenu(storeId, lang);
  }

  // ---- 관리자 ----
  @Post('admin/menu')
  createMenu(@Query('storeId') storeId: string, @Body() dto: CreateMenuDto) {
    return this.catalog.createMenu(storeId, dto);
  }

  @Put('admin/menu/:id')
  updateMenu(@Param('id') id: string, @Body() dto: UpdateMenuDto) {
    return this.catalog.updateMenu(id, dto);
  }

  @Delete('admin/menu/:id')
  deleteMenu(@Param('id') id: string) {
    return this.catalog.deleteMenu(id);
  }

  @Put('admin/category/:categoryId/menu/reorder')
  reorder(@Param('categoryId') categoryId: string, @Body() dto: ReorderDto) {
    return this.catalog.reorderMenus(categoryId, dto);
  }

  @Put('admin/menu/:id/tags')
  setTags(@Param('id') id: string, @Body() dto: SetTagsDto) {
    return this.catalog.setTags(id, dto);
  }

  @Put('admin/pet-options')
  upsertPetOption(@Query('storeId') storeId: string, @Body() dto: PetOptionDto) {
    return this.catalog.upsertPetOption(storeId, dto);
  }

  @Post('admin/store-notices')
  createNotice(@Query('storeId') storeId: string, @Body() dto: StoreNoticeDto) {
    return this.catalog.createNotice(storeId, dto);
  }
}
