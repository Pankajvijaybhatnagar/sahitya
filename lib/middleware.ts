import { NextRequest } from 'next/server';
import { verifyToken } from './auth';

export function getAuthUser(request: NextRequest) {
  const token = request.cookies.get('auth_token')?.value ||
    request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return null;
  return verifyToken(token);
}
