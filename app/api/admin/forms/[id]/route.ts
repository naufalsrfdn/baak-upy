import { NextResponse } from 'next/server';
import db from '@/lib/db/prisma';
import { TargetGroup } from '@prisma/client';
import { getSession } from '@/lib/auth/session';
import { formSchema } from '@/lib/validation/schemas';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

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

    const updated = await db.form.update({
      where: { id },
      data: {
        code: code || null,
        title,
        description,
        targetAudience: targetAudience as TargetGroup,
        fileUrl: fileUrl || null,
        externalUrl: externalUrl || null,
        instructions: instructions || null,
        serviceId: serviceId || null,
      },
    });

    return NextResponse.json({ success: true, form: updated });
  } catch (error) {
    console.error('Update form error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui formulir' }, { status: 500 });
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
    await db.form.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Formulir berhasil dihapus' });
  } catch (error) {
    console.error('Delete form error:', error);
    return NextResponse.json({ error: 'Gagal menghapus formulir' }, { status: 500 });
  }
}
