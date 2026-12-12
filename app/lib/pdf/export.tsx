import type { NovelJSON, PdfPrefs } from "~/lib/schemas/novel";
import { slugify } from "~/lib/utils";
import { snapshotCover } from "./cover-snapshot";

export async function downloadNovelPdf(input: {
  novel: NovelJSON;
  prefs: PdfPrefs;
  coverElement: HTMLElement;
}) {
  const [{ pdf }, { NovelPdfDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./NovelPdfDocument"),
  ]);

  const coverPng = await snapshotCover(input.coverElement);

  const blob = await pdf(
    <NovelPdfDocument
      novel={input.novel}
      prefs={input.prefs}
      coverPng={coverPng}
    />,
  ).toBlob();

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${slugify(input.novel.title)}.pdf`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
