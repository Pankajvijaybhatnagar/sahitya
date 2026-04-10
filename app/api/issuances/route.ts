import { NextRequest, NextResponse } from 'next/server';
import { initDB, getIssuances, createIssuance, getItemById, updateItem, generateId, generateReceiptNo } from '@/lib/db';
import { getAuthUser } from '@/lib/middleware';

export async function GET(req: NextRequest) {
  if (!getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await initDB();
  return NextResponse.json(await getIssuances());
}

export async function POST(req: NextRequest) {
  if (!getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await initDB();
  const b = await req.json();
  const { issuerName, issuerPhone, issuerAddress, itemId, quantity } = b;
  if (!issuerName || !issuerPhone || !issuerAddress || !itemId || !quantity)
    return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });

  const item = await getItemById(itemId);
  if (!item) return NextResponse.json({ error: 'Item not found' }, { status: 404 });
  if (Number(item.stock) < Number(quantity)) return NextResponse.json({ error: 'Insufficient stock' }, { status: 400 });

  const total = Number(b.totalAmount) || Number(item.sellingPrice) * Number(quantity);
  const disc  = Number(b.discountAmount) || 0;
  const paid  = Number(b.paidAmount) || (total - disc);

  const iss = {
    id: generateId(), receiptNo: await generateReceiptNo(),
    issuerName, issuerPhone, issuerEmail: b.issuerEmail||'',
    issuerAddress, issuerIdType: b.issuerIdType||'Aadhar', issuerIdNo: b.issuerIdNo||'',
    itemId, quantity: Number(quantity), totalAmount: total,
    discountAmount: disc, paidAmount: paid, status: 'issued',
    notes: b.notes||'', issuedDate: new Date().toISOString(),
    returnDate: b.returnDate||undefined, returnedDate: undefined,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };

  await createIssuance(iss);
  await updateItem(itemId, { stock: Number(item.stock) - Number(quantity), issuedQty: Number(item.issuedQty) + Number(quantity) });

  return NextResponse.json({ ...iss, item: { ...item, sellingPrice: Number(item.sellingPrice), purchasePrice: Number(item.purchasePrice) } }, { status: 201 });
}
