import { toPng } from "html-to-image";

// Snapshot cover DOM (HTML/CSS + SVG) menjadi PNG untuk halaman pertama PDF.
export async function snapshotCover(element: HTMLElement): Promise<string> {
  return toPng(element, {
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: "#ffffff",
  });
}
