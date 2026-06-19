import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerContextView, ResponseGuide } from '@cto/shared';
import { CustomerContext } from './entities/customer-context.entity';
import { ResponseGuideMapper } from './response-guide.mapper';
import { BindSessionDto, UpsertCustomerContextDto } from './dto/customer-context.dto';

@Injectable()
export class CustomerContextService {
  constructor(
    @InjectRepository(CustomerContext)
    private readonly contexts: Repository<CustomerContext>,
  ) {}

  /**
   * 온보딩 컨텍스트 생성. US-C2.
   * 세션 ID 없이도 생성 가능(온보딩은 첫 주문 전 수행).
   */
  async create(dto: UpsertCustomerContextDto): Promise<CustomerContextView> {
    const entity = this.contexts.create({
      sessionId: dto.sessionId ?? null,
      lang: dto.lang,
      accessibilityOptions: dto.accessibilityOptions,
      situationOptions: dto.situationOptions,
    });
    const saved = await this.contexts.save(entity);
    return this.toView(saved);
  }

  /**
   * 컨텍스트 갱신 (주문 중 설정 변경). US-C2("주문 도중 변경").
   */
  async update(contextId: string, dto: UpsertCustomerContextDto): Promise<CustomerContextView> {
    const entity = await this.requireContext(contextId);
    entity.lang = dto.lang;
    entity.accessibilityOptions = dto.accessibilityOptions;
    entity.situationOptions = dto.situationOptions;
    if (dto.sessionId !== undefined) {
      entity.sessionId = dto.sessionId ?? null;
    }
    const saved = await this.contexts.save(entity);
    return this.toView(saved);
  }

  /**
   * 세션 ID 바인딩 (U3 주문 생성 시 호출).
   * 컨텍스트와 세션의 소프트 결합.
   */
  async bindSession(contextId: string, dto: BindSessionDto): Promise<CustomerContextView> {
    const entity = await this.requireContext(contextId);
    entity.sessionId = dto.sessionId;
    const saved = await this.contexts.save(entity);
    return this.toView(saved);
  }

  /**
   * 컨텍스트 조회 (contextId 기준). US-C2.
   */
  async getById(contextId: string): Promise<CustomerContextView> {
    const entity = await this.requireContext(contextId);
    return this.toView(entity);
  }

  /**
   * 세션 ID로 컨텍스트 조회 (운영자 콘솔 ResponseGuide 표시용). US-S3.
   */
  async getBySessionId(sessionId: string): Promise<CustomerContextView | null> {
    const entity = await this.contexts.findOne({ where: { sessionId } });
    return entity ? this.toView(entity) : null;
  }

  /**
   * 응대 가이드 생성 — contextId 기준. US-S3.
   * ResponseGuideMapper 로 위임(순수 함수, PBT-03 대상).
   */
  async getResponseGuide(contextId: string): Promise<ResponseGuide> {
    const entity = await this.requireContext(contextId);
    return ResponseGuideMapper.map(entity);
  }

  /**
   * 응대 가이드 생성 — sessionId 기준. US-S3 운영자 콘솔 편의 메서드.
   */
  async getResponseGuideBySession(sessionId: string): Promise<ResponseGuide | null> {
    const entity = await this.contexts.findOne({ where: { sessionId } });
    if (!entity) return null;
    return ResponseGuideMapper.map(entity);
  }

  private async requireContext(contextId: string): Promise<CustomerContext> {
    const entity = await this.contexts.findOne({ where: { id: contextId } });
    if (!entity) {
      throw new NotFoundException(`customer context ${contextId} not found`);
    }
    return entity;
  }

  private toView(entity: CustomerContext): CustomerContextView {
    return {
      id: entity.id,
      sessionId: entity.sessionId,
      lang: entity.lang,
      accessibilityOptions: entity.accessibilityOptions,
      situationOptions: entity.situationOptions,
      createdAt: entity.createdAt.toISOString(),
      updatedAt: entity.updatedAt.toISOString(),
    };
  }
}
