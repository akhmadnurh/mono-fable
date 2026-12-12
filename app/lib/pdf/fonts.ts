// Font standar PDF (built-in, tanpa unduhan) — aman untuk dokumen panjang.
export type PdfFontChoice = "serif" | "sans";

export const PDF_FONTS: Record<
  PdfFontChoice,
  { normal: string; bold: string; italic: string }
> = {
  serif: {
    normal: "Times-Roman",
    bold: "Times-Bold",
    italic: "Times-Italic",
  },
  sans: {
    normal: "Helvetica",
    bold: "Helvetica-Bold",
    italic: "Helvetica-Oblique",
  },
};

export const PAGE_SIZES = {
  A5: { width: 419.5, height: 595.3 },
  A4: { width: 595.3, height: 841.9 },
} as const;
