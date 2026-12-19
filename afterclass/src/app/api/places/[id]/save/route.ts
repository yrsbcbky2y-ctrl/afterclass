import { NextResponse } from 'next/server';
import { toggleSavedPlace } from '@/lib/db';

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const result = await toggleSavedPlace(id);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update saved place' },
      { status: 400 }
    );
  }
}
