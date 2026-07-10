import { Injectable, Logger } from '@nestjs/common';
import { createAnthropic, type AnthropicProvider } from '@ai-sdk/anthropic';
import type { LanguageModel } from 'ai';
import { AI_ENV, DEFAULT_AI_MODEL } from './ai.constants';

/**
 * AI infrastructure ONLY — prepares a configured provider for future features.
 * This service does NOT call generateText / streamText / any model; it just
 * builds and hands out a ready-to-use `LanguageModel`. Feature code added later
 * consumes `getModel()` with the Vercel AI SDK core functions.
 *
 * Fail-soft: a missing ANTHROPIC_API_KEY does not break boot (mirrors the
 * common/* pattern). `isConfigured()` reports readiness; `getModel()` throws a
 * clear error only if it is actually invoked without a key.
 */
@Injectable()
export class AiProviderService {
  private readonly logger = new Logger(AiProviderService.name);
  private readonly apiKey = process.env[AI_ENV.apiKey];
  private readonly defaultModel = process.env[AI_ENV.model] || DEFAULT_AI_MODEL;
  private provider?: AnthropicProvider;

  constructor() {
    if (!this.apiKey) {
      this.logger.warn(
        `${AI_ENV.apiKey} not set — AI infrastructure is idle (no features are active).`,
      );
    }
  }

  /** Whether an API key is present. Diagnostic only; does not gate boot. */
  isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  /** The default model id (env AI_MODEL or the built-in default). */
  getDefaultModelId(): string {
    return this.defaultModel;
  }

  /**
   * Returns a configured Anthropic `LanguageModel` for use with the AI SDK core
   * functions. Constructed lazily and reused. Throws only when invoked without
   * a configured key (never at boot).
   */
  getModel(modelId?: string): LanguageModel {
    if (!this.apiKey) {
      throw new Error(
        `AI is not configured: set ${AI_ENV.apiKey} to use AI features.`,
      );
    }
    if (!this.provider) {
      this.provider = createAnthropic({ apiKey: this.apiKey });
    }
    return this.provider(modelId ?? this.defaultModel);
  }
}
