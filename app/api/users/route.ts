import { NextRequest, NextResponse } from 'next/server';
import { initDB, getUsers, createUser, generateId } from '@/lib/db';
import { getAuthUser } from '@/lib/middleware';
import { hashPassword } from '@/lib/auth';

export async function GET(req: NextRequest) {
  if (!getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await initDB();
  const users = await getUsers();
  return NextResponse.json(users.map(u => ({ ...u, password: undefined })));
}

export async function POST(req: NextRequest) {
  const me = getAuthUser(req);
  if (!me || me.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  await initDB();
  const b = await req.json();
  if (!b.name || !b.email || !b.password) return NextResponse.json({ error: 'Name, email and password required' }, { status: 400 });
  const hash = await hashPassword(b.password);
  const user = { id: generateId(), name: b.name, email: b.email, password: hash, role: b.role || 'admin' };
  await createUser(user);
  return NextResponse.json({ ...user, password: undefined }, { status: 201 });
}
