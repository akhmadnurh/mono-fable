import { Prisma } from "~/generated/prisma/client";
import { prisma } from "~/lib/db.server";
import { NovelJSONSchema, type NovelJSON } from "~/lib/schemas/novel";
import { slugify } from "~/lib/utils";

const toJson = (value: NovelJSON) => value as unknown as Prisma.InputJsonValue;

export type PageRange = { skip: number; take: number };

export async function listNovelsByUser(userId: string, range: PageRange) {
  const where = { userId };
  const [items, total] = await prisma.$transaction([
    prisma.novel.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: range.skip,
      take: range.take,
    }),
    prisma.novel.count({ where }),
  ]);
  return { items, total };
}

export async function listPublicNovels(range: PageRange) {
  const where = { isPublic: true };
  const [items, total] = await prisma.$transaction([
    prisma.novel.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: range.skip,
      take: range.take,
      select: {
        id: true,
        title: true,
        slug: true,
        data: true,
        createdAt: true,
      },
    }),
    prisma.novel.count({ where }),
  ]);
  return { items, total };
}

export async function getPublicNovelBySlug(slug: string) {
  return prisma.novel.findFirst({ where: { slug, isPublic: true } });
}

export async function getNovelForUser(
  novelId: string,
  user: { id: string; role: string },
) {
  const novel = await prisma.novel.findUnique({ where: { id: novelId } });
  if (!novel) return null;
  if (novel.userId !== user.id && user.role !== "ADMIN") return null;
  return novel;
}

export async function createDraftNovel(
  userId: string,
  data: NovelJSON,
  status: "DRAFT" | "OUTLINING" = "DRAFT",
) {
  return prisma.novel.create({
    data: {
      userId,
      title: data.title,
      status,
      data: toJson(data),
    },
  });
}

export async function saveNovelJSON(novelId: string, data: NovelJSON) {
  return prisma.novel.update({
    where: { id: novelId },
    data: { title: data.title, data: toJson(data) },
  });
}

export async function updateNovelStatus(
  novelId: string,
  status: "OUTLINING" | "DRAFT" | "GENERATING" | "PAUSED" | "COMPLETED",
) {
  return prisma.novel.update({ where: { id: novelId }, data: { status } });
}

export async function tryConsumeRegen(
  novelId: string,
  max: number,
): Promise<boolean> {
  const result = await prisma.novel.updateMany({
    where: { id: novelId, regenUsed: { lt: max } },
    data: { regenUsed: { increment: 1 } },
  });
  return result.count > 0;
}

export async function setNovelPublic(novelId: string, isPublic: boolean) {
  const novel = await prisma.novel.findUnique({ where: { id: novelId } });
  if (!novel) return null;

  let slug = novel.slug;
  if (isPublic && !slug) {
    slug = `${slugify(novel.title)}-${novel.id.slice(-6)}`;
  }

  return prisma.novel.update({
    where: { id: novelId },
    data: { isPublic, slug: isPublic ? slug : novel.slug },
  });
}

export async function deleteNovel(novelId: string) {
  return prisma.novel.delete({ where: { id: novelId } });
}

export async function remixNovel(userId: string, sourceId: string) {
  const source = await prisma.novel.findUnique({ where: { id: sourceId } });
  if (!source) return null;

  const data = NovelJSONSchema.parse(source.data);
  const remixed: NovelJSON = {
    ...data,
    title: `${data.title} — Remix`,
    chapters: data.chapters.map((chapter) => ({
      ...chapter,
      status: "pending" as const,
      paragraphs: [],
      summary: "",
    })),
  };

  return prisma.novel.create({
    data: {
      userId,
      title: remixed.title,
      status: "DRAFT",
      data: toJson(remixed),
    },
  });
}

export async function getUserById(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true },
  });
}

export async function listUsers(search: string, range: PageRange) {
  const where = search
    ? { email: { contains: search, mode: "insensitive" as const } }
    : undefined;

  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: range.skip,
      take: range.take,
      select: {
        id: true,
        email: true,
        role: true,
        novelQuota: true,
        createdAt: true,
        _count: { select: { novels: true } },
      },
    }),
    prisma.user.count({ where }),
  ]);
  return { items, total };
}

export async function listAllNovels(search: string, range: PageRange) {
  const where = search
    ? { title: { contains: search, mode: "insensitive" as const } }
    : undefined;

  const [items, total] = await prisma.$transaction([
    prisma.novel.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: range.skip,
      take: range.take,
      select: {
        id: true,
        title: true,
        status: true,
        isPublic: true,
        slug: true,
        createdAt: true,
      },
    }),
    prisma.novel.count({ where }),
  ]);
  return { items, total };
}
