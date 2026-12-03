import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import db from '@/lib/db/prisma';
import { guestVisitSchema } from '@/lib/validation/schemas';
import { GuestStatus } from '@prisma/client';
import { getProdiFromNpm } from '@/lib/constants/prodi';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim();
    const dateParam = searchParams.get('date')?.trim(); // 'today' or 'all'
    const limit = parseInt(searchParams.get('limit') || '100', 10);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    // Build where conditions
    const where: any = {};

    if (dateParam === 'today') {
      where.visitDate = {
        gte: startOfToday,
        lte: endOfToday,
      };
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { nim: { contains: search } },
        { phone: { contains: search } },
        { purpose: { contains: search } },
      ];
    }

    const [guests, totalToday, totalAll, ratingAggregate] = await Promise.all([
      db.guestVisit.findMany({
        where,
        orderBy: { visitDate: 'desc' },
        take: limit,
      }),
      db.guestVisit.count({
        where: {
          visitDate: { gte: startOfToday, lte: endOfToday },
        },
      }),
      db.guestVisit.count(),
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
        totalToday,
        totalAll,
        avgRating,
        ratingCount: ratingAggregate._count.rating || 0,
      },
    });
  } catch (error) {
    console.error('Error fetching guest visits:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data rating layanan.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = guestVisitSchema.safeParse(body);

    if (!result.success) {
      const errorMsg = result.error.issues.map((i) => i.message).join(', ');
      return NextResponse.json(
        { error: errorMsg || 'Validasi data penilaian gagal', details: result.error.format() },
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
      rating,
      notes,
    } = result.data;

    const validRating = Number(rating);
    const finalRating = (!isNaN(validRating) && validRating >= 1 && validRating <= 5) ? Math.round(validRating) : 5;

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

    const newGuest = await db.guestVisit.create({
      data: {
        nim: nim.trim(),
        name: name.trim(),
        phone: phone ? phone.trim() : null,
        purpose: purpose.trim(),
        studyProgram: resolvedStudyProgram,
        faculty: resolvedFaculty,
        rating: finalRating,
        notes: notes ? notes.trim() : null,
        queueNumber: null,
        counter: 'Loket Pelayanan BAAK',
        status: GuestStatus.SELESAI,
        visitDate: new Date(),
        completedAt: new Date(),
      },
    });

    // Recompute accurate database stats
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const [totalToday, totalAll, ratingAggregate] = await Promise.all([
      db.guestVisit.count({
        where: { visitDate: { gte: startOfToday, lte: endOfToday } },
      }),
      db.guestVisit.count(),
      db.guestVisit.aggregate({
        _avg: { rating: true },
        _count: { rating: true },
      }),
    ]);

    const avg = ratingAggregate._avg.rating;
    const avgRating = typeof avg === 'number' && !isNaN(avg) ? Number(avg.toFixed(1)) : 5.0;

    // Trigger instant ISR/Router cache revalidation across pages
    try {
      revalidatePath('/daftar-tamu');
      revalidatePath('/admin/daftar-tamu');
      revalidatePath('/admin/dashboard');
    } catch (e) {
      // Ignore in standalone contexts
    }

    return NextResponse.json({
      success: true,
      message: 'Penilaian dan ulasan layanan berhasil disimpan. Terima kasih atas masukan Anda untuk BAAK UPY.',
      guest: newGuest,
      stats: {
        totalToday,
        totalAll,
        avgRating,
        ratingCount: ratingAggregate._count.rating || 0,
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating guest visit:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan sistem saat menyimpan penilaian layanan.' },
      { status: 500 }
    );
  }
}
