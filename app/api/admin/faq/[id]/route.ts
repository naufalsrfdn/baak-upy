import { NextResponse } from 'next/server';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { faqSchema } from '@/lib/validation/schemas';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  try {
    const body = await request.json();
    const result = faqSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validasi gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const { question, answer, category, orderIndex } = result.data;

    const updated = await db.fAQ.update({
      where: { id },
      data: {
        question,
        answer,
        category,
        ...(orderIndex !== undefined ? { orderIndex } : {}),
      },
    });

    return NextResponse.json({ success: true, faq: updated });
  } catch (error) {
    console.error('Update FAQ error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui FAQ' }, { status: 500 });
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
    await db.fAQ.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'FAQ berhasil dihapus' });
  } catch (error) {
    console.error('Delete FAQ error:', error);
    return NextResponse.json({ error: 'Gagal menghapus FAQ' }, { status: 500 });
  }
}
