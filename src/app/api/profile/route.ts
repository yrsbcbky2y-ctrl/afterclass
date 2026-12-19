import { NextResponse } from 'next/server';
import { updateCurrentUserProfile } from '@/lib/db';

export async function PATCH(req: Request) {
  try {
    const patch = await req.json();
    const result = await updateCurrentUserProfile(patch);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update profile' },
      { status: 400 }
    );
  }
}
