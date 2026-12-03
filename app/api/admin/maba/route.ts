import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { mabaAlumniContentSchema } from '@/lib/validation/schemas';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const items = await db.mabaContent.findMany({
    orderBy: [{ orderIndex: 'asc' }, { createdAt: 'asc' }],
  });

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const result = mabaAlumniContentSchema.safeParse(body);

    if (!result.success) {
      const msg = result.error.issues.map((i) => i.message).join(', ');
      return NextResponse.json(
        { error: msg || 'Validasi data gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const { title, category, summary, content, orderIndex, isPublished } = result.data;

    let baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    if (!baseSlug) baseSlug = `maba-${Date.now()}`;

    let slug = baseSlug;
    let counter = 1;
    while (await db.mabaContent.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const item = await db.mabaContent.create({
      data: {
        title: title.trim(),
        slug,
        category: category.trim(),
        summary: summary.trim(),
        content: content.trim(),
        orderIndex,
        isPublished,
      },
    });

    try {
      revalidatePath('/');
      revalidatePath('/maba');
      revalidatePath('/admin/maba-alumni');
      revalidatePath('/admin/dashboard');
    } catch {
      // Ignore in standalone contexts
    }

    return NextResponse.json({ success: true, item }, { status: 201 });
  } catch (error) {
    console.error('Create maba content error:', error);
    return NextResponse.json({ error: 'Gagal menambahkan konten Mahasiswa Baru' }, { status: 500 });
  }
}
