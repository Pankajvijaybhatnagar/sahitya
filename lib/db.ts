/**
 * lib/db.ts  –  MySQL / MariaDB database layer
 */
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

// ─── Pool ─────────────────────────────────────────────────────────
let pool: mysql.Pool | null = null;
function getPool(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      host:               process.env.DB_HOST     ?? 'localhost',
      port:               Number(process.env.DB_PORT ?? 3306),
      user:               process.env.DB_USER     ?? 'root',
      password:           process.env.DB_PASSWORD ?? '',
      database:           process.env.DB_NAME     ?? 'geeta_sahitya',
      waitForConnections: true,
      connectionLimit:    10,
      charset:            'utf8mb4',
    });
  }
  return pool;
}

export async function query<T = any>(sql: string, params?: any[]): Promise<T[]> {
  const [rows] = await getPool().execute(sql, params ?? []);
  return rows as T[];
}
export async function queryOne<T = any>(sql: string, params?: any[]): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}
export async function exec(sql: string, params?: any[]): Promise<mysql.ResultSetHeader> {
  const [result] = await getPool().execute(sql, params ?? []);
  return result as mysql.ResultSetHeader;
}

// ─── Types ────────────────────────────────────────────────────────
export interface User {
  id: string; name: string; email: string;
  password: string; role: string; createdAt: string;
}
export interface Item {
  id: string; name: string; category: string; description: string;
  purchasePrice: number; sellingPrice: number; stock: number;
  issuedQty: number; language: string; author: string;
  createdAt: string; updatedAt: string;
}
export interface Issuance {
  id: string; receiptNo: string; issuerName: string; issuerPhone: string;
  issuerEmail: string; issuerAddress: string; issuerIdType: string;
  issuerIdNo: string; itemId: string; quantity: number; totalAmount: number;
  discountAmount: number; paidAmount: number; status: string; notes: string;
  issuedDate: string; returnDate?: string; returnedDate?: string;
  createdAt: string; updatedAt: string;
}

