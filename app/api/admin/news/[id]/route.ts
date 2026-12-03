import { NextResponse } from 'next/server';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { newsSchema } from '@/lib/validation/schemas';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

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

    const updated = await db.news.update({
      where: { id },
      data: {
        title,
        summary,
        content,
        coverImage: coverImage || null,
        categoryId: categoryId || null,
      },
    });

    return NextResponse.json({ success: true, news: updated });
  } catch (error) {
    console.error('Update news error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui berita' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  try {
    await db.news.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Berita berhasil dihapus' });
  } catch (error) {
    console.error('Delete news error:', error);
    return NextResponse.json({ error: 'Gagal menghapus berita' }, { status: 500 });
  }
}
