import { describe, expect, it } from 'vitest';
import { zodTextFormat } from 'openai/helpers/zod';
import { AiExtractionResponseSchema } from '@/lib/ai/schema';

describe('OpenAI Structured Outputs Zod Schema Compatibility', () => {
  it('generates a strict JSON schema via zodTextFormat without errors', () => {
    const format = zodTextFormat(AiExtractionResponseSchema, 'briefready_audit');
    expect(format.type).toBe('json_schema');
    expect(format.name).toBe('briefready_audit');
    expect(format.strict).toBe(true);
    expect(format.schema).toBeDefined();
    expect(format.schema.additionalProperties).toBe(false);
    expect(Array.isArray(format.schema.required)).toBe(true);
  });
});
