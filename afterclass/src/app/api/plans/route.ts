import { NextResponse } from 'next/server';
import { createPlan, getBootstrapState } from '@/lib/db';
import type { PlanCategory } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const state = await getBootstrapState();
    return NextResponse.json({ plans: state.plans });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load plans' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      title?: string;
      category?: PlanCategory;
      venueId?: string;
      venueName?: string;
      venueArea?: string;
      dateLabel?: string;
      timeWindow?: string;
      maxGroupSize?: number;
      description?: string;
      tags?: string[];
    };

    const result = await createPlan({
      title: body.title ?? '',
      category: body.category ?? 'Coffee after lectures',
      venueId: body.venueId,
      venueName: body.venueName ?? '',
      venueArea: body.venueArea ?? 'Churchgate',
      dateLabel: body.dateLabel ?? 'Today',
      timeWindow: body.timeWindow ?? '3:00 PM – 4:30 PM',
      maxGroupSize: body.maxGroupSize ?? 6,
      description: body.description ?? '',
      tags: body.tags ?? [],
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create plan' },
      { status: 400 }
    );
  }
}
