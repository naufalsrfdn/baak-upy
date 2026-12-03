import { NextResponse } from 'next/server';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { announcementSchema } from '@/lib/validation/schemas';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  try {
    const body = await request.json();
    const result = announcementSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validasi gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const { title, summary, content, attachmentUrl, attachmentName, attachments, isImportant, categoryId } = result.data;

    let finalAttachmentUrl = attachmentUrl || null;
    let finalAttachmentName = attachmentName || null;

    if (attachments !== undefined) {
      if (attachments && attachments.length > 0) {
        finalAttachmentUrl = JSON.stringify(attachments);
        finalAttachmentName = attachments[0].name || 'Lampiran';
      } else {
        finalAttachmentUrl = null;
        finalAttachmentName = null;
      }
    }

    const updated = await db.announcement.update({
      where: { id },
      data: {
        title,
        summary,
        content,
        attachmentUrl: finalAttachmentUrl,
        attachmentName: finalAttachmentName,
        isImportant: isImportant || false,
        categoryId: categoryId || null,
      },
    });

    return NextResponse.json({ success: true, announcement: updated });
  } catch (error) {
    console.error('Update announcement error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui pengumuman' }, { status: 500 });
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
    await db.announcement.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Pengumuman berhasil dihapus' });
  } catch (error) {
    console.error('Delete announcement error:', error);
    return NextResponse.json({ error: 'Gagal menghapus pengumuman' }, { status: 500 });
  }
}
