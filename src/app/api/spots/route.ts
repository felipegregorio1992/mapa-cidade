import clientPromise from '@/lib/mongodb';
import { NextRequest, NextResponse } from 'next/server';
import { spotSuggestionSchema } from '@/lib/validations';
import { clientIp, rateLimit } from '@/lib/rateLimit';

const MAX_LIMIT = 100;

function positiveInt(value: string | null, fallback: number): number {
  const parsed = parseInt(value || '', 10);
  return parsed > 0 ? parsed : fallback;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = positiveInt(searchParams.get('page'), 1);
    const limit = Math.min(positiveInt(searchParams.get('limit'), 50), MAX_LIMIT);
    const search = (searchParams.get('search') || '').slice(0, 100);
    const category = searchParams.get('category') || '';
    const skip = (page - 1) * limit;

    const client = await clientPromise;
    const db = client.db('turismo-marica');

    // Pendentes e inativos só aparecem em /api/admin/spots
    const filter: Record<string, unknown> = { status: 'active' };
    if (search) {
      const text = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: text, $options: 'i' } },
        { description: { $regex: text, $options: 'i' } },
      ];
    }
    if (category) {
      filter.category = category;
    }

    const [spots, total] = await Promise.all([
      db.collection('spots').find(filter).skip(skip).limit(limit).toArray(),
      db.collection('spots').countDocuments(filter),
    ]);

    return NextResponse.json({
      spots,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Erro ao buscar spots:', error);
    return NextResponse.json({ error: 'Erro ao buscar dados' }, { status: 500 });
  }
}

// Sugestão pública de local: sempre entra como pendente, para o admin aprovar.
export async function POST(request: NextRequest) {
  try {
    if (!rateLimit(`spots:${clientIp(request)}`, 5, 60000)) {
      return NextResponse.json({ error: 'Muitos envios. Aguarde 1 minuto.' }, { status: 429 });
    }

    const parsed = spotSuggestionSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db('turismo-marica');
    const now = new Date().toISOString();

    const spot = {
      ...parsed.data,
      status: 'pending',
      featured: false,
      rating: 0,
      totalReviews: 0,
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection('spots').insertOne(spot);
    return NextResponse.json({ id: result.insertedId }, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar spot:', error);
    return NextResponse.json({ error: 'Erro ao criar local' }, { status: 500 });
  }
}
