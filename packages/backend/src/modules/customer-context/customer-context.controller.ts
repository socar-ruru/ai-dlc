import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CustomerContextService } from './customer-context.service';
import {
  BindSessionDto,
  GetGuideQueryDto,
  UpsertCustomerContextDto,
} from './dto/customer-context.dto';

@Controller()
export class CustomerContextController {
  constructor(private readonly service: CustomerContextService) {}

  // ---- 고객 ----

  /**
   * US-C2: 온보딩 컨텍스트 생성.
   * POST /context
   */
  @Post('context')
  create(@Body() dto: UpsertCustomerContextDto) {
    return this.service.create(dto);
  }

  /**
   * US-C2: 온보딩 설정 변경 (주문 중 재선택).
   * PUT /context/:id
   */
  @Put('context/:id')
  update(@Param('id') id: string, @Body() dto: UpsertCustomerContextDto) {
    return this.service.update(id, dto);
  }

  /**
   * US-C2: 컨텍스트 조회 (고객 자신의 선택 확인).
   * GET /context/:id
   */
  @Get('context/:id')
  getById(@Param('id') id: string) {
    return this.service.getById(id);
  }

  /**
   * U3 연계: 세션 ID 바인딩 (주문 생성 시 호출).
   * PUT /context/:id/session
   */
  @Put('context/:id/session')
  bindSession(@Param('id') id: string, @Body() dto: BindSessionDto) {
    return this.service.bindSession(id, dto);
  }

  // ---- 운영자 ----

  /**
   * US-S3: 응대 가이드 조회 (민감정보 비노출).
   * GET /operator/response-guide?contextId=&sessionId=
   */
  @Get('operator/response-guide')
  getResponseGuide(@Query() query: GetGuideQueryDto) {
    if (query.contextId) {
      return this.service.getResponseGuide(query.contextId);
    }
    if (query.sessionId) {
      return this.service.getResponseGuideBySession(query.sessionId);
    }
    return null;
  }

  /**
   * US-S3: 세션 기반 컨텍스트 조회 (운영자 콘솔 대시보드 언어 배지 등).
   * GET /operator/context?sessionId=
   */
  @Get('operator/context')
  getBySession(@Query('sessionId') sessionId: string) {
    return this.service.getBySessionId(sessionId);
  }
}
