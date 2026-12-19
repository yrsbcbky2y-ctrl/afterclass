import { NextResponse } from 'next/server';
import { getBootstrapState } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await getBootstrapState();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load data' },
      { status: 500 }
    );
  }
}
