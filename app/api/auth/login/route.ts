import { NextRequest, NextResponse } from 'next/server';
import { initDB, getUserByEmail } from '@/lib/db';
import { comparePassword, signToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    await initDB();
    const { email, password } = await req.json();
    if (!email || !password)
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });

    const user = await getUserByEmail(email);
    if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    const ok = await comparePassword(password, user.password);
    if (!ok) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    const token = signToken({ id: user.id, email: user.email, role: user.role, name: user.name });
    const res = NextResponse.json({ success: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    res.cookies.set('auth_token', token, { httpOnly: true, secure: false, sameSite: 'lax', maxAge: 60*60*24*7, path: '/' });
    return res;
  } catch (e: any) {
    console.error('Login error:', e.message);
    return NextResponse.json({ error: 'Server error: ' + e.message }, { status: 500 });
  }
}
