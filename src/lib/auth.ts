import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { ObjectId } from 'mongodb';
import clientPromise from '@/lib/mongodb';

export interface TokenPayload {
  userId: string;
  email: string;
  name: string;
  role: 'user' | 'moderator' | 'admin';
}

// Sem valor padrão: um segredo conhecido permitiria falsificar qualquer login.
function getSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('Defina JWT_SECRET com pelo menos 32 caracteres (veja o .env.example)');
  }
  return secret;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, getSecret(), { expiresIn: '7d', algorithm: 'HS256' });
}

export function verifyToken(token: string): TokenPayload | null {
  const secret = getSecret();
  try {
    return jwt.verify(token, secret, { algorithms: ['HS256'] }) as TokenPayload;
  } catch {
    return null;
  }
}

// O papel vem do banco, não do token: remover um admin tem efeito imediato.
export async function getSession(): Promise<TokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth-token')?.value;
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload || !ObjectId.isValid(payload.userId)) return null;

  const client = await clientPromise;
  const user = await client
    .db('turismo-marica')
    .collection('users')
    .findOne({ _id: new ObjectId(payload.userId) }, { projection: { name: 1, email: 1, role: 1 } });
  if (!user) return null;

  return { userId: payload.userId, email: user.email, name: user.name, role: user.role };
}
