import { NextResponse } from 'next/server';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { accreditationSchema } from '@/lib/validation/schemas';
import { AccreditationLevel, AccreditationGrade } from '@prisma/client';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const accreditations = await db.accreditation.findMany({
    orderBy: [{ level: 'asc' }, { faculty: 'asc' }, { studyProgram: 'asc' }],
  });

  return NextResponse.json({ accreditations });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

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

    const accreditation = await db.accreditation.create({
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

    return NextResponse.json({ success: true, accreditation });
  } catch (error: unknown) {
    console.error('Create accreditation error:', error);
    const msg = error instanceof Error ? error.message : 'Gagal menambahkan data akreditasi';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
