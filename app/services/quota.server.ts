import { prisma } from "~/lib/db.server";

// Potong 1 kuota secara atomik. Mengembalikan false jika kuota habis / kalah race.
export async function consumeNovelQuota(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { novelQuota: true },
  });
  if (!user) return false;
  if (user.novelQuota === -1) return true; // ADMIN unlimited

  const result = await prisma.user.updateMany({
    where: { id: userId, novelQuota: { gt: 0 } },
    data: { novelQuota: { decrement: 1 } },
  });
  return result.count > 0;
}

export async function hasQuotaLeft(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { novelQuota: true },
  });
  return Boolean(user && (user.novelQuota === -1 || user.novelQuota > 0));
}

export async function addUserQuota(userId: string, amount: number) {
  return prisma.user.update({
    where: { id: userId },
    data: { novelQuota: { increment: amount } },
  });
}

export async function setUnlimitedQuota(userId: string) {
  return prisma.user.update({
    where: { id: userId },
    data: { novelQuota: -1 },
  });
}
