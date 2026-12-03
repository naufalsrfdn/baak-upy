import { NextResponse } from 'next/server';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { documentSchema } from '@/lib/validation/schemas';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const documents = await db.document.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ documents });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const result = documentSchema.safeParse(body);

    if (!result.success) {
      const errorMsg = result.error.issues.map((i) => i.message).join(', ');
      return NextResponse.json(
        { error: errorMsg || 'Validasi dokumen gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const { title, category, description, fileUrl, fileName, fileSize, isPublished } = result.data;

    let baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    if (!baseSlug) baseSlug = `doc-${Date.now()}`;

    let slug = baseSlug;
    let counter = 1;
    while (await db.document.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const doc = await db.document.create({
      data: {
        title,
        slug,
        category,
        description: description || null,
        fileUrl,
        fileName: fileName || null,
        fileSize: fileSize || null,
        isPublished: isPublished ?? true,
      },
    });

    return NextResponse.json({ success: true, document: doc });
  } catch (error: unknown) {
    console.error('Create document error:', error);
    const msg = error instanceof Error ? error.message : 'Gagal menambahkan dokumen';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
