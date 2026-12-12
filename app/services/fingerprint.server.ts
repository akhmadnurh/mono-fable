import { prisma } from "~/lib/db.server";

// Satu device boleh punya banyak akun, tetapi hanya akun pertama yang dapat kuota.
export async function isDeviceSeen(
  deviceId: string | undefined | null,
): Promise<boolean> {
  if (!deviceId) return false;
  const found = await prisma.user.findFirst({
    where: { deviceId },
    select: { id: true },
  });
  return found !== null;
}
