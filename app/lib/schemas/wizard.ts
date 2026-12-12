import { z } from "zod";

export const GENRES = [
  "Fantasi",
  "Fiksi Ilmiah",
  "Thriller",
  "Romansa",
  "Misteri",
  "Komedi",
  "Drama",
  "Petualangan",
  "Horor",
] as const;

export const WRITING_STYLES = [
  { value: "puitis", label: "Puitis & liris" },
  { value: "ringan", label: "Ringan / light novel" },
  { value: "thriller", label: "Thriller gelap" },
  { value: "komedi", label: "Komedi" },
  { value: "epik", label: "Epik & megah" },
  { value: "hangat", label: "Sederhana & hangat" },
] as const;

export const CHAPTER_LENGTHS = [
  { value: "short", label: "Pendek (±800 kata)" },
  { value: "medium", label: "Sedang (±1.500 kata)" },
  { value: "long", label: "Panjang (±2.500 kata)" },
] as const;

export const StepConfigSchema = z.object({
  premise: z
    .string()
    .trim()
    .min(10, "Premis minimal 10 karakter.")
    .max(2000, "Premis terlalu panjang."),
  genre: z.enum(GENRES),
  style: z.enum(["puitis", "ringan", "thriller", "komedi", "epik", "hangat"]),
  chapterCount: z.coerce.number().int().min(3).max(20),
  chapterLength: z.enum(["short", "medium", "long"]),
  language: z.enum(["id", "en"]).default("id"),
});

export type StepConfig = z.infer<typeof StepConfigSchema>;
