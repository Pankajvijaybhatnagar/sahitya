import { NextRequest, NextResponse } from 'next/server';
import { initDB, getItems, createItem, createIssuance, updateItem, generateId } from '@/lib/db';
import { getAuthUser } from '@/lib/middleware';
import * as XLSX from 'xlsx';

export async function POST(req: NextRequest) {
  if (!getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await initDB();
  const fd   = await req.formData();
  const file = fd.get('file') as File;
  const type = fd.get('type') as string;
  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 });

  const buf  = await file.arrayBuffer();
  const wb   = XLSX.read(buf, { type: 'array' });
  const rows: any[] = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);

  let imported = 0;
  const errors: string[] = [];

  if (type === 'items') {
    for (const r of rows) {
      const name = String(r['Name'] || r['name'] || '').trim();
      if (!name) { errors.push('Row missing Name'); continue; }
      await createItem({ id: generateId(), name, category: String(r['Category']||'General'), description: String(r['Description']||''), purchasePrice: Number(r['Purchase Price']||0), sellingPrice: Number(r['Selling Price']||0), stock: Number(r['Stock']||0), issuedQty: 0, language: String(r['Language']||''), author: String(r['Author']||''), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
      imported++;
    }
  } else if (type === 'issuances') {
    const items = await getItems();
    for (const r of rows) {
      const iName = String(r['Item Name']||'').trim();
      const item  = items.find(i => i.name.toLowerCase() === iName.toLowerCase());
      if (!item) { errors.push(`Item not found: "${iName}"`); continue; }
      const qty = Number(r['Quantity']||1);
      if (Number(item.stock) < qty) { errors.push(`Low stock: "${iName}"`); continue; }
      const total = Number(r['Total Amount']||0) || Number(item.sellingPrice)*qty;
      await createIssuance({ id: generateId(), receiptNo: `GS-IMP-${Date.now()}-${imported}`, issuerName: String(r['Issuer Name']||''), issuerPhone: String(r['Phone']||''), issuerEmail: String(r['Email']||''), issuerAddress: String(r['Address']||''), issuerIdType: String(r['ID Type']||'Aadhar'), issuerIdNo: String(r['ID Number']||''), itemId: item.id, quantity: qty, totalAmount: total, discountAmount: Number(r['Discount']||0), paidAmount: Number(r['Paid Amount']||total), status: 'issued', notes: String(r['Notes']||''), issuedDate: new Date().toISOString(), returnDate: undefined, returnedDate: undefined, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
      await updateItem(item.id, { stock: Number(item.stock)-qty, issuedQty: Number(item.issuedQty)+qty });
      imported++;
    }
  }

  return NextResponse.json({ success: true, imported, errors, total: rows.length });
}
