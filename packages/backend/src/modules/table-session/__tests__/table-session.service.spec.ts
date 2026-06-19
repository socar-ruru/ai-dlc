import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { TableSessionService } from '../table-session.service';
import { TokenService } from '../token.service';
import { Table } from '../entities/table.entity';
import { TableSession } from '../entities/table-session.entity';
import { OrderHistory } from '../entities/order-history.entity';

// ──────────────────────────────────────────────────────────────────────
// 경량 mock 팩토리 (U1 catalog.service.spec.ts 동일 패턴)
// ──────────────────────────────────────────────────────────────────────

function makeRepoMock<T extends { id?: string }>(initial: T[] = []) {
  const store = [...initial];
  return {
    store,
    create: jest.fn((v: Partial<T>) => ({ ...v }) as T),
    save: jest.fn(async (v: T) => {
      if (!v.id) {
        (v as T & { id: string }).id = `generated-${Math.random()}`;
      }
      const idx = store.findIndex((e) => e.id === v.id);
      if (idx >= 0) {
        store[idx] = v;
      } else {
        store.push(v);
      }
      return v;
    }),
    find: jest.fn(async ({ where }: { where?: Partial<T> } = {}) => {
      if (!where) return [...store];
      return store.filter((e) =>
        Object.entries(where!).every(([k, v]) => (e as Record<string, unknown>)[k] === v),
      );
    }),
    findOne: jest.fn(async ({ where }: { where: Partial<T> }) =>
      store.find((e) =>
        Object.entries(where).every(([k, v]) => (e as Record<string, unknown>)[k] === v),
      ) ?? null,
    ),
    update: jest.fn(async () => ({ affected: 1 })),
    create: jest.fn((v: Partial<T>) => ({ ...v }) as T),
  } as any;
}

/** DataSource mock (트랜잭션 블록 즉시 실행). */
function makeDataSourceMock() {
  return {
    transaction: jest.fn(async (cb: (em: unknown) => Promise<void>) => {
      const em = {
        create: jest.fn((entity: unknown, data: unknown) => ({ ...data as object })),
        save: jest.fn(async (entity: unknown, data: unknown) => data),
        update: jest.fn(async () => ({ affected: 1 })),
      };
      return cb(em);
    }),
  } as any;
}

function makeTokenService(): TokenService {
  process.env['QR_TOKEN_SECRET'] = 'test-secret';
  return new TokenService();
}

function makeService(
  tableMock = makeRepoMock<Table>(),
  sessionMock = makeRepoMock<TableSession>(),
  historyMock = makeRepoMock<OrderHistory>(),
  tokenSvc = makeTokenService(),
  dsMock = makeDataSourceMock(),
): TableSessionService {
  return new TableSessionService(
    tableMock,
    sessionMock,
    historyMock,
    tokenSvc,
    dsMock,
  );
}

// ──────────────────────────────────────────────────────────────────────
// 테이블 등록 / QR
// ──────────────────────────────────────────────────────────────────────

