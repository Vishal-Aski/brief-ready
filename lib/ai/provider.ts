import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import {
  buildExtractionUserPrompt,
  EXTRACTION_SYSTEM_PROMPT,
} from '@/lib/ai/prompts';
import {
  AiExtractionResponseSchema,
  type RawAiExtraction,
} from '@/lib/ai/schema';

export const DEFAULT_OPENAI_MODEL = 'gpt-4o-mini';
export const DEFAULT_OPENAI_TIMEOUT_MS = 30_000;

export class AiProviderError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(code: string, message: string, statusCode: number) {
    super(message);
    this.name = 'AiProviderError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export interface ProviderConfig {
  configured: boolean;
  apiKey: string | null;
  model: string;
  timeoutMs: number;
}

export function getProviderConfig(): ProviderConfig {
  const apiKey = process.env.OPENAI_API_KEY?.trim() || null;
  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
  const rawTimeout = Number.parseInt(process.env.OPENAI_TIMEOUT_MS ?? '', 10);
  const timeoutMs =
    Number.isFinite(rawTimeout) && rawTimeout >= 1000 && rawTimeout <= 120_000
      ? rawTimeout
      : DEFAULT_OPENAI_TIMEOUT_MS;

  return {
    configured: Boolean(apiKey),
    apiKey,
    model,
    timeoutMs,
  };
}

export function isOpenAiConfigured(): boolean {
  return getProviderConfig().configured;
}

export interface AiExtractionOutcome {
  extraction: RawAiExtraction;
  model: string;
}

export type OpenAiParseRunner = (params: {
  apiKey: string;
  model: string;
  timeoutMs: number;
  sourceText: string;
}) => Promise<unknown>;

async function defaultOpenAiParseRunner({
  apiKey,
  model,
  timeoutMs,
  sourceText,
}: {
  apiKey: string;
  model: string;
  timeoutMs: number;
  sourceText: string;
}): Promise<unknown> {
  const client = new OpenAI({
    apiKey,
    timeout: timeoutMs,
    maxRetries: 1,
  });

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await client.responses.parse(
      {
        model,
        temperature: 0,
        instructions: EXTRACTION_SYSTEM_PROMPT,
        input: buildExtractionUserPrompt(sourceText),
        text: {
          format: zodTextFormat(AiExtractionResponseSchema, 'briefready_audit'),
        },
      },
      {
        signal: controller.signal,
      }
    );

    if (!response.output_parsed) {
      throw new AiProviderError(
        'EMPTY_AI_RESPONSE',
        'AI provider returned no structured audit payload.',
        502
      );
    }

    return response.output_parsed;
  } finally {
    clearTimeout(timeoutHandle);
  }
}

function mapProviderException(err: unknown): AiProviderError {
  if (err instanceof AiProviderError) {
    return err;
  }

  if (err instanceof Error && err.name === 'AbortError') {
    return new AiProviderError(
      'PROVIDER_TIMEOUT',
      'The AI extraction request timed out. Please retry.',
      504
    );
  }

  if (err instanceof OpenAI.APIConnectionTimeoutError) {
    return new AiProviderError(
      'PROVIDER_TIMEOUT',
      'The AI provider connection timed out. Please retry.',
      504
    );
  }

  if (err instanceof OpenAI.AuthenticationError) {
    return new AiProviderError(
      'INVALID_PROVIDER_CREDENTIALS',
      'Server AI provider authentication failed. Check OPENAI_API_KEY configuration.',
      502
    );
  }

  if (err instanceof OpenAI.RateLimitError) {
    return new AiProviderError(
      'PROVIDER_RATE_LIMITED',
      'The AI provider rate limit was reached. Please wait briefly and retry.',
      429
    );
  }

  if (err instanceof OpenAI.APIError) {
    if (err.status === 400 || err.status === 422) {
      return new AiProviderError(
        'PROVIDER_BAD_REQUEST',
        'Configured AI model rejected the structured extraction request. Verify OPENAI_MODEL supports structured outputs.',
        502
      );
    }
    return new AiProviderError(
      'PROVIDER_ERROR',
      'The AI provider returned an unexpected error. Please retry.',
      502
    );
  }

  return new AiProviderError(
    'PROVIDER_FAILURE',
    'Unable to complete AI extraction due to an unexpected provider error.',
    502
  );
}

/**
 * Executes Stage-1 AI Extraction and strictly validates the returned object
 * against `AiExtractionResponseSchema` before passing it to Stage-2 verification.
 */
export async function runAiExtraction(
  sourceText: string,
  runner: OpenAiParseRunner = defaultOpenAiParseRunner
): Promise<AiExtractionOutcome> {
  const config = getProviderConfig();

  if (!config.configured || !config.apiKey) {
    throw new AiProviderError(
      'MISSING_API_KEY',
      'OPENAI_API_KEY is not configured on the server. Add OPENAI_API_KEY to .env.local or use Demo / Rule-Based mode.',
      503
    );
  }

  let rawCandidate: unknown;
  try {
    rawCandidate = await runner({
      apiKey: config.apiKey,
      model: config.model,
      timeoutMs: config.timeoutMs,
      sourceText,
    });
  } catch (error) {
    throw mapProviderException(error);
  }

  const parsed = AiExtractionResponseSchema.safeParse(rawCandidate);
  if (!parsed.success) {
    throw new AiProviderError(
      'INVALID_AI_SCHEMA',
      'AI provider output failed strict JSON schema validation and was rejected.',
      502
    );
  }

  return {
    extraction: parsed.data,
    model: config.model,
  };
}
