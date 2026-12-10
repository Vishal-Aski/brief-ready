import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as analyzePost } from '@/app/api/analyze/route';
import { GET as healthGet } from '@/app/api/health/route';
import { SAMPLE_CLIENT_REQUEST } from '@/lib/ai/demoFallback';
import { runAiExtraction } from '@/lib/ai/provider';
import { resetRateLimitBucketsForTest } from '@/lib/validation/rateLimit';
import { normalizeAnalysisResult } from '@/lib/validation/response';
import type { RawAiExtraction } from '@/lib/ai/schema';

function makeJsonRequest(body: string, contentType = 'application/json') {
  return new Request('http://localhost:3000/api/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': contentType,
      'x-forwarded-for': '127.0.0.1',
    },
    body,
  });
}

describe('API /api/analyze & /api/health', () => {
  const originalKey = process.env.OPENAI_API_KEY;
  const originalRateMax = process.env.BRIEFREADY_RATE_LIMIT_MAX;

  beforeEach(() => {
    delete process.env.OPENAI_API_KEY;
    delete process.env.BRIEFREADY_RATE_LIMIT_MAX;
    resetRateLimitBucketsForTest();
  });

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.OPENAI_API_KEY;
    } else {
      process.env.OPENAI_API_KEY = originalKey;
    }
    if (originalRateMax === undefined) {
      delete process.env.BRIEFREADY_RATE_LIMIT_MAX;
    } else {
      process.env.BRIEFREADY_RATE_LIMIT_MAX = originalRateMax;
    }
    vi.restoreAllMocks();
  });

  it('GET /api/health reports stateless mode and unconfigured provider safely', async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    const data = (await res.json()) as {
      status: string;
      providerConfigured: boolean;
      persistence: string;
    };
    expect(data.status).toBe('ok');
    expect(data.providerConfigured).toBe(false);
    expect(data.persistence).toBe('stateless');
  });

  it('rejects empty and whitespace-only sourceText with 400', async () => {
    const res1 = await analyzePost(makeJsonRequest(JSON.stringify({ sourceText: '' })));
    expect(res1.status).toBe(400);

    const res2 = await analyzePost(
      makeJsonRequest(JSON.stringify({ sourceText: '   \n\t  ' }))
    );
    expect(res2.status).toBe(400);
  });

  it('rejects invalid JSON syntax with 400', async () => {
    const res = await analyzePost(makeJsonRequest('{not-valid-json'));
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('INVALID_JSON');
  });

  it('rejects non-JSON Content-Type with 415', async () => {
    const res = await analyzePost(
      makeJsonRequest('sourceText=hello', 'text/plain')
    );
    expect(res.status).toBe(415);
  });

  it('rejects incorrect data types with 400', async () => {
    const res1 = await analyzePost(
      makeJsonRequest(JSON.stringify({ sourceText: 42 }))
    );
    expect(res1.status).toBe(400);

    const res2 = await analyzePost(makeJsonRequest(JSON.stringify(['bad'])));
    expect(res2.status).toBe(400);
  });

  it('rejects excessively long input (>12,000 chars) with 413', async () => {
    const tooLong = 'a'.repeat(12001);
    const res = await analyzePost(
      makeJsonRequest(JSON.stringify({ sourceText: tooLong }))
    );
    expect(res.status).toBe(413);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('INPUT_TOO_LONG');
  });

  it('returns 503 MISSING_API_KEY when mode="live" is requested without OPENAI_API_KEY', async () => {
    const res = await analyzePost(
      makeJsonRequest(
        JSON.stringify({
          sourceText: 'Build a modern e-commerce website.',
          mode: 'live',
        })
      )
    );
    expect(res.status).toBe(503);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('MISSING_API_KEY');
  });

  it('returns verified Demo Sample response when analyzing SAMPLE_CLIENT_REQUEST without API key', async () => {
    const res = await analyzePost(
      makeJsonRequest(JSON.stringify({ sourceText: SAMPLE_CLIENT_REQUEST }))
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      ok: boolean;
      result: ReturnType<typeof normalizeAnalysisResult>;
    };
    expect(body.ok).toBe(true);
    expect(body.result.metadata.mode).toBe('demo_sample');
    expect(body.result.metadata.counts.confirmed).toBeGreaterThan(0);
    expect(body.result.metadata.counts.unclear).toBeGreaterThan(0);
    expect(body.result.metadata.counts.missing).toBeGreaterThan(0);
    expect(body.result.verificationWarnings).toHaveLength(0);

    // Confirm every confirmed/unclear item's span slices to exact quote
    for (const item of body.result.items) {
      if (item.status === 'missing') {
        expect(item.evidence).toBeNull();
      } else {
        expect(item.evidence).not.toBeNull();
        if (item.evidence) {
          expect(
            SAMPLE_CLIENT_REQUEST.slice(
              item.evidence.startIndex,
              item.evidence.endIndex
            )
          ).toBe(item.evidence.quote);
        }
      }
    }
  });

  it('returns clearly labelled rule_based_fallback for custom text when API key is unset', async () => {
    const custom =
      'Please build a web app with online payments and an admin panel quickly.';
    const res = await analyzePost(
      makeJsonRequest(JSON.stringify({ sourceText: custom }))
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      ok: boolean;
      result: ReturnType<typeof normalizeAnalysisResult>;
    };
    expect(body.result.metadata.mode).toBe('rule_based_fallback');
    expect(body.result.metadata.providerConfigured).toBe(false);
    expect(body.result.vagueTerms.map((v) => v.canonicalTerm)).toContain(
      'quickly'
    );
  });

  it('enforces configurable rate limiting cleanly', async () => {
    process.env.BRIEFREADY_RATE_LIMIT_MAX = '2';
    const payload = JSON.stringify({ sourceText: SAMPLE_CLIENT_REQUEST });

    const r1 = await analyzePost(makeJsonRequest(payload));
    const r2 = await analyzePost(makeJsonRequest(payload));
    const r3 = await analyzePost(makeJsonRequest(payload));

    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r3.status).toBe(429);
    expect(r3.headers.get('Retry-After')).toBeTruthy();
  });

  it('handles Stage-1 AI extraction failures (invalid schema, timeout, provider error) and Stage-2 rejection cleanly', async () => {
    process.env.OPENAI_API_KEY = 'sk-test-fake-key';

    // 1. Invalid structured output rejected
    await expect(
      runAiExtraction('Build a website.', async () => ({ unexpected: true }))
    ).rejects.toMatchObject({
      code: 'INVALID_AI_SCHEMA',
      statusCode: 502,
    });

    // 2. Timeout mapped to 504 PROVIDER_TIMEOUT
    const abortErr = new Error('The operation was aborted');
    abortErr.name = 'AbortError';
    await expect(
      runAiExtraction('Build a website.', async () => {
        throw abortErr;
      })
    ).rejects.toMatchObject({
      code: 'PROVIDER_TIMEOUT',
      statusCode: 504,
    });

    // 3. Valid schema with one hallucinated quote -> Stage-2 withholds invalid item and blocks confirmed brief link
    const rawWithHallucination: RawAiExtraction = {
      analysis_summary: 'Client wants an admin portal.',
      project_overview: {
        project_name: 'To be confirmed',
        objective: 'Build an admin portal.',
        project_summary: 'Client requested an admin portal.',
        target_audience: 'To be confirmed',
        platform: 'To be confirmed',
      },
      items: [
        {
          item_id: 'R001',
          category: 'features_and_functionality',
          statement: 'Admin portal is required.',
          status: 'confirmed',
          verbatim_quote: 'an admin portal',
          risk_note: '',
          related_question: null,
        },
        {
          item_id: 'R002',
          category: 'budget',
          statement: 'Client confirmed a $10,000 budget.',
          status: 'confirmed',
          verbatim_quote: 'budget of $10,000', // NOT in sourceText!
          risk_note: '',
          related_question: null,
        },
      ],
      missing_information: [
        {
          item_id: 'M001',
          category: 'timeline',
          requirement: 'Delivery date',
          status: 'missing',
          verbatim_quote: null,
          risk_note: 'Needed for scheduling.',
          clarification_question: 'What is the target delivery date?',
        },
      ],
      vague_terms: [],
      draft_brief: {
        confirmed_scope: [
          {
            statement: 'Admin portal interface.',
            linked_item_id: 'R001',
            scope_bucket: 'functionalities',
          },
          {
            statement: 'Fixed $10,000 budget approved.',
            linked_item_id: 'R002',
            scope_bucket: 'technical_requirements',
          },
        ],
        open_decisions: [],
        to_be_confirmed: [],
      },
      deliverables: [
        {
          name: 'Admin Portal',
          description: 'Build admin portal.',
          scope_group: 'confirmed',
          linked_item_id: 'R001',
        },
      ],
      clarification_questions: [],
    };

    const source = 'Please build an admin portal for our store.';
    const outcome = await runAiExtraction(source, async () => rawWithHallucination);
    const normalized = normalizeAnalysisResult(source, outcome.extraction, {
      mode: 'live_ai',
      modelName: outcome.model,
      providerConfigured: true,
    });

    expect(normalized.items.map((i) => i.itemId)).toEqual(['R001', 'M001']);
    expect(normalized.verificationWarnings.length).toBeGreaterThanOrEqual(2);
    expect(
      normalized.draftBrief.confirmedScope.technicalRequirements
    ).toHaveLength(0);
    expect(normalized.draftBrief.confirmedScope.functionalities).toHaveLength(
      1
    );
  });
});
