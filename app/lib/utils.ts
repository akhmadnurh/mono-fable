import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  const slug = input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug.slice(0, 80) || "novel";
}

export function adminContactMessage(email: string): string {
  return `Halo Admin MonoFable, kuota generate novel saya sudah habis. Mohon bantuan penambahan kuota untuk akun: ${email}`;
}

export function cleanChapterTitle(title: string): string {
  const cleaned = title.replace(/^\s*bab\s*\d+\s*[—–:-]\s*/i, "").trim();
  return cleaned || title.trim();
}

export function withText(url: string, text: string): string {
  if (!url) return "";
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}text=${encodeURIComponent(text)}`;
}