describe('TableSessionService — 테이블 등록/QR', () => {
  it('테이블 등록 시 QR 토큰이 생성된다 (US-M4)', async () => {
    const svc = makeService();
    const result = await svc.registerTable('store-1', { tableNo: 'T1' });
    expect(result.tableNo).toBe('T1');
    expect(result.storeId).toBe('store-1');
    expect(typeof result.qrToken).toBe('string');
    expect(result.qrToken.length).toBeGreaterThan(0);
  });

  it('중복 tableNo 등록 시 ConflictException이 발생한다 (BR-T1)', async () => {
    const existing = Object.assign(new Table(), {
      id: 't-1',
      storeId: 'store-1',
      tableNo: 'T1',
      isActive: true,
    });
    const tableMock = makeRepoMock<Table>([existing]);
    // findOne이 existing을 반환하도록
    tableMock.findOne = jest.fn(async () => existing);
    const svc = makeService(tableMock);
    await expect(svc.registerTable('store-1', { tableNo: 'T1' })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('생성된 QR 토큰은 verifyQrToken으로 검증 가능하다', async () => {
    const svc = makeService();
    const result = await svc.registerTable('store-1', { tableNo: 'T2' });
    const verified = svc.verifyQrToken(result.qrToken);
    expect(verified.valid).toBe(true);
    if (verified.valid) {
      expect(verified.storeId).toBe('store-1');
      expect(verified.tableNo).toBe('T2');
    }
  });

  it('잘못된 토큰은 valid=false를 반환한다 (US-C1 위변조 방지)', () => {
    const svc = makeService();
    const result = svc.verifyQrToken('invalid-token-xyz');
    expect(result.valid).toBe(false);
  });
});

// ──────────────────────────────────────────────────────────────────────
// 세션 라이프사이클
// ──────────────────────────────────────────────────────────────────────

describe('TableSessionService — 세션 라이프사이클', () => {
  it('활성 세션이 없으면 ensureActiveSession이 새 세션을 생성한다 (첫 주문 자동 생성)', async () => {
    const tableObj = Object.assign(new Table(), {
      id: 'table-1',
      storeId: 'store-1',
      tableNo: 'T1',
      isActive: true,
    });
    const tableMock = makeRepoMock<Table>([tableObj]);
    tableMock.findOne = jest.fn(async ({ where }: { where: Partial<Table> }) => {
      if (where.id === 'table-1') return tableObj;
      return null;
    });
    const sessionMock = makeRepoMock<TableSession>();
    sessionMock.findOne = jest.fn(async () => null); // 기존 세션 없음

    const svc = makeService(tableMock, sessionMock);
    const session = await svc.ensureActiveSession('table-1');
    expect(session.status).toBe('active');
    expect(session.tableId).toBe('table-1');
    expect(sessionMock.save).toHaveBeenCalled();
  });

  it('활성 세션이 있으면 ensureActiveSession이 기존 세션을 반환한다 (BR-T2)', async () => {
    const existingSession = Object.assign(new TableSession(), {
      id: 'session-1',
      tableId: 'table-1',
      storeId: 'store-1',
      status: 'active' as const,
      startedAt: new Date(),
      completedAt: null,
    });
    const tableMock = makeRepoMock<Table>();
    const sessionMock = makeRepoMock<TableSession>([existingSession]);
    sessionMock.findOne = jest.fn(async () => existingSession);

    const svc = makeService(tableMock, sessionMock);
    const session = await svc.ensureActiveSession('table-1');
    expect(session.id).toBe('session-1');
    expect(sessionMock.save).not.toHaveBeenCalled(); // 새로 저장하지 않음
  });

  it('getActiveSession은 활성 세션이 없으면 null을 반환한다', async () => {
    const sessionMock = makeRepoMock<TableSession>();
    sessionMock.findOne = jest.fn(async () => null);
    const svc = makeService(makeRepoMock<Table>(), sessionMock);
    const result = await svc.getActiveSession('no-session-table');
    expect(result).toBeNull();
  });

  it('completeSession은 active 세션을 completed로 변경한다', async () => {
    const session = Object.assign(new TableSession(), {
      id: 'session-2',
      tableId: 'table-1',
      storeId: 'store-1',
      status: 'active' as const,
      startedAt: new Date(),
      completedAt: null,
    });
    const sessionMock = makeRepoMock<TableSession>([session]);
    sessionMock.findOne = jest.fn(async () => session);

    const svc = makeService(makeRepoMock<Table>(), sessionMock);
    await expect(svc.completeSession('session-2', [])).resolves.toBeUndefined();
  });

  it('completeSession — 이미 completed 세션은 BadRequestException 발생', async () => {
    const session = Object.assign(new TableSession(), {
      id: 'session-3',
      tableId: 'table-1',
      storeId: 'store-1',
      status: 'completed' as const,
      startedAt: new Date(),
      completedAt: new Date(),
    });
    const sessionMock = makeRepoMock<TableSession>([session]);
    sessionMock.findOne = jest.fn(async () => session);

    const svc = makeService(makeRepoMock<Table>(), sessionMock);
    await expect(svc.completeSession('session-3', [])).rejects.toBeInstanceOf(BadRequestException);
  });

  it('completeSession — 존재하지 않는 sessionId는 NotFoundException 발생', async () => {
    const sessionMock = makeRepoMock<TableSession>();
    sessionMock.findOne = jest.fn(async () => null);
    const svc = makeService(makeRepoMock<Table>(), sessionMock);
    await expect(svc.completeSession('ghost-session', [])).rejects.toBeInstanceOf(NotFoundException);
  });

  it('toActiveSessionView는 세션을 올바른 뷰 형태로 변환한다', () => {
    const session = Object.assign(new TableSession(), {
      id: 'session-v',
      tableId: 'table-1',
      storeId: 'store-1',
      status: 'active' as const,
      startedAt: new Date('2025-01-01T00:00:00Z'),
      completedAt: null,
    });
    const svc = makeService();
    const view = svc.toActiveSessionView(session);
    expect(view.sessionId).toBe('session-v');
    expect(view.tableId).toBe('table-1');
    expect(view.status).toBe('active');
    expect(view.startedAt).toBe('2025-01-01T00:00:00.000Z');
  });
});
