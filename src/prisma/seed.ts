import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

// Catatan: Jika menggunakan Prisma v7, sesuaikan instansiasi prisma seperti di lib/prisma.ts
const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10);

  const superAdmin = await prisma.user.upsert({
    where: { email: "superadmin@garudajuara.com" },
    update: {},
    create: {
      name: "Super Admin Garuda",
      email: "superadmin@garudajuara.com",
      password: hashedPassword,
      role: "SUPER_ADMIN",
      isVerified: true,
    },
  });

  console.log("User Super Admin berhasil dibuat:", superAdmin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
  