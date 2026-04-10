import { NextRequest, NextResponse } from 'next/server';
import { initDB, getItemById, updateItem, deleteItem } from '@/lib/db';
import { getAuthUser } from '@/lib/middleware';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await initDB();
  const { id } = await params;
  const item = await getItemById(id);
  if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(item);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await initDB();
  const { id } = await params;
  const b = await req.json();
  await updateItem(id, b);
  const updated = await getItemById(id);
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await initDB();
  const { id } = await params;
  await deleteItem(id);
  return NextResponse.json({ success: true });
}
