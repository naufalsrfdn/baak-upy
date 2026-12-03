import { PrismaClient, GuestStatus } from '@prisma/client';

const prisma = new PrismaClient() as any;

async function main() {
  console.log('--- Pembersihan Buku Tamu BAAK UPY ---');
  await prisma.guestVisit.deleteMany();
  console.log('✓ Seluruh data buku tamu telah dibersihkan (kosong/fresh).');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
