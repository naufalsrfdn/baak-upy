import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import db from '@/lib/db/prisma';
import { CalendarSemester } from '@prisma/client';
import { getSession } from '@/lib/auth/session';
import { calendarSchema } from '@/lib/validation/schemas';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const settings = await db.siteSetting.findMany({
    where: {
      key: {
        in: [
          'calendar_image_full',
          'calendar_image_ganjil',
          'calendar_image_genap',
          'calendar_pdf_url',
          'calendar_academic_year',
        ],
      },
    },
  });

  const settingsMap = settings.reduce((acc, curr) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {} as Record<string, string>);

  return NextResponse.json({
    success: true,
    calendarSettings: {
      academicYear: settingsMap.calendar_academic_year || '2025/2026',
      imageFull: settingsMap.calendar_image_full || '/images/kalender/kalender-akademik-upy-2025-2026.svg',
      imageGanjil: settingsMap.calendar_image_ganjil || '/images/kalender/kalender-akademik-ganjil-2025-2026.svg',
      imageGenap: settingsMap.calendar_image_genap || '/images/kalender/kalender-akademik-genap-2025-2026.svg',
      pdfUrl: settingsMap.calendar_pdf_url || '/documents/kalender_akademik_upy_2025_2026.pdf',
    },
  });
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const { academicYear, imageFull, imageGanjil, imageGenap, pdfUrl } = body;

    const updates = [
      { key: 'calendar_academic_year', value: academicYear || '2025/2026' },
      { key: 'calendar_image_full', value: imageFull || '/images/kalender/kalender-akademik-upy-2025-2026.svg' },
      { key: 'calendar_image_ganjil', value: imageGanjil || '/images/kalender/kalender-akademik-ganjil-2025-2026.svg' },
      { key: 'calendar_image_genap', value: imageGenap || '/images/kalender/kalender-akademik-genap-2025-2026.svg' },
      { key: 'calendar_pdf_url', value: pdfUrl || '/documents/kalender_akademik_upy_2025_2026.pdf' },
    ];

    for (const item of updates) {
      await db.siteSetting.upsert({
        where: { key: item.key },
        update: { value: item.value },
        create: {
          key: item.key,
          value: item.value,
          description: `Pengaturan Kalender Akademik: ${item.key}`,
        },
      });
    }

    try {
      revalidatePath('/');
      revalidatePath('/informasi/kalender-akademik');
    } catch {
      // Ignore in standalone contexts
    }

    return NextResponse.json({
      success: true,
      message: 'Pengaturan gambar kalender akademik berhasil disimpan',
    });
  } catch (error) {
    console.error('Update calendar settings error:', error);
    return NextResponse.json({ error: 'Gagal menyimpan pengaturan kalender' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    if (body.imageFull || body.academicYear) {
      return PUT(request);
    }

    const result = calendarSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Validasi gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const { academicYear, semester, eventName, startDate, endDate, description, isHighlighted } = result.data;

    const event = await db.academicCalendar.create({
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

    return NextResponse.json({ success: true, event });
  } catch (error) {
    console.error('Create calendar event error:', error);
    return NextResponse.json({ error: 'Gagal membuat agenda kalender' }, { status: 500 });
  }
}
