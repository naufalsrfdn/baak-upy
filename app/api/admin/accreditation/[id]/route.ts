import { NextResponse } from 'next/server';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { accreditationSchema } from '@/lib/validation/schemas';
import { AccreditationLevel, AccreditationGrade } from '@prisma/client';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  try {
    const body = await request.json();
    const result = accreditationSchema.safeParse(body);

    if (!result.success) {
      const errorMsg = result.error.issues.map((i) => i.message).join(', ');
      return NextResponse.json(
        { error: errorMsg || 'Validasi akreditasi gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const {
      level,
      faculty,
      studyProgram,
      degree,
      grade,
      skNumber,
      validUntil,
      certificateUrl,
      isPublished,
    } = result.data;

    const updated = await db.accreditation.update({
      where: { id },
      data: {
        level: level as AccreditationLevel,
        faculty: faculty || null,
        studyProgram,
        degree: degree || null,
        grade: grade as AccreditationGrade,
        skNumber,
        validUntil: new Date(validUntil),
        certificateUrl: certificateUrl || null,
        isPublished: isPublished ?? true,
      },
    });

    return NextResponse.json({ success: true, accreditation: updated });
  } catch (error: unknown) {
    console.error('Update accreditation error:', error);
    const msg = error instanceof Error ? error.message : 'Gagal memperbarui data akreditasi';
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
    await db.accreditation.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Data akreditasi berhasil dihapus' });
  } catch (error: unknown) {
    console.error('Delete accreditation error:', error);
    const msg = error instanceof Error ? error.message : 'Gagal menghapus data akreditasi';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
