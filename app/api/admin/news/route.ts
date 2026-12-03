import { NextResponse } from 'next/server';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { newsSchema } from '@/lib/validation/schemas';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const news = await db.news.findMany({
    orderBy: { publishedAt: 'desc' },
    include: { author: true, category: true },
  });

  return NextResponse.json({ news });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const result = newsSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validasi gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const { title, summary, content, coverImage, categoryId } = result.data;

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);

    const news = await db.news.create({
      data: {
        title,
        slug,
        summary,
        content,
        coverImage: coverImage || null,
        authorId: session.userId || null,
        categoryId: categoryId || null,
        publishedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, news });
  } catch (error) {
    console.error('Create news error:', error);
    return NextResponse.json({ error: 'Gagal membuat berita' }, { status: 500 });
  }
}
