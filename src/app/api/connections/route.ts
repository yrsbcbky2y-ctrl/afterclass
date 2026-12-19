import { NextResponse } from 'next/server';
import { handleConnectionAction } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      peerId?: string;
      action?: 'request' | 'accept' | 'decline' | 'cancel';
    };
    if (!body.peerId || !body.action) {
      return NextResponse.json(
        { error: 'peerId and action are required' },
        { status: 400 }
      );
    }
    const result = await handleConnectionAction({
      peerId: body.peerId,
      action: body.action,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update connection' },
      { status: 400 }
    );
  }
}
