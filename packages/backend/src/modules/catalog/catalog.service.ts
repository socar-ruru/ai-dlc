import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CategoryView, DEFAULT_LANG, Lang } from '@cto/shared';
import { Category } from './entities/category.entity';
import { Menu } from './entities/menu.entity';
import { MenuTranslation } from './entities/menu-translation.entity';
import { MenuAllergy } from './entities/menu-allergy.entity';
import { PetOption } from './entities/pet-option.entity';
import { StoreNotice } from './entities/store-notice.entity';
import { toCategoryViews } from './menu-view.mapper';
import {
  CreateMenuDto,
  PetOptionDto,
  ReorderDto,
  SetTagsDto,
  StoreNoticeDto,
  UpdateMenuDto,
} from './dto/catalog.dto';

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(Category) private readonly categories: Repository<Category>,
    @InjectRepository(Menu) private readonly menus: Repository<Menu>,
    @InjectRepository(MenuAllergy) private readonly allergies: Repository<MenuAllergy>,
    @InjectRepository(PetOption) private readonly petOptions: Repository<PetOption>,
    @InjectRepository(StoreNotice) private readonly notices: Repository<StoreNotice>,
  ) {}

  /** 고객 메뉴 조회 (현지화, 노출 필터, 정렬). US-C3 */
  async getMenu(storeId: string, lang: Lang): Promise<CategoryView[]> {
    const categories = await this.categories.find({ where: { storeId } });
    const menus = await this.menus.find({ where: { storeId, isDeleted: false } });
    const byCategory = new Map<string, Menu[]>();
    for (const m of menus) {
      const list = byCategory.get(m.categoryId) ?? [];
      list.push(m);
      byCategory.set(m.categoryId, list);
    }
    return toCategoryViews(categories, byCategory, lang);
  }

  /** 메뉴 생성. BR-1(필수), BR-2(가격>0, DTO), BR-14(ko 번역 필수). US-M1 */
  async createMenu(storeId: string, dto: CreateMenuDto): Promise<Menu> {
    this.assertHasKo(dto.translations.map((t) => t.lang));
    const menu = this.menus.create({
      storeId,
      categoryId: dto.categoryId,
      price: dto.price,
      imageUrl: dto.imageUrl ?? null,
      spiciness: dto.spiciness ?? 0,
      recommendedServings: dto.recommendedServings ?? null,
      isVegan: dto.diet?.isVegan ?? false,
      isHalal: dto.diet?.isHalal ?? false,
      isAlcoholFree: dto.diet?.isAlcoholFree ?? false,
      containsPork: dto.diet?.containsPork ?? false,
      translations: dto.translations.map((t) =>
        Object.assign(new MenuTranslation(), {
          lang: t.lang,
          name: t.name,
          description: t.description ?? null,
          howToEat: t.howToEat ?? null,
        }),
      ),
    });
    return this.menus.save(menu);
  }

  /** 메뉴 수정. US-M1 */
  async updateMenu(menuId: string, dto: UpdateMenuDto): Promise<Menu> {
    const menu = await this.requireMenu(menuId);
    Object.assign(menu, {
      categoryId: dto.categoryId ?? menu.categoryId,
      price: dto.price ?? menu.price,
      imageUrl: dto.imageUrl ?? menu.imageUrl,
      spiciness: dto.spiciness ?? menu.spiciness,
      recommendedServings: dto.recommendedServings ?? menu.recommendedServings,
      isVegan: dto.diet?.isVegan ?? menu.isVegan,
      isHalal: dto.diet?.isHalal ?? menu.isHalal,
      isAlcoholFree: dto.diet?.isAlcoholFree ?? menu.isAlcoholFree,
      containsPork: dto.diet?.containsPork ?? menu.containsPork,
      isVisible: dto.isVisible ?? menu.isVisible,
      isSoldOut: dto.isSoldOut ?? menu.isSoldOut,
    });
    return this.menus.save(menu);
  }

  /** Soft delete (BR-10). US-M1 */
  async deleteMenu(menuId: string): Promise<void> {
    const menu = await this.requireMenu(menuId);
    menu.isDeleted = true;
    await this.menus.save(menu);
  }

  /** 카테고리 내 노출 순서 재배열 (BR-13). US-M1 */
  async reorderMenus(categoryId: string, dto: ReorderDto): Promise<void> {
    const menus = await this.menus.find({ where: { categoryId, isDeleted: false } });
    const idSet = new Set(menus.map((m) => m.id));
    for (const id of dto.orderedIds) {
      if (!idSet.has(id)) {
        throw new BadRequestException(`menu ${id} not in category ${categoryId}`);
      }
    }
    const orderMap = new Map(dto.orderedIds.map((id, idx) => [id, idx]));
    for (const m of menus) {
      const next = orderMap.get(m.id);
      if (next !== undefined) {
        m.displayOrder = next;
      }
    }
    await this.menus.save(menus);
  }

  /** 태그 설정 (알러지/맵기/식이). BR-4. US-M2 */
  async setTags(menuId: string, dto: SetTagsDto): Promise<Menu> {
    const menu = await this.requireMenu(menuId);
    if (dto.spiciness !== undefined) menu.spiciness = dto.spiciness;
    if (dto.diet) {
      menu.isVegan = dto.diet.isVegan ?? menu.isVegan;
      menu.isHalal = dto.diet.isHalal ?? menu.isHalal;
      menu.isAlcoholFree = dto.diet.isAlcoholFree ?? menu.isAlcoholFree;
      menu.containsPork = dto.diet.containsPork ?? menu.containsPork;
    }
    if (dto.allergies) {
      await this.allergies.delete({ menu: { id: menuId } });
      menu.allergies = dto.allergies.map((code) =>
        Object.assign(new MenuAllergy(), { allergyCode: code }),
      );
    }
    return this.menus.save(menu);
  }

  /** 펫 옵션 upsert. US-M3 */
  async upsertPetOption(storeId: string, dto: PetOptionDto): Promise<PetOption> {
    const existing = await this.petOptions.findOne({ where: { storeId, type: dto.type } });
    const entity = existing ?? this.petOptions.create({ storeId, type: dto.type });
    entity.isEnabled = dto.isEnabled;
    entity.label = dto.label;
    return this.petOptions.save(entity);
  }

  /** 매장 안내 등록. US-M3 / US-A4 */
  async createNotice(storeId: string, dto: StoreNoticeDto): Promise<StoreNotice> {
    return this.notices.save(
      this.notices.create({
        storeId,
        category: dto.category,
        content: dto.content,
        isActive: dto.isActive,
      }),
    );
  }

  private async requireMenu(menuId: string): Promise<Menu> {
    const menu = await this.menus.findOne({ where: { id: menuId } });
    if (!menu || menu.isDeleted) {
      throw new NotFoundException(`menu ${menuId} not found`);
    }
    return menu;
  }

  /** BR-1/BR-14: ko 번역 필수. */
  private assertHasKo(langs: Lang[]): void {
    if (!langs.includes(DEFAULT_LANG)) {
      throw new BadRequestException('ko(기본 언어) 번역은 필수입니다');
    }
  }
}
