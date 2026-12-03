import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';

function revalidateSettingsPages() {
  try {
    revalidatePath('/');
    revalidatePath('/profil');
    revalidatePath('/kontak');
  } catch {
    // Ignore in standalone contexts
  }
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const settings = await db.siteSetting.findMany({
    orderBy: { key: 'asc' },
  });

  return NextResponse.json({ settings });
}

// POST to create new setting
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const { key, value, description } = body;

    if (!key || value === undefined) {
      return NextResponse.json({ error: 'Key dan value wajib diisi' }, { status: 400 });
    }

    const cleanKey = key.trim().toLowerCase().replace(/[^a-z0-9_.]/g, '_');

    const setting = await db.siteSetting.upsert({
      where: { key: cleanKey },
      update: { value: String(value), description: description || null },
      create: { key: cleanKey, value: String(value), description: description || null },
    });

    revalidateSettingsPages();
    return NextResponse.json({ success: true, setting });
  } catch (error) {
    console.error('Create setting error:', error);
    return NextResponse.json({ error: 'Gagal membuat pengaturan' }, { status: 500 });
  }
}

// PUT to update settings (supports updating single or multiple settings)
export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();

    // If array of settings: [{ id, value }, ...]
    if (Array.isArray(body.settings)) {
      for (const item of body.settings) {
        if (item.id && item.value !== undefined) {
          await db.siteSetting.update({
            where: { id: item.id },
            data: { value: String(item.value) },
          });
        }
      }
      revalidateSettingsPages();
      return NextResponse.json({ success: true, message: 'Seluruh pengaturan berhasil disimpan' });
    }

    // If single setting: { id, value, description }
    if (body.id) {
      const updated = await db.siteSetting.update({
        where: { id: body.id },
        data: {
          value: String(body.value),
          ...(body.description !== undefined ? { description: body.description } : {}),
        },
      });
      revalidateSettingsPages();
      return NextResponse.json({ success: true, setting: updated });
    }

    return NextResponse.json({ error: 'Format data tidak sesuai' }, { status: 400 });
  } catch (error) {
    console.error('Update settings error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui pengaturan' }, { status: 500 });
  }
}

// DELETE to remove setting
export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID pengaturan wajib diberikan' }, { status: 400 });
    }

    await db.siteSetting.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Pengaturan berhasil dihapus' });
  } catch (error) {
    console.error('Delete setting error:', error);
    return NextResponse.json({ error: 'Gagal menghapus pengaturan' }, { status: 500 });
  }
}
