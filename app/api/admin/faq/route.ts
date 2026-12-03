import { NextResponse } from 'next/server';
import db from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/session';
import { faqSchema } from '@/lib/validation/schemas';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const faqs = await db.fAQ.findMany({
    orderBy: { orderIndex: 'asc' },
  });

  return NextResponse.json({ faqs });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const result = faqSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validasi gagal', details: result.error.format() },
        { status: 400 }
      );
    }

    const { question, answer, category, orderIndex } = result.data;

    const count = await db.fAQ.count();

    const faq = await db.fAQ.create({
      data: {
        question,
        answer,
        category,
        orderIndex: orderIndex !== undefined ? orderIndex : count + 1,
      },
    });

    return NextResponse.json({ success: true, faq });
  } catch (error) {
    console.error('Create FAQ error:', error);
    return NextResponse.json({ error: 'Gagal membuat FAQ' }, { status: 500 });
  }
}
