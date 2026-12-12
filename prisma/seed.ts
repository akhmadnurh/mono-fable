import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "../app/generated/prisma/client";

try {
  process.loadEnvFile();
} catch {
  // production: env disediakan platform
}

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const email = process.env.ADMIN_EMAIL ?? "admin@monofable.local";
  const password = process.env.ADMIN_PASSWORD ?? "admin12345";
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.upsert({
    where: { email },
    update: { role: Role.ADMIN, novelQuota: -1, passwordHash },
    create: { email, passwordHash, role: Role.ADMIN, novelQuota: -1 },
  });

  console.log(`Admin siap: ${email}`);
}

main().finally(() => prisma.$disconnect());
