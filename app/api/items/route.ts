import { NextRequest, NextResponse } from 'next/server';
import { initDB, getItems, createItem, generateId } from '@/lib/db';
import { getAuthUser } from '@/lib/middleware';

export async function GET(req: NextRequest) {
  if (!getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await initDB();
  const items = await getItems();
  return NextResponse.json(items.map(i => ({ ...i, purchasePrice: Number(i.purchasePrice), sellingPrice: Number(i.sellingPrice), stock: Number(i.stock), issuedQty: Number(i.issuedQty) })));
}

export async function POST(req: NextRequest) {
  if (!getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await initDB();
  const b = await req.json();
  if (!b.name || !b.category) return NextResponse.json({ error: 'Name and category required' }, { status: 400 });
  const item = { id: generateId(), name: b.name, category: b.category, description: b.description||'', purchasePrice: Number(b.purchasePrice)||0, sellingPrice: Number(b.sellingPrice)||0, stock: Number(b.stock)||0, issuedQty: 0, language: b.language||'', author: b.author||'', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  await createItem(item);
  return NextResponse.json(item, { status: 201 });
}
