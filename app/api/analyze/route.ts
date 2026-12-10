import { NextResponse } from 'next/server';
import {
  buildRuleBasedFallbackExtraction,
  DEMO_SAMPLE_EXTRACTION,
  SAMPLE_CLIENT_REQUEST,
} from '@/lib/ai/demoFallback';
import {
  AiProviderError,
  getProviderConfig,
  runAiExtraction,
} from '@/lib/ai/provider';
import {
  checkRateLimit,
  extractClientKey,
} from '@/lib/validation/rateLimit';
import { validateAnalyzeRequest } from '@/lib/validation/request';
import { normalizeAnalysisResult } from '@/lib/validation/response';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function errorResponse(
  status: number,
  code: string,
  message: string,
  headers?: HeadersInit
) {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
      },
    },
    { status, headers }
  );
}

export async function POST(request: Request) {
  const clientKey = extractClientKey(request);
  const rate = checkRateLimit(clientKey);
  if (!rate.allowed) {
    return errorResponse(
      429,
      'RATE_LIMITED',
      'Too many analysis requests. Please wait a moment and try again.',
      {
        'Retry-After': String(rate.retryAfterSeconds),
        'X-RateLimit-Limit': String(rate.limit),
        'X-RateLimit-Remaining': '0',
      }
    );
  }

  const validation = await validateAnalyzeRequest(request);
  if (!validation.ok) {
    return errorResponse(
      validation.status,
      validation.code,
      validation.message
    );
  }

  const { sourceText, mode = 'auto' } = validation.data;
  const providerConfig = getProviderConfig();

  // Explicit demo sample mode (or auto mode when API key is unset and text matches sample)
  const matchesSample =
    sourceText.trim() === SAMPLE_CLIENT_REQUEST.trim();

  if (mode === 'demo_sample' || (mode === 'auto' && !providerConfig.configured && matchesSample)) {
    const normalized = normalizeAnalysisResult(sourceText, DEMO_SAMPLE_EXTRACTION, {
      mode: 'demo_sample',
      modelName: providerConfig.configured ? providerConfig.model : null,
      providerConfigured: providerConfig.configured,
      notice: providerConfig.configured
        ? 'Showing the deterministic illustrative Demo Sample output. Submit custom text or run Live AI mode to invoke OpenAI.'
        : 'Demo Mode active: OPENAI_API_KEY is not configured on the server. Showing the verified illustrative sample audit. Configure OPENAI_API_KEY in .env.local for live AI extraction.',
    });

    return NextResponse.json(
      { ok: true, result: normalized },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }

  // Explicit fallback mode or auto mode when API key is not configured
  if (mode === 'fallback' || (mode === 'auto' && !providerConfig.configured)) {
    const fallbackExtraction = buildRuleBasedFallbackExtraction(sourceText);
    const normalized = normalizeAnalysisResult(sourceText, fallbackExtraction, {
      mode: 'rule_based_fallback',
      modelName: null,
      providerConfigured: providerConfig.configured,
      notice:
        'Rule-Based Fallback active because OPENAI_API_KEY is not configured on the server. Only deterministic keyword matches and vocabulary vague-term checks ran. Add OPENAI_API_KEY in .env.local to enable full OpenAI structured extraction.',
    });

    return NextResponse.json(
      { ok: true, result: normalized },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }

  // Live AI mode (mode === 'live' OR auto with configured API key)
  try {
    const { extraction, model } = await runAiExtraction(sourceText);
    const normalized = normalizeAnalysisResult(sourceText, extraction, {
      mode: 'live_ai',
      modelName: model,
      providerConfigured: true,
    });

    return NextResponse.json(
      { ok: true, result: normalized },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch (error) {
    if (error instanceof AiProviderError) {
      return errorResponse(error.statusCode, error.code, error.message);
    }

    return errorResponse(
      500,
      'INTERNAL_SERVER_ERROR',
      'An unexpected server error occurred while processing the brief.'
    );
  }
}
