import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { mabaAlumniContentSchema } from '@/lib/validation/schemas';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  try {
    const body = await request.json();
    const result = mabaAlumniContentSchema.safeParse(body);

    if (!result.success) {
      const msg = result.error.issues.map((i) => i.message).join(', ');
      return NextResponse.json(
        { error: msg || 'Validasi data gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const { title, category, summary, content, orderIndex, isPublished } = result.data;

    const item = await db.alumniContent.update({
      where: { id },
      data: {
        title: title.trim(),
        category: category.trim(),
        summary: summary.trim(),
        content: content.trim(),
        orderIndex,
        isPublished,
      },
    });

    try {
      revalidatePath('/');
      revalidatePath('/alumni');
      revalidatePath('/admin/maba-alumni');
      revalidatePath('/admin/dashboard');
    } catch {
      // Ignore in standalone contexts
    }

    return NextResponse.json({ success: true, item });
  } catch (error) {
    console.error('Update alumni content error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui konten Alumni' }, { status: 500 });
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
    await db.alumniContent.delete({ where: { id } });

    try {
      revalidatePath('/');
      revalidatePath('/alumni');
      revalidatePath('/admin/maba-alumni');
      revalidatePath('/admin/dashboard');
    } catch {
      // Ignore in standalone contexts
    }

    return NextResponse.json({ success: true, message: 'Konten Alumni berhasil dihapus' });
  } catch (error) {
    console.error('Delete alumni content error:', error);
    return NextResponse.json({ error: 'Gagal menghapus konten Alumni' }, { status: 500 });
  }
}
