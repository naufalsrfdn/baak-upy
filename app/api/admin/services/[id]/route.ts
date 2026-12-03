import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import db from '@/lib/db/prisma';
import { TargetGroup } from '@prisma/client';
import { getSession } from '@/lib/auth/session';
import { serviceSchema } from '@/lib/validation/schemas';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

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
      requirements,
      procedures,
      formIds,
    } = result.data;

    // Replace requirements and procedures if provided
    if (Array.isArray(requirements)) {
      await db.serviceRequirement.deleteMany({ where: { serviceId: id } });
      const cleanReqs = requirements
        .filter((r) => r.title && r.title.trim())
        .map((r, idx) => ({
          serviceId: id,
          title: r.title.trim(),
          description: r.description?.trim() || null,
          orderIndex: idx + 1,
        }));
      if (cleanReqs.length > 0) {
        await db.serviceRequirement.createMany({ data: cleanReqs });
      }
    }

    if (Array.isArray(procedures)) {
      await db.serviceProcedure.deleteMany({ where: { serviceId: id } });
      const cleanProcs = procedures
        .filter((p) => p.title && p.title.trim())
        .map((p, idx) => ({
          serviceId: id,
          stepNumber: idx + 1,
          title: p.title.trim(),
          description: p.description?.trim() || null,
        }));
      if (cleanProcs.length > 0) {
        await db.serviceProcedure.createMany({ data: cleanProcs });
      }
    }

    // Sync related forms from Formulir & Dokumen
    if (Array.isArray(formIds)) {
      await db.form.updateMany({
        where: {
          serviceId: id,
          ...(formIds.length > 0 ? { id: { notIn: formIds } } : {}),
        },
        data: { serviceId: null },
      });

      if (formIds.length > 0) {
        await db.form.updateMany({
          where: { id: { in: formIds } },
          data: { serviceId: id },
        });
      }
    }

    const updated = await db.service.update({
      where: { id },
      data: {
        title: title.trim(),
        category,
        targetGroup: targetGroup as TargetGroup,
        summary: summary.trim(),
        description: description.trim(),
        processingTime: processingTime || '1-3 Hari Kerja',
        cost: cost || 'Gratis',
        externalFormUrl: externalFormUrl?.trim() || null,
      },
      include: {
        requirements: { orderBy: { orderIndex: 'asc' } },
        procedures: { orderBy: { stepNumber: 'asc' } },
        forms: { orderBy: { code: 'asc' } },
      },
    });

    try {
      revalidatePath('/');
      revalidatePath('/layanan');
      revalidatePath(`/layanan/${updated.slug}`);
      revalidatePath('/download');
      revalidatePath('/admin/services');
      revalidatePath('/admin/forms');
    } catch {
      // Ignore in standalone contexts
    }

    return NextResponse.json({ success: true, service: updated });
  } catch (error) {
    console.error('Update service error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui layanan' }, { status: 500 });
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

  const { id } = await params;

  try {
    const deleted = await db.service.delete({
      where: { id },
    });

    try {
      revalidatePath('/');
      revalidatePath('/layanan');
      revalidatePath(`/layanan/${deleted.slug}`);
      revalidatePath('/download');
      revalidatePath('/admin/services');
      revalidatePath('/admin/forms');
    } catch {
      // Ignore in standalone contexts
    }

    return NextResponse.json({ success: true, message: 'Layanan berhasil dihapus' });
  } catch (error) {
    console.error('Delete service error:', error);
    return NextResponse.json({ error: 'Gagal menghapus layanan' }, { status: 500 });
  }
}
