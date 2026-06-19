import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { TableSessionService } from './table-session.service';
import { CompleteSessionDto, RegisterTableDto, VerifyQrTokenDto } from './dto/table-session.dto';

/**
 * TableSessionController — U4a REST 엔드포인트.
 *
 * 고객:
 *  POST /qr/verify            — QR 토큰 검증 (US-C1)
 *  GET  /sessions/active      — 활성 세션 조회 (tableId 쿼리)
 *
 * 관리자:
 *  POST /admin/tables         — 테이블 등록 + QR 생성 (US-M4)
 *  GET  /admin/tables         — 테이블 목록 (storeId 쿼리)
 *  GET  /admin/tables/:id/qr  — QR 재발급
 *
 * 운영자/U5 연동:
 *  POST /sessions/:id/complete — 세션 완료 (US-S4/S8 연동)
 */
@Controller()
export class TableSessionController {
  constructor(private readonly tableSession: TableSessionService) {}

  // ── 고객 ──

  /** US-C1: QR 스캔 시 토큰 유효성 검증. */
  @Post('qr/verify')
  verifyQrToken(@Body() dto: VerifyQrTokenDto) {
    return this.tableSession.verifyQrToken(dto.token);
  }

  /** US-C1/US-C7: 테이블의 현재 활성 세션 조회. */
  @Get('sessions/active')
  async getActiveSession(@Query('tableId') tableId: string) {
    if (!tableId) throw new BadRequestException('tableId가 필요합니다');
    const session = await this.tableSession.getActiveSession(tableId);
    if (!session) return null;
    return this.tableSession.toActiveSessionView(session);
  }

  // ── 관리자 ──

  /** US-M4: 테이블 등록 + QR 자동 생성. */
  @Post('admin/tables')
  registerTable(
    @Query('storeId') storeId: string,
    @Body() dto: RegisterTableDto,
  ) {
    if (!storeId) throw new BadRequestException('storeId가 필요합니다');
    return this.tableSession.registerTable(storeId, dto);
  }

  /** 테이블 목록 조회 (운영자 콘솔 TablesAdmin). */
  @Get('admin/tables')
  listTables(@Query('storeId') storeId: string) {
    if (!storeId) throw new BadRequestException('storeId가 필요합니다');
    return this.tableSession.listTables(storeId);
  }

  /** QR 재발급 (운영자 TablesAdmin QRViewer). */
  @Get('admin/tables/:id/qr')
  getTableWithQr(@Param('id') id: string) {
    return this.tableSession.getTableWithQr(id);
  }

  // ── 운영자/U5 연동 ──

  /**
   * US-S4/S8: 세션 완료.
   * U5(OperatorConsole)의 체크리스트 마지막 단계에서 호출.
   * 주문 스냅샷 수집은 U5에서 담당하며 이 엔드포인트로 전달.
   * PoC에서는 빈 스냅샷으로 세션 상태만 변경.
   */
  @Post('sessions/:id/complete')
  async completeSession(@Param('id') id: string) {
    await this.tableSession.completeSession(id, []);
    return { success: true };
  }

  // ── U3(Ordering) 내부 호출용 ──

  /**
   * 첫 주문 시 세션 자동 생성 (U3 OrderService에서 호출).
   * 공개 HTTP 엔드포인트가 아니라 모듈 간 직접 서비스 호출이지만,
   * PoC에서 편의상 REST 엔드포인트도 노출.
   */
  @Post('sessions/ensure')
  async ensureActiveSession(@Query('tableId') tableId: string) {
    if (!tableId) throw new BadRequestException('tableId가 필요합니다');
    const session = await this.tableSession.ensureActiveSession(tableId);
    return this.tableSession.toActiveSessionView(session);
  }
}
