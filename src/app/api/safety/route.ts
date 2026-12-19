import { NextResponse } from 'next/server';
import { handleSafetyAction } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action?: 'block' | 'unblock' | 'report';
      targetType?: 'person' | 'plan' | 'place';
      targetId?: string;
      targetLabel?: string;
      reason?: string;
      details?: string;
    };
    if (!body.action || !body.targetId) {
      return NextResponse.json(
        { error: 'action and targetId are required' },
        { status: 400 }
      );
    }
    const result = await handleSafetyAction({
      action: body.action,
      targetType: body.targetType,
      targetId: body.targetId,
      targetLabel: body.targetLabel,
      reason: body.reason,
      details: body.details,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Safety action failed' },
      { status: 400 }
    );
  }
}
