import { NextResponse } from 'next/server';
import { sendDirectMessage } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      peerId?: string;
      body?: string;
    };
    if (!body.peerId || !body.body) {
      return NextResponse.json(
        { error: 'peerId and message body are required' },
        { status: 400 }
      );
    }
    const result = await sendDirectMessage({
      peerId: body.peerId,
      body: body.body,
    });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to send message';
    const status = message.includes('mutual connection') ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
