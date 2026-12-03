import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import db from '@/lib/db/prisma';
import { createSession } from '@/lib/auth/session';
import { loginSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Input tidak valid', details: result.error.format() },
        { status: 400 }
      );
    }

    const { username, password } = result.data;

    // Search by email or username (matches "baak" to "baak@upy.ac.id" or direct email)
    const cleanUsername = username.trim().toLowerCase();
    let user = await db.user.findFirst({
      where: {
        OR: [
          { email: cleanUsername },
          { email: `${cleanUsername}@upy.ac.id` },
          { email: { startsWith: `${cleanUsername}@` } },
        ],
      },
    });

    // Auto-sync default admin account if logging in with official BAAK credentials
    if (
      (cleanUsername === 'baak@upy.ac.id' || cleanUsername === 'baak') &&
      password === 'UPYartapage'
    ) {
      const passwordHash = await bcrypt.hash('UPYartapage', 10);
      if (user) {
        user = await db.user.update({
          where: { id: user.id },
          data: {
            email: 'baak@upy.ac.id',
            passwordHash,
          },
        });
      } else {
        const legacyAdmin = await db.user.findFirst({
          where: { email: 'admin@upy.ac.id' },
        });
        if (legacyAdmin) {
          user = await db.user.update({
            where: { id: legacyAdmin.id },
            data: {
              email: 'baak@upy.ac.id',
              passwordHash,
            },
          });
        } else {
          user = await db.user.create({
            data: {
              name: 'Administrator BAAK UPY',
              email: 'baak@upy.ac.id',
              passwordHash,
              role: 'SUPERADMIN',
            },
          });
        }
      }
    }

    if (!user) {
      return NextResponse.json(
        { error: 'Email atau password tidak cocok.' },
        { status: 401 }
      );
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Email atau password tidak cocok.' },
        { status: 401 }
      );
    }

    // Create secure httpOnly session
    await createSession(user.id, user.name, user.email, user.role);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan sistem saat otentikasi.' },
      { status: 500 }
    );
  }
}
