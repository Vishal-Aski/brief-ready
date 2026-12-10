import { NextResponse } from 'next/server';
import { getProviderConfig } from '@/lib/ai/provider';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const config = getProviderConfig();

  return NextResponse.json(
    {
      status: 'ok',
      service: 'BriefReady API',
      providerConfigured: config.configured,
      model: config.configured ? config.model : null,
      persistence: 'stateless',
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
