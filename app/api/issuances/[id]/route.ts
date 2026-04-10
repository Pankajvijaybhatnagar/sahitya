import { NextRequest, NextResponse } from 'next/server';
import { initDB, getIssuanceById, updateIssuance, deleteIssuance, getItemById, updateItem } from '@/lib/db';
import { getAuthUser } from '@/lib/middleware';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await initDB();
  const { id } = await params;
  const iss = await getIssuanceById(id);
  if (!iss) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(iss);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await initDB();
  const { id } = await params;
  const b = await req.json();
  const old = await getIssuanceById(id);
  if (!old) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (b.status === 'returned' && old.status !== 'returned') {
    b.returnedDate = new Date().toISOString();
    const item = await getItemById(old.itemId);
    if (item) {
      await updateItem(old.itemId, {
        stock: Number(item.stock) + Number(old.quantity),
        issuedQty: Math.max(0, Number(item.issuedQty) - Number(old.quantity)),
      });
    }
  }
  await updateIssuance(id, b);
  return NextResponse.json(await getIssuanceById(id));
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await initDB();
  const { id } = await params;
  const iss = await getIssuanceById(id);
  if (!iss) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  if (iss.status === 'issued') {
    const item = await getItemById(iss.itemId);
    if (item) await updateItem(iss.itemId, { stock: Number(item.stock) + Number(iss.quantity), issuedQty: Math.max(0, Number(item.issuedQty) - Number(iss.quantity)) });
  }
  await deleteIssuance(id);
  return NextResponse.json({ success: true });
}
