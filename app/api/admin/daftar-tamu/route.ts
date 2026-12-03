import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { guestVisitSchema } from '@/lib/validation/schemas';
import { GuestStatus } from '@prisma/client';
import { getProdiFromNpm } from '@/lib/constants/prodi';

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim();
    const status = searchParams.get('status')?.trim();
    const ratingParam = searchParams.get('rating')?.trim();
    const prodi = searchParams.get('prodi')?.trim();
    const dateRange = searchParams.get('dateRange')?.trim(); // 'today', '7days', '30days', 'all'
    const limit = parseInt(searchParams.get('limit') || '100', 10);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const where: any = {};

    if (dateRange === 'today') {
      where.visitDate = { gte: startOfToday, lte: endOfToday };
    } else if (dateRange === '7days') {
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      where.visitDate = { gte: sevenDaysAgo };
    } else if (dateRange === '30days') {
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      where.visitDate = { gte: thirtyDaysAgo };
    }

    if (status && status !== 'ALL') {
      where.status = status as GuestStatus;
    }

    if (ratingParam && ratingParam !== 'ALL') {
      const parsedRating = parseInt(ratingParam, 10);
      if (!isNaN(parsedRating) && parsedRating >= 1 && parsedRating <= 5) {
        where.rating = parsedRating;
      }
    }

    if (prodi && prodi !== 'ALL') {
      where.studyProgram = prodi;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { nim: { contains: search } },
        { phone: { contains: search } },
        { studyProgram: { contains: search } },
        { purpose: { contains: search } },
        { notes: { contains: search } },
        { servedBy: { contains: search } },
      ];
    }

    const [
      guests,
      totalAll,
      totalToday,
      positiveCount,
      needEvalCount,
      ratingAggregate,
    ] = await Promise.all([
      db.guestVisit.findMany({
        where,
        orderBy: { visitDate: 'desc' },
        take: limit,
      }),
      db.guestVisit.count(),
      db.guestVisit.count({
        where: { visitDate: { gte: startOfToday, lte: endOfToday } },
      }),
      db.guestVisit.count({
        where: { rating: { gte: 4 } },
      }),
      db.guestVisit.count({
        where: { rating: { lte: 3 } },
      }),
      db.guestVisit.aggregate({
        _avg: { rating: true },
        _count: { rating: true },
      }),
    ]);

    const avg = ratingAggregate._avg.rating;
    const avgRating = typeof avg === 'number' && !isNaN(avg) ? Number(avg.toFixed(1)) : 5.0;

    return NextResponse.json({
      success: true,
      guests,
      stats: {
        totalAll,
        totalToday,
        positiveCount,
        needEvalCount,
        avgRating,
        ratingCount: ratingAggregate._count.rating || 0,
      },
    });
  } catch (error) {
    console.error('Admin guest visit list error:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data rating layanan admin' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = guestVisitSchema.safeParse(body);

    if (!result.success) {
      const errorMsg = result.error.issues.map((i) => i.message).join(', ');
      return NextResponse.json(
        { error: errorMsg || 'Validasi data gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const {
      nim,
      name,
      studyProgram,
      faculty,
      phone,
      purpose,
      notes,
      status,
    } = result.data;

    // Deteksi prodi otomatis dari NPM jika ada kode prodi
    const detectedProdi = getProdiFromNpm(nim);
    const resolvedStudyProgram =
      studyProgram && studyProgram !== '-'
        ? studyProgram.trim()
        : detectedProdi?.name || '-';
    const resolvedFaculty =
      faculty && faculty.trim()
        ? faculty.trim()
        : detectedProdi?.faculty || null;

    const guest = await db.guestVisit.create({
      data: {
        nim: nim.trim(),
        name: name.trim(),
        studyProgram: resolvedStudyProgram,
        faculty: resolvedFaculty,
        phone: phone?.trim() || null,
        purpose: purpose.trim(),
        rating: typeof result.data.rating === 'number' ? result.data.rating : 5,
        notes: notes?.trim() || null,
        counter: null,
        servedBy: null,
        status: status || GuestStatus.SELESAI,
        queueNumber: null,
        visitDate: new Date(),
        completedAt: status === GuestStatus.SELESAI ? new Date() : null,
      },
    });

    try {
      revalidatePath('/daftar-tamu');
      revalidatePath('/admin/daftar-tamu');
      revalidatePath('/admin/dashboard');
    } catch (e) {
      // Ignore in standalone contexts
    }

    return NextResponse.json({ success: true, guest }, { status: 201 });
  } catch (error) {
    console.error('Admin create guest error:', error);
    return NextResponse.json(
      { error: 'Gagal menambahkan tamu baru' },
      { status: 500 }
    );
  }
}
