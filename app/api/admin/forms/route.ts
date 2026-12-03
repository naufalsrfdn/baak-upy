import { NextResponse } from 'next/server';
import db from '@/lib/db/prisma';
import { TargetGroup } from '@prisma/client';
import { getSession } from '@/lib/auth/session';
import { formSchema } from '@/lib/validation/schemas';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const forms = await db.form.findMany({
    orderBy: { code: 'asc' },
    include: { service: true },
  });

  return NextResponse.json({ forms });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const result = formSchema.safeParse(body);

    if (!result.success) {
      const errorMsg = result.error.issues.map((i) => i.message).join(', ');
      return NextResponse.json(
        { error: errorMsg || 'Validasi formulir gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const { code, title, description, targetAudience, fileUrl, externalUrl, instructions, serviceId } = result.data;

    let baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    if (!baseSlug) baseSlug = `form-${Date.now()}`;

    let slug = baseSlug;
    let counter = 1;
    while (await db.form.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    const form = await db.form.create({
      data: {
        code: code || null,
        title,
        slug,
        description,
        targetAudience: targetAudience as TargetGroup,
        fileUrl: fileUrl || null,
        externalUrl: externalUrl || null,
        instructions: instructions || null,
        serviceId: serviceId || null,
      },
    });

    return NextResponse.json({ success: true, form });
  } catch (error: any) {
    console.error('Create form error:', error);
    return NextResponse.json(
      { error: error?.message || 'Gagal menambahkan formulir' },
      { status: 500 }
    );
  }
}
