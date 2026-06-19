import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import type { ActiveSessionView, QrVerifyResult, TableRegisteredView } from '@cto/shared';
import { Table } from './entities/table.entity';
import { TableSession } from './entities/table-session.entity';
import { OrderHistory } from './entities/order-history.entity';
import { TokenService } from './token.service';
import { RegisterTableDto } from './dto/table-session.dto';

/**
 * TableSessionService — U4a 핵심 서비스.
 * 책임: 테이블 등록/QR, 세션 라이프사이클(ensure/get/complete).
 * U4b(이동/병합/이력)는 별도 단위에서 구현.
 */
@Injectable()
export class TableSessionService {
  constructor(
    @InjectRepository(Table) private readonly tables: Repository<Table>,
    @InjectRepository(TableSession) private readonly sessions: Repository<TableSession>,
    @InjectRepository(OrderHistory) private readonly histories: Repository<OrderHistory>,
    private readonly tokenService: TokenService,
    private readonly dataSource: DataSource,
  ) {}

  // ──────────────────────────────────────────────
  // 테이블 등록 / QR
  // ──────────────────────────────────────────────

  /**
   * 테이블 등록 + QR 토큰 생성.
   * BR-T1: storeId+tableNo는 매장 내 고유.
   * US-M4
   */
  async registerTable(
    storeId: string,
    dto: RegisterTableDto,
  ): Promise<TableRegisteredView> {
    const existing = await this.tables.findOne({
      where: { storeId, tableNo: dto.tableNo },
    });
    if (existing) {
      throw new ConflictException(
        `테이블 ${dto.tableNo}은(는) 이미 등록되어 있습니다 (storeId=${storeId})`,
      );
    }
    const table = this.tables.create({ storeId, tableNo: dto.tableNo, isActive: true });
    const saved = await this.tables.save(table);
    return this.buildRegisteredView(saved);
  }

  /**
   * 기존 테이블 QR 재발급.
   * 운영자가 QR을 재인쇄해야 하는 경우.
   */
  async getTableWithQr(tableId: string): Promise<TableRegisteredView> {
    const table = await this.requireTable(tableId);
    return this.buildRegisteredView(table);
  }

  /**
   * 매장 테이블 목록 조회.
   * 운영자 TablesAdmin UI에서 사용.
   */
  async listTables(storeId: string): Promise<Table[]> {
    return this.tables.find({ where: { storeId, isActive: true } });
  }

  /**
   * QR 토큰 검증. 스캔 시 호출.
   * US-C1: 유효한 토큰이면 storeId+tableNo 반환.
   */
  verifyQrToken(token: string): QrVerifyResult {
    return this.tokenService.verify(token);
  }

  // ──────────────────────────────────────────────
  // 세션 라이프사이클
  // ──────────────────────────────────────────────

  /**
   * 활성 세션 조회 또는 신규 생성.
   * U3(Ordering)의 주문 생성 시 호출 — 첫 주문 시 세션 자동 시작.
   * BR-T2: 테이블 당 active 세션은 최대 1개.
   */
  async ensureActiveSession(tableId: string): Promise<TableSession> {
    const existing = await this.sessions.findOne({
      where: { tableId, status: 'active' },
    });
    if (existing) return existing;

    const table = await this.requireTable(tableId);
    const session = this.sessions.create({
      tableId,
      storeId: table.storeId,
      status: 'active',
      completedAt: null,
    });
    return this.sessions.save(session);
  }

  /**
   * 현재 활성 세션 조회 (없으면 null).
   * 주문 내역 화면(US-C7), 운영자 대시보드(US-S1)에서 사용.
   */
  async getActiveSession(tableId: string): Promise<TableSession | null> {
    return this.sessions.findOne({ where: { tableId, status: 'active' } });
  }

  /**
   * 세션 완료 처리 (이력 이동 + 리셋).
   * 운영자 체크리스트 마지막 단계(US-S4/S8)에서 호출.
   * 트랜잭션: 세션 상태 변경 + 주문 스냅샷 → OrderHistory 이동.
   * 실제 Order 행은 U5(OperatorConsole)에서 조회 후 전달받아 스냅샷화.
   * U4a에서는 세션 status 변경만 수행 (Order 이동 상세는 U4b+U5 연동).
   */
  async completeSession(
    sessionId: string,
    orderSnapshots: Array<{
      originalOrderId: string;
      orderNo: string;
      totalAmount: number;
      itemsSnapshot: string;
      orderedAt: Date;
    }>,
  ): Promise<void> {
    const session = await this.sessions.findOne({ where: { id: sessionId } });
    if (!session) {
      throw new NotFoundException(`세션 ${sessionId}을(를) 찾을 수 없습니다`);
    }
    if (session.status !== 'active') {
      throw new BadRequestException(`세션 ${sessionId}은(는) 이미 완료 상태입니다`);
    }

    const completedAt = new Date();
    await this.dataSource.transaction(async (em) => {
      // 1. 세션 상태 변경
      await em.update(TableSession, { id: sessionId }, {
        status: 'completed',
        completedAt,
      });

      // 2. 주문 스냅샷 → OrderHistory 이동
      if (orderSnapshots.length > 0) {
        const historyEntities = orderSnapshots.map((snap) =>
          em.create(OrderHistory, {
            originalOrderId: snap.originalOrderId,
            tableId: session.tableId,
            storeId: session.storeId,
            sessionId,
            orderNo: snap.orderNo,
            totalAmount: snap.totalAmount,
            itemsSnapshot: snap.itemsSnapshot,
            orderedAt: snap.orderedAt,
            completedAt,
          }),
        );
        await em.save(OrderHistory, historyEntities);
      }
    });
  }

  /**
   * 활성 세션 뷰 반환 (U3/U5 소비용).
   */
  toActiveSessionView(session: TableSession): ActiveSessionView {
    return {
      sessionId: session.id,
      tableId: session.tableId,
      storeId: session.storeId,
      startedAt: session.startedAt.toISOString(),
      status: session.status,
    };
  }

  // ──────────────────────────────────────────────
  // private helpers
  // ──────────────────────────────────────────────

  private async requireTable(tableId: string): Promise<Table> {
    const table = await this.tables.findOne({ where: { id: tableId, isActive: true } });
    if (!table) throw new NotFoundException(`테이블 ${tableId}을(를) 찾을 수 없습니다`);
    return table;
  }

  private buildRegisteredView(table: Table): TableRegisteredView {
    const qrToken = this.tokenService.encode(table.storeId, table.tableNo);
    const qrDataUrl = buildQrDataUrl(qrToken);
    return {
      id: table.id,
      storeId: table.storeId,
      tableNo: table.tableNo,
      qrToken,
      qrDataUrl,
    };
  }
}

/**
 * QR 데이터 URL 조립.
 * PoC: 실제 QR 이미지 생성 라이브러리 없이 URL-safe 토큰을 그대로 반환.
 * 프론트(QRViewer)에서 외부 QR 라이브러리(qrcode 등)에 넘겨 렌더링.
 */
function buildQrDataUrl(token: string): string {
  return `/qr?token=${encodeURIComponent(token)}`;
}
