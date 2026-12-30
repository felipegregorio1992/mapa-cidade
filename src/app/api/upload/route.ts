import { NextRequest, NextResponse } from 'next/server';
import cloudinary from '@/lib/cloudinary';
import { getSession } from '@/lib/auth';
import { rateLimit } from '@/lib/rateLimit';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILES = 10;

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Faça login para enviar fotos' }, { status: 401 });
    }
    if (!rateLimit(`upload:${session.userId}`, 20, 60000)) {
      return NextResponse.json({ error: 'Muitos envios. Aguarde 1 minuto.' }, { status: 429 });
    }

    const formData = await request.formData();
    const files = formData.getAll('files').filter((f): f is File => f instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'Nenhum arquivo enviado' },
        { status: 400 }
      );
    }

    if (files.length > MAX_FILES) {
      return NextResponse.json({ error: `Envie no máximo ${MAX_FILES} fotos por vez` }, { status: 400 });
    }

    const uploadedUrls: string[] = [];

    for (const file of files) {
      // Validações
      if (!ALLOWED_TYPES.includes(file.type)) {
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        continue;
      }

      // Converte para base64 para enviar ao Cloudinary
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;

      // Upload para Cloudinary
      const result = await cloudinary.uploader.upload(base64, {
        folder: 'turismo-marica',
        resource_type: 'image',
        transformation: [
          { width: 1200, height: 800, crop: 'limit', quality: 'auto' },
        ],
      });

      uploadedUrls.push(result.secure_url);
    }

    if (uploadedUrls.length === 0) {
      return NextResponse.json(
        { error: 'Nenhuma imagem válida (JPG, PNG ou WEBP até 5MB)' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      paths: uploadedUrls,
      message: `${uploadedUrls.length} imagem(ns) enviada(s)`,
    });
  } catch (error) {
    console.error('Erro no upload:', error);
    return NextResponse.json(
      { error: 'Erro ao processar upload' },
      { status: 500 }
    );
  }
}
