import { NextResponse } from 'next/server';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { announcementSchema } from '@/lib/validation/schemas';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const announcements = await db.announcement.findMany({
    orderBy: { publishedAt: 'desc' },
    include: { category: true },
  });

  return NextResponse.json({ announcements });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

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

    if (attachments && attachments.length > 0) {
      finalAttachmentUrl = JSON.stringify(attachments);
      finalAttachmentName = attachments[0].name || 'Lampiran';
    }

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);

    const announcement = await db.announcement.create({
      data: {
        title,
        slug,
        summary,
        content,
        attachmentUrl: finalAttachmentUrl,
        attachmentName: finalAttachmentName,
        isImportant: isImportant || false,
        categoryId: categoryId || null,
        publishedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, announcement });
  } catch (error) {
    console.error('Create announcement error:', error);
    return NextResponse.json({ error: 'Gagal membuat pengumuman' }, { status: 500 });
  }
}
