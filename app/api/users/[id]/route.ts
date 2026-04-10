import { NextRequest, NextResponse } from 'next/server';
import { initDB, updateUser, deleteUser, getUserById } from '@/lib/db';
import { getAuthUser } from '@/lib/middleware';
import { hashPassword } from '@/lib/auth';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const me = getAuthUser(req);
  if (!me || me.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  await initDB();
  const { id } = await params;
  const b = await req.json();
  if (b.password) b.password = await hashPassword(b.password);
  else delete b.password;
  await updateUser(id, b);
  const u = await getUserById(id);
  return NextResponse.json({ ...u, password: undefined });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const me = getAuthUser(req);
  if (!me || me.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  await initDB();
  const { id } = await params;
  const u = await getUserById(id);
  if (!u) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (u.email === 'admin@geetasahitya.com') return NextResponse.json({ error: 'Cannot delete primary admin' }, { status: 400 });
  await deleteUser(id);
  return NextResponse.json({ success: true });
}