// ─── Schema init ──────────────────────────────────────────────────
let initialised = false;
export async function initDB(): Promise<void> {
  if (initialised) return;
  initialised = true;

  await exec(`CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'admin',
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await exec(`CREATE TABLE IF NOT EXISTS items (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'General',
    description TEXT,
    purchasePrice DECIMAL(10,2) NOT NULL DEFAULT 0,
    sellingPrice DECIMAL(10,2) NOT NULL DEFAULT 0,
    stock INT NOT NULL DEFAULT 0,
    issuedQty INT NOT NULL DEFAULT 0,
    language VARCHAR(100) DEFAULT '',
    author VARCHAR(255) DEFAULT '',
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await exec(`CREATE TABLE IF NOT EXISTS issuances (
    id VARCHAR(64) PRIMARY KEY,
    receiptNo VARCHAR(100) NOT NULL UNIQUE,
    issuerName VARCHAR(255) NOT NULL,
    issuerPhone VARCHAR(50) NOT NULL,
    issuerEmail VARCHAR(255) DEFAULT '',
    issuerAddress TEXT NOT NULL,
    issuerIdType VARCHAR(50) NOT NULL DEFAULT 'Aadhar',
    issuerIdNo VARCHAR(100) DEFAULT '',
    itemId VARCHAR(64) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    totalAmount DECIMAL(10,2) NOT NULL DEFAULT 0,
    discountAmount DECIMAL(10,2) NOT NULL DEFAULT 0,
    paidAmount DECIMAL(10,2) NOT NULL DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'issued',
    notes TEXT DEFAULT '',
    issuedDate DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    returnDate DATETIME,
    returnedDate DATETIME,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (itemId) REFERENCES items(id) ON DELETE RESTRICT
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  // Seed admin user
  const admin = await queryOne('SELECT id FROM users WHERE email = ?', ['admin@geetasahitya.com']);
  if (!admin) {
    const hash = await bcrypt.hash('admin123', 10);
    await exec('INSERT INTO users (id,name,email,password,role) VALUES (?,?,?,?,?)',
      ['admin-1', 'Admin User', 'admin@geetasahitya.com', hash, 'admin']);
  }

  // Seed sample items
  const cnt = await queryOne<{c: number}>('SELECT COUNT(*) as c FROM items');
  if (!cnt || Number(cnt.c) === 0) {
    const seedItems = [
      ['item-1','Bhagavad Gita (Hindi)','Scripture','Sacred Hindu scripture — Hindi edition',80,120,50,'Hindi','Vyasa'],
      ['item-2','Bhagavad Gita (English)','Scripture','Sacred Hindu scripture — English edition',100,150,30,'English','Vyasa'],
      ['item-3','Ramcharitmanas','Scripture','Epic poem by Tulsidas',150,200,20,'Hindi','Tulsidas'],
      ['item-4','Hanuman Chalisa','Prayer Book','Devotional hymn to Hanuman',20,40,100,'Hindi','Tulsidas'],
      ['item-5','Vishnu Sahasranama','Prayer Book','Thousand names of Lord Vishnu',30,60,60,'Sanskrit','Vyasa'],
    ];
    for (const row of seedItems) {
      await exec('INSERT INTO items (id,name,category,description,purchasePrice,sellingPrice,stock,language,author) VALUES (?,?,?,?,?,?,?,?,?)', row);
    }
  }
}

// ─── Helpers ──────────────────────────────────────────────────────
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
export async function generateReceiptNo(): Promise<string> {
  const row = await queryOne<{c: number}>('SELECT COUNT(*) as c FROM issuances');
  const n   = Number(row?.c ?? 0) + 1;
  return `GS-${new Date().getFullYear()}-${String(n).padStart(4, '0')}`;
}

// ─── Users ────────────────────────────────────────────────────────
export const getUsers       = () => query<User>('SELECT * FROM users ORDER BY createdAt DESC');
export const getUserByEmail = (e: string) => queryOne<User>('SELECT * FROM users WHERE email=?', [e]);
export const getUserById    = (id: string) => queryOne<User>('SELECT * FROM users WHERE id=?', [id]);

export async function createUser(u: Omit<User,'createdAt'>): Promise<void> {
  await exec('INSERT INTO users (id,name,email,password,role) VALUES (?,?,?,?,?)',
    [u.id, u.name, u.email, u.password, u.role]);
}
export async function updateUser(id: string, f: Partial<User>): Promise<void> {
  const cols = Object.keys(f).filter(k => k !== 'id' && k !== 'createdAt');
  if (!cols.length) return;
  await exec(`UPDATE users SET ${cols.map(c => `\`${c}\`=?`).join(',')} WHERE id=?`,
    [...cols.map(c => (f as any)[c]), id]);
}
export async function deleteUser(id: string): Promise<void> {
  await exec('DELETE FROM users WHERE id=?', [id]);
}

// ─── Items ────────────────────────────────────────────────────────
export const getItems    = () => query<Item>('SELECT * FROM items ORDER BY name ASC');
export const getItemById = (id: string) => queryOne<Item>('SELECT * FROM items WHERE id=?', [id]);

export async function createItem(item: Item): Promise<void> {
  await exec(
    'INSERT INTO items (id,name,category,description,purchasePrice,sellingPrice,stock,issuedQty,language,author) VALUES (?,?,?,?,?,?,?,?,?,?)',
    [item.id, item.name, item.category, item.description||'', item.purchasePrice, item.sellingPrice, item.stock, 0, item.language||'', item.author||'']
  );
}
export async function updateItem(id: string, f: Partial<Item>): Promise<void> {
  const skip = ['id','createdAt','updatedAt'];
  const cols = Object.keys(f).filter(k => !skip.includes(k));
  if (!cols.length) return;
  await exec(`UPDATE items SET ${cols.map(c => `\`${c}\`=?`).join(',')} WHERE id=?`,
    [...cols.map(c => (f as any)[c]), id]);
}
export async function deleteItem(id: string): Promise<void> {
  await exec('DELETE FROM items WHERE id=?', [id]);
}

// ─── Issuances ────────────────────────────────────────────────────
interface IssuanceRow {
  id: string; receiptNo: string; issuerName: string; issuerPhone: string;
  issuerEmail: string; issuerAddress: string; issuerIdType: string; issuerIdNo: string;
  itemId: string; quantity: string|number; totalAmount: string|number;
  discountAmount: string|number; paidAmount: string|number; status: string;
  notes: string; issuedDate: string; returnDate: string|null; returnedDate: string|null;
  createdAt: string; updatedAt: string;
  itemName: string|null; itemCategory: string|null;
  itemSellingPrice: string|number|null; itemPurchasePrice: string|number|null;
  itemLanguage: string|null;
}

function rowToIssuance(r: IssuanceRow) {
  return {
    id: r.id, receiptNo: r.receiptNo, issuerName: r.issuerName, issuerPhone: r.issuerPhone,
    issuerEmail: r.issuerEmail, issuerAddress: r.issuerAddress, issuerIdType: r.issuerIdType,
    issuerIdNo: r.issuerIdNo, itemId: r.itemId, status: r.status, notes: r.notes,
    issuedDate: r.issuedDate, returnDate: r.returnDate ?? undefined, returnedDate: r.returnedDate ?? undefined,
    createdAt: r.createdAt, updatedAt: r.updatedAt,
    quantity:       Number(r.quantity),
    totalAmount:    Number(r.totalAmount),
    discountAmount: Number(r.discountAmount),
    paidAmount:     Number(r.paidAmount),
    item: r.itemName ? {
      id: r.itemId,
      name: r.itemName,
      category: r.itemCategory ?? '',
      sellingPrice: Number(r.itemSellingPrice ?? 0),
      purchasePrice: Number(r.itemPurchasePrice ?? 0),
      language: r.itemLanguage ?? '',
    } : null,
  };
}

export async function getIssuances() {
  const rows = await query<IssuanceRow>(
    `SELECT i.*,
       it.name AS itemName, it.category AS itemCategory,
       it.sellingPrice AS itemSellingPrice, it.purchasePrice AS itemPurchasePrice,
       it.language AS itemLanguage
     FROM issuances i LEFT JOIN items it ON i.itemId = it.id
     ORDER BY i.issuedDate DESC`
  );
  return rows.map(rowToIssuance);
}

export async function getIssuanceById(id: string) {
  const r = await queryOne<IssuanceRow>(
    `SELECT i.*,
       it.name AS itemName, it.category AS itemCategory,
       it.sellingPrice AS itemSellingPrice, it.purchasePrice AS itemPurchasePrice,
       it.language AS itemLanguage
     FROM issuances i LEFT JOIN items it ON i.itemId = it.id WHERE i.id=?`, [id]
  );
  return r ? rowToIssuance(r) : null;
}

export async function createIssuance(iss: Issuance): Promise<void> {
  await exec(
    `INSERT INTO issuances
      (id,receiptNo,issuerName,issuerPhone,issuerEmail,issuerAddress,
       issuerIdType,issuerIdNo,itemId,quantity,totalAmount,discountAmount,paidAmount,
       status,notes,issuedDate,returnDate)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      iss.id, iss.receiptNo, iss.issuerName, iss.issuerPhone, iss.issuerEmail||'',
      iss.issuerAddress, iss.issuerIdType||'Aadhar', iss.issuerIdNo||'',
      iss.itemId, iss.quantity, iss.totalAmount, iss.discountAmount, iss.paidAmount,
      iss.status||'issued', iss.notes||'',
      new Date(iss.issuedDate),
      iss.returnDate ? new Date(iss.returnDate) : null,
    ]
  );
}

export async function updateIssuance(id: string, f: Partial<Issuance>): Promise<void> {
  const skip = ['id','receiptNo','createdAt','updatedAt'];
  const cols = Object.keys(f).filter(k => !skip.includes(k));
  if (!cols.length) return;
  await exec(`UPDATE issuances SET ${cols.map(c => `\`${c}\`=?`).join(',')} WHERE id=?`,
    [...cols.map(c => (f as any)[c]), id]);
}

export async function deleteIssuance(id: string): Promise<void> {
  await exec('DELETE FROM issuances WHERE id=?', [id]);
}
