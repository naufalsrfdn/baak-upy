import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import db from '@/lib/db/prisma';
import { TargetGroup } from '@prisma/client';
import { getSession } from '@/lib/auth/session';
import { serviceSchema } from '@/lib/validation/schemas';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const services = await db.service.findMany({
    orderBy: { createdAt: 'asc' },
    include: {
      requirements: { orderBy: { orderIndex: 'asc' } },
      procedures: { orderBy: { stepNumber: 'asc' } },
      forms: { orderBy: { code: 'asc' } },
    },
  });

  return NextResponse.json({ services });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = serviceSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validasi gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const {
      title,
      category,
      targetGroup,
      summary,
      description,
      processingTime,
      cost,
      externalFormUrl,
      requirements = [],
      procedures = [],
      formIds = [],
    } = result.data;

    // Generate unique slug
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
    const existing = await db.service.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const cleanReqs = requirements
      .filter((r) => r.title && r.title.trim())
      .map((r, idx) => ({
        title: r.title.trim(),
        description: r.description?.trim() || null,
        orderIndex: idx + 1,
      }));

    const cleanProcs = procedures
      .filter((p) => p.title && p.title.trim())
      .map((p, idx) => ({
        stepNumber: idx + 1,
        title: p.title.trim(),
        description: p.description?.trim() || null,
      }));

    const created = await db.service.create({
      data: {
        title: title.trim(),
        slug,
        category,
        targetGroup: targetGroup as TargetGroup,
        summary: summary.trim(),
        description: description.trim(),
        processingTime: processingTime || '1-3 Hari Kerja',
        cost: cost || 'Gratis',
        externalFormUrl: externalFormUrl?.trim() || null,
        ...(cleanReqs.length > 0 ? { requirements: { create: cleanReqs } } : {}),
        ...(cleanProcs.length > 0 ? { procedures: { create: cleanProcs } } : {}),
      },
    });

    // Attach selected forms from Formulir & Dokumen
    if (Array.isArray(formIds) && formIds.length > 0) {
      await db.form.updateMany({
        where: { id: { in: formIds } },
        data: { serviceId: created.id },
      });
    }

    const service = await db.service.findUnique({
      where: { id: created.id },
      include: {
        requirements: { orderBy: { orderIndex: 'asc' } },
        procedures: { orderBy: { stepNumber: 'asc' } },
        forms: { orderBy: { code: 'asc' } },
      },
    });

    try {
      revalidatePath('/');
      revalidatePath('/layanan');
      revalidatePath(`/layanan/${created.slug}`);
      revalidatePath('/download');
      revalidatePath('/admin/services');
      revalidatePath('/admin/forms');
    } catch {
      // Ignore in standalone contexts
    }

    return NextResponse.json({ success: true, service });
  } catch (error) {
    console.error('Service create error:', error);
    return NextResponse.json({ error: 'Gagal membuat layanan' }, { status: 500 });
  }
}
