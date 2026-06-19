import { BadRequestException } from '@nestjs/common';
import { CatalogService } from '../catalog.service';
import { Menu } from '../entities/menu.entity';

/** 예시 기반 테스트: 핵심 검증/규칙 (PBT-10 보완). 리포지토리는 경량 mock. */
function makeRepoMock<T extends { id?: string }>(initial: T[] = []) {
  const store = [...initial];
  return {
    store,
    create: jest.fn((v: Partial<T>) => v as T),
    save: jest.fn(async (v: T | T[]) => v),
    find: jest.fn(async () => store),
    findOne: jest.fn(async ({ where }: { where: { id: string } }) =>
      store.find((m) => m.id === where.id) ?? null,
    ),
    delete: jest.fn(async () => ({ affected: 1 })),
  } as any;
}

describe('CatalogService (예시 기반)', () => {
  it('ko 번역이 없으면 메뉴 생성이 거부된다 (BR-1/BR-14)', async () => {
    const service = new CatalogService(
      makeRepoMock(),
      makeRepoMock<Menu>(),
      makeRepoMock(),
      makeRepoMock(),
      makeRepoMock(),
    );
    await expect(
      service.createMenu('store-1', {
        categoryId: 'c1',
        price: 9000,
        translations: [{ lang: 'en', name: 'Bulgogi' }],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('ko 번역이 있으면 메뉴가 생성된다', async () => {
    const menus = makeRepoMock<Menu>();
    const service = new CatalogService(
      makeRepoMock(),
      menus,
      makeRepoMock(),
      makeRepoMock(),
      makeRepoMock(),
    );
    await service.createMenu('store-1', {
      categoryId: 'c1',
      price: 9000,
      translations: [{ lang: 'ko', name: '불고기' }],
    });
    expect(menus.save).toHaveBeenCalled();
  });

  it('reorder 시 카테고리에 없는 메뉴 id 는 거부된다 (BR-13)', async () => {
    const menus = makeRepoMock<Menu>([
      Object.assign(new Menu(), { id: 'm1', categoryId: 'c1', isDeleted: false, displayOrder: 0 }),
    ]);
    const service = new CatalogService(
      makeRepoMock(),
      menus,
      makeRepoMock(),
      makeRepoMock(),
      makeRepoMock(),
    );
    await expect(
      service.reorderMenus('c1', { orderedIds: ['m1', 'ghost'] }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
