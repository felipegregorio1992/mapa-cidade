import clientPromise from '@/lib/mongodb';
import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';

// Somente leitura. Editar e excluir ficam em /api/admin/spots/[id].
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const client = await clientPromise;
    const db = client.db('turismo-marica');
    const isPublic = { status: 'active' };

    let spot;
    // Tenta buscar por ObjectId ou pelo campo id customizado
    if (ObjectId.isValid(id)) {
      spot = await db.collection('spots').findOne({ _id: new ObjectId(id), ...isPublic });
    }
    if (!spot) {
      spot = await db.collection('spots').findOne({ id, ...isPublic });
    }

    if (!spot) {
      return NextResponse.json({ error: 'Local não encontrado' }, { status: 404 });
    }

    return NextResponse.json(spot);
  } catch (error) {
    console.error('Erro ao buscar spot:', error);
    return NextResponse.json({ error: 'Erro ao buscar dados' }, { status: 500 });
  }
}
