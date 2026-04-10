import { NextRequest, NextResponse } from 'next/server';
import { initDB, query, queryOne } from '@/lib/db';
import { getAuthUser } from '@/lib/middleware';

export async function GET(req: NextRequest) {
  if (!getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await initDB();

  const [itemRow]      = await query<any>('SELECT COUNT(*) as c, COALESCE(SUM(stock),0) as s, COALESCE(SUM(issuedQty),0) as iq FROM items');
  const [issRow]       = await query<any>('SELECT COUNT(*) as c FROM issuances');
  const [activeRow]    = await query<any>('SELECT COUNT(*) as c FROM issuances WHERE status="issued"');
  const [revenueRow]   = await query<any>('SELECT COALESCE(SUM(paidAmount),0) as r FROM issuances');
  const [profitRow]    = await query<any>('SELECT COALESCE(SUM((it.sellingPrice - it.purchasePrice) * i.quantity),0) as p FROM issuances i JOIN items it ON i.itemId=it.id');

  // Monthly (last 6)
  const monthly = [];
  for (let m = 5; m >= 0; m--) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - m);
    const yr = d.getFullYear(); const mo = d.getMonth() + 1;
    const [mr] = await query<any>(
      'SELECT COUNT(*) as cnt, COALESCE(SUM(paidAmount),0) as rev FROM issuances WHERE YEAR(issuedDate)=? AND MONTH(issuedDate)=?',
      [yr, mo]
    );
    monthly.push({ label: d.toLocaleString('default',{month:'short',year:'2-digit'}), count: Number(mr.cnt), revenue: Number(mr.rev) });
  }

  // Category breakdown
  const catRows = await query<any>('SELECT category, COUNT(*) as value FROM items GROUP BY category');

  // Top items
  const topItems = await query<any>(
    'SELECT it.name, SUM(i.quantity) as qty FROM issuances i JOIN items it ON i.itemId=it.id GROUP BY i.itemId ORDER BY qty DESC LIMIT 5'
  );

  // Recent issuances
  const recentIssuances = await query<any>(
    `SELECT i.*, it.name as itemName, it.category as itemCategory, it.sellingPrice as itemSellingPrice
     FROM issuances i LEFT JOIN items it ON i.itemId=it.id ORDER BY i.issuedDate DESC LIMIT 6`
  );

  // Low stock
  const lowStock = await query<any>('SELECT * FROM items WHERE stock < 5 ORDER BY stock ASC');

  return NextResponse.json({
    totalItems:      Number(itemRow.c),
    totalStock:      Number(itemRow.s),
    totalIssuances:  Number(issRow.c),
    activeIssuances: Number(activeRow.c),
    totalRevenue:    Number(revenueRow.r),
    totalProfit:     Number(profitRow.p),
    monthly,
    categoryData: catRows.map((r: any) => ({ name: r.category, value: Number(r.value) })),
    topItems: topItems.map((r: any) => ({ name: r.name, qty: Number(r.qty) })),
    recentIssuances: recentIssuances.map((r: any) => ({
      ...r, paidAmount: Number(r.paidAmount), totalAmount: Number(r.totalAmount),
      item: { name: r.itemName, category: r.itemCategory, sellingPrice: Number(r.itemSellingPrice) }
    })),
    lowStock: lowStock.map((r: any) => ({ ...r, stock: Number(r.stock) })),
  });
}
