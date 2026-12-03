import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Tidak ada berkas yang dipilih' }, { status: 400 });
    }

    // Limit size to 25 MB
    const maxSizeBytes = 25 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return NextResponse.json(
        { error: 'Ukuran berkas melebihi batas maksimal 25 MB' },
        { status: 400 }
      );
    }

    // Allowed extensions
    const allowedExtensions = ['.pdf', '.docx', '.doc', '.xlsx', '.xls', '.pptx', '.jpg', '.jpeg', '.png', '.svg', '.webp'];
    const originalExt = path.extname(file.name).toLowerCase();

    if (!allowedExtensions.includes(originalExt)) {
      return NextResponse.json(
        { error: `Tipe berkas tidak didukung. Harap unggah dokumen (${allowedExtensions.join(', ')})` },
        { status: 400 }
      );
    }

    // Target directory: public/documents/uploads/
    const uploadDir = path.join(process.cwd(), 'public', 'documents', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Sanitize filename
    const baseName = path
      .basename(file.name, originalExt)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '_');
    const timestamp = Date.now();
    const finalFileName = `${baseName}_${timestamp}${originalExt}`;
    const filePath = path.join(uploadDir, finalFileName);

    // Save buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(filePath, buffer);

    // Format human readable size
    const sizeKB = (file.size / 1024).toFixed(1);
    const formattedSize = file.size > 1024 * 1024 
      ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      : `${sizeKB} KB`;

    const publicUrl = `/documents/uploads/${finalFileName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: file.name,
      fileSize: formattedSize,
    });
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json(
      { error: 'Gagal mengunggah berkas dokumen ke server' },
      { status: 500 }
    );
  }
}
