import clientPromise from '@/lib/mongodb';
import { NextResponse } from 'next/server';

// Somente leitura. Criar, editar e excluir ficam em /api/admin/events.
export async function GET() {
  try {
    const client = await clientPromise;
    const db = client.db('turismo-marica');
    const events = await db.collection('events').find({}).toArray();
    return NextResponse.json(events);
  } catch (error) {
    console.error('Erro ao buscar eventos:', error);
    return NextResponse.json({ error: 'Erro ao buscar eventos' }, { status: 500 });
  }
}
