/**
 * AI infrastructure defaults. Model is overridable via the AI_MODEL env var so
 * no code change is needed to switch models. No feature logic here.
 */
export const DEFAULT_AI_MODEL = 'claude-sonnet-5';

export const AI_ENV = {
  apiKey: 'ANTHROPIC_API_KEY',
  model: 'AI_MODEL',
} as const;
