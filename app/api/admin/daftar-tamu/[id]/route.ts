import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { guestVisitStatusSchema } from '@/lib/validation/schemas';
import { GuestStatus } from '@prisma/client';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const guest = await db.guestVisit.findUnique({
    where: { id },
  });

  if (!guest) {
    return NextResponse.json({ error: 'Data tamu tidak ditemukan' }, { status: 404 });
  }

  return NextResponse.json({ guest });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const result = guestVisitStatusSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validasi update gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const { status, rating, name, purpose, counter, servedBy, notes } = result.data;

    const existing = await db.guestVisit.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Data penilaian tidak ditemukan' }, { status: 404 });
    }

    const nextStatus = (status as GuestStatus) || existing.status;

    const updated = await db.guestVisit.update({
      where: { id },
      data: {
        status: nextStatus,
        name: name !== undefined ? name.trim() : existing.name,
        rating: rating !== undefined ? rating : existing.rating,
        purpose: purpose !== undefined ? purpose.trim() : existing.purpose,
        counter: counter !== undefined ? counter : existing.counter,
        servedBy: servedBy !== undefined ? servedBy : (existing.servedBy || session.name),
        notes: notes !== undefined ? notes : existing.notes,
        completedAt: nextStatus === GuestStatus.SELESAI ? (existing.completedAt || new Date()) : null,
      },
    });

    try {
      revalidatePath('/daftar-tamu');
      revalidatePath('/admin/daftar-tamu');
      revalidatePath('/admin/dashboard');
    } catch (e) {
      // Ignore in standalone contexts
    }

    return NextResponse.json({ success: true, guest: updated });
  } catch (error) {
    console.error('Update guest status error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui status tamu' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    await db.guestVisit.delete({
      where: { id },
    });

    try {
      revalidatePath('/daftar-tamu');
      revalidatePath('/admin/daftar-tamu');
      revalidatePath('/admin/dashboard');
    } catch (e) {
      // Ignore in standalone contexts
    }

    return NextResponse.json({ success: true, message: 'Data tamu berhasil dihapus' });
  } catch (error) {
    console.error('Delete guest error:', error);
    return NextResponse.json({ error: 'Gagal menghapus data tamu' }, { status: 500 });
  }
}
