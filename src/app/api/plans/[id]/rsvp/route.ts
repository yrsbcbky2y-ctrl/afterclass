import { NextResponse } from 'next/server';
import { togglePlanRsvp } from '@/lib/db';

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const result = await togglePlanRsvp(id);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update RSVP' },
      { status: 400 }
    );
  }
}
