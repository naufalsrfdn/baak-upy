import { NextResponse } from 'next/server';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { documentSchema } from '@/lib/validation/schemas';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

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

    const updated = await db.document.update({
      where: { id },
      data: {
        title,
        category,
        description: description || null,
        fileUrl,
        fileName: fileName || null,
        fileSize: fileSize || null,
        isPublished: isPublished ?? true,
      },
    });

    return NextResponse.json({ success: true, document: updated });
  } catch (error: unknown) {
    console.error('Update document error:', error);
    const msg = error instanceof Error ? error.message : 'Gagal memperbarui dokumen';
    return NextResponse.json({ error: msg }, { status: 500 });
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
    await db.document.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Dokumen berhasil dihapus' });
  } catch (error: unknown) {
    console.error('Delete document error:', error);
    const msg = error instanceof Error ? error.message : 'Gagal menghapus dokumen';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
