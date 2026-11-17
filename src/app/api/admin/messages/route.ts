import { requireAdmin } from '@/lib/auth';
import { NextRequest, NextResponse } from 'next/server';
import { getMessages, saveMessages } from '@/lib/blob-data';

export async function GET() {
  if (!(await requireAdmin())) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const messages = await getMessages();
  return NextResponse.json({ messages });
}

/** Mark a message read or unread. Body: { id: string, read: boolean } */
export async function PATCH(request: NextRequest) {
  if (!(await requireAdmin())) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { id, read } = await request.json();
    if (typeof id !== 'string' || typeof read !== 'boolean') {
      return NextResponse.json({ error: 'Expected { id: string, read: boolean }' }, { status: 400 });
    }
    const all = await getMessages();
    const index = all.findIndex((m) => m.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 });
    }
    all[index] = { ...all[index], read };
    await saveMessages(all);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update message' }, { status: 500 });
  }
}

/** Delete one message. Query: ?id=<message id> */
export async function DELETE(request: NextRequest) {
  if (!(await requireAdmin())) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const id = request.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }
    const all = await getMessages();
    const next = all.filter((m) => m.id !== id);
    if (next.length === all.length) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 });
    }
    await saveMessages(next);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 });
  }
}
