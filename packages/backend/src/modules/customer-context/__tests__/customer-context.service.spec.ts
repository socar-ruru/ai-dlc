import fc from 'fast-check';
import { NotFoundException } from '@nestjs/common';
import { CustomerContextService } from '../customer-context.service';
import { CustomerContext } from '../entities/customer-context.entity';
import { customerContextArb } from './arbitraries';

/** 경량 Repository mock (U1 패턴 동일). */
function makeRepoMock<T extends { id?: string }>(initial: T[] = []) {
  const store = [...initial];
  return {
    store,
    create: jest.fn((v: Partial<T>) => ({ ...v } as T)),
    save: jest.fn(async (v: T) => v),
    findOne: jest.fn(async ({ where }: { where: { id?: string; sessionId?: string } }) => {
      if (where.id) return store.find((e) => (e as any).id === where.id) ?? null;
      if (where.sessionId) return store.find((e) => (e as any).sessionId === where.sessionId) ?? null;
      return null;
    }),
  } as any;
}

/** CustomerContextView 직렬화 round-trip 검증 헬퍼. PBT-02. */
function roundTrip<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

describe('CustomerContextService (예시 기반)', () => {
  it('create: 컨텍스트가 저장되고 뷰가 반환된다', async () => {
    const now = new Date();
    const mockRepo = makeRepoMock<CustomerContext>();
    mockRepo.save.mockResolvedValue({
      id: 'ctx-1',
      sessionId: null,
      lang: 'ko',
      accessibilityOptions: [],
      situationOptions: [],
      createdAt: now,
      updatedAt: now,
    });

    const service = new CustomerContextService(mockRepo);
    const result = await service.create({
      lang: 'ko',
      accessibilityOptions: [],
      situationOptions: [],
    });

    expect(mockRepo.save).toHaveBeenCalled();
    expect(result.lang).toBe('ko');
    expect(result.id).toBe('ctx-1');
  });

  it('getById: 존재하지 않는 contextId → NotFoundException', async () => {
    const mockRepo = makeRepoMock<CustomerContext>();
    const service = new CustomerContextService(mockRepo);

    await expect(service.getById('nonexistent')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('getBySessionId: sessionId 로 조회 성공', async () => {
    const now = new Date();
    const entity = Object.assign(new CustomerContext(), {
      id: 'ctx-2',
      sessionId: 'sess-1',
      lang: 'en',
      accessibilityOptions: ['SILENT_MODE'],
      situationOptions: ['PET'],
      createdAt: now,
      updatedAt: now,
    });
    const mockRepo = makeRepoMock<CustomerContext>([entity]);
    const service = new CustomerContextService(mockRepo);

    const result = await service.getBySessionId('sess-1');
    expect(result).not.toBeNull();
    expect(result?.lang).toBe('en');
  });

  it('getBySessionId: 없는 sessionId → null 반환', async () => {
    const mockRepo = makeRepoMock<CustomerContext>();
    const service = new CustomerContextService(mockRepo);
    const result = await service.getBySessionId('ghost-session');
    expect(result).toBeNull();
  });

  it('bindSession: sessionId 바인딩 후 저장', async () => {
    const now = new Date();
    const entity = Object.assign(new CustomerContext(), {
      id: 'ctx-3',
      sessionId: null,
      lang: 'ko',
      accessibilityOptions: [],
      situationOptions: [],
      createdAt: now,
      updatedAt: now,
    });
    const mockRepo = makeRepoMock<CustomerContext>([entity]);
    mockRepo.findOne.mockResolvedValue(entity);
    mockRepo.save.mockResolvedValue({ ...entity, sessionId: 'sess-99' });

    const service = new CustomerContextService(mockRepo);
    const result = await service.bindSession('ctx-3', { sessionId: 'sess-99' });
    expect(result.sessionId).toBe('sess-99');
    expect(mockRepo.save).toHaveBeenCalled();
  });
});

describe('CustomerContextService (PBT)', () => {
  // PBT-02 round-trip: CustomerContextView JSON 직렬화 ↔ 역직렬화
  it('[PBT-02] CustomerContextView 는 JSON round-trip 후 동일하다', () => {
    fc.assert(
      fc.property(customerContextArb, (context) => {
        const now = new Date();
        const entityWithDates = Object.assign(context, { createdAt: now, updatedAt: now });
        const mockRepo = makeRepoMock<CustomerContext>([entityWithDates]);
        mockRepo.findOne.mockResolvedValue(entityWithDates);

        // toView 는 private — 서비스를 통해 간접 검증
        const service = new CustomerContextService(mockRepo);
        return service.getById(context.id).then((view) => {
          const rt = roundTrip(view);
          expect(rt).toEqual(view);
        });
      }),
    );
  });
});
