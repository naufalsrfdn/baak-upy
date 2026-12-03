import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Memulai pembersihan database...');
  
  // Hapus seluruh catatan buku tamu
  const deletedGuests = await prisma.guestVisit.deleteMany();
  console.log(`✓ Data buku tamu dibersihkan: ${deletedGuests.count} baris dihapus.`);

  console.log('Database buku tamu sekarang bersih dan siap digunakan (fresh state).');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
