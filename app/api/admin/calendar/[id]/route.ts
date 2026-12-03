import { NextResponse } from 'next/server';
import db from '@/lib/db/prisma';
import { CalendarSemester } from '@prisma/client';
import { getSession } from '@/lib/auth/session';
import { calendarSchema } from '@/lib/validation/schemas';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  try {
    const body = await request.json();
    const result = calendarSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validasi gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const { academicYear, semester, eventName, startDate, endDate, description, isHighlighted } = result.data;

    const updated = await db.academicCalendar.update({
      where: { id },
      data: {
        academicYear,
        semester: semester as CalendarSemester,
        eventName,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        description: description || null,
        isHighlighted: isHighlighted || false,
      },
    });

    return NextResponse.json({ success: true, event: updated });
  } catch (error) {
    console.error('Update calendar event error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui agenda kalender' }, { status: 500 });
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
    await db.academicCalendar.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Agenda kalender berhasil dihapus' });
  } catch (error) {
    console.error('Delete calendar event error:', error);
    return NextResponse.json({ error: 'Gagal menghapus agenda kalender' }, { status: 500 });
  }
}
