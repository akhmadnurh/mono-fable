import type { NovelJSON, NovelMeta } from "~/lib/schemas/novel";

function languageName(language: NovelMeta["language"]) {
  return language === "en" ? "Inggris" : "Indonesia";
}

function lengthLabel(length: NovelMeta["chapterLength"]) {
  switch (length) {
    case "short":
      return "±800 kata";
    case "long":
      return "±2.500 kata";
    default:
      return "±1.500 kata";
  }
}

export function outlinePrompts(meta: NovelMeta) {
  const language = languageName(meta.language);

  return {
    system: `Anda adalah novelis profesional yang menulis dalam bahasa ${language}. Anda selalu menghasilkan data konsisten, kaya detail, dan mengikuti skema JSON yang diminta tanpa komentar tambahan.`,
    prompt: `Susun kerangka novel lengkap dari konfigurasi berikut.
Premis: ${meta.premise}
Genre: ${meta.genre}
Gaya penulisan: ${meta.style}
Jumlah bab: ${meta.chapterCount}
Panjang tiap bab: ${lengthLabel(meta.chapterLength)}
Bahasa: ${language}

Tugas:
1. Tentukan judul novel yang kuat dan orisinal.
2. Tulis sinopsis 120-200 kata yang menjual inti cerita tanpa membocorkan akhir.
3. Susun story bible: minimal 3 karakter (utama dan pendukung) dengan nama, peran, dan deskripsi; latar dunia; serta catatan konsistensi (aturan dunia, rahasia, motif).
4. Susun outline tepat ${meta.chapterCount} bab bernomor 1..${meta.chapterCount}. Tiap bab punya judul dan ringkasan 2-3 kalimat. Pastikan alur memiliki awal, konflik yang meningkat, klimaks, dan resolusi.`,
  };
}

export function chapterPrompts(novel: NovelJSON, chapterNumber: number) {
  const language = languageName(novel.meta.language);
  const outline = novel.outline.find((item) => item.number === chapterNumber);

  const previousSummaries = novel.chapters
    .filter(
      (chapter) => chapter.status === "done" && chapter.number < chapterNumber,
    )
    .sort((a, b) => a.number - b.number)
    .slice(-5)
    .map(
      (chapter) =>
        `Bab ${chapter.number} (${chapter.title}): ${chapter.summary}`,
    )
    .join("\n");

  return {
    system: `Anda adalah novelis profesional yang menulis dalam bahasa ${language}. Tulis prosa imersif dengan konsistensi karakter dan latar. Ikuti skema JSON.`,
    prompt: `Lanjutkan novel berjudul "${novel.title}".
Genre: ${novel.meta.genre} · Gaya: ${novel.meta.style} · Bahasa: ${language}

STORY BIBLE:
${JSON.stringify(novel.storyBible, null, 2)}

OUTLINE LENGKAP:
${novel.outline
  .map((item) => `${item.number}. ${item.title} — ${item.summary}`)
  .join("\n")}

RINGKASAN BAB SEBELUMNYA:
${previousSummaries || "(ini bab pertama)"}

TUGAS: Tulis BAB ${chapterNumber}: "${outline?.title ?? `Bab ${chapterNumber}`}".
Fokus bab: ${outline?.summary ?? "lanjutkan alur sesuai outline."}
Target panjang: ${lengthLabel(novel.meta.chapterLength)}.

Hasilkan 6-12 paragraf prosa (tanpa label "Paragraf"), dengan dialog bila mengalir alami. Jaga konsistensi nama, latar, dan aturan dunia. Isi field "title" hanya dengan judul bab (tanpa awalan "Bab N —"). Isi field "summary" dengan ringkasan 2-3 kalimat bab ini untuk konteks bab berikutnya.`,
  };
}

export function regeneratePrompts(
  novel: NovelJSON,
  chapterNumber: number,
  instruction: string,
) {
  const language = languageName(novel.meta.language);
  const outline = novel.outline.find((item) => item.number === chapterNumber);
  const current = novel.chapters.find(
    (chapter) => chapter.number === chapterNumber,
  );

  return {
    system: `Anda adalah novelis profesional yang menulis dalam bahasa ${language}. Anda menulis ulang bab dengan mempertahankan kontinuitas cerita. Ikuti skema JSON.`,
    prompt: `Tulis ulang BAB ${chapterNumber} dari novel "${novel.title}" (${novel.meta.genre}, gaya ${novel.meta.style}).

STORY BIBLE:
${JSON.stringify(novel.storyBible, null, 2)}

OUTLINE BAB ${chapterNumber}:
${outline ? `${outline.title} — ${outline.summary}` : "sesuai alur cerita"}

VERSI SAAT INI:
${current?.paragraphs.join("\n\n") ?? "(belum ada)"}

INSTRUKSI TAMBAHAN DARI PENULIS: ${instruction}

Tulis ulang bab dengan alur besar yang tetap selaras, tetapi terapkan instruksi di atas secara jelas. Pertahankan konsistensi nama dan latar. Hasilkan 6-12 paragraf prosa, isi "title" tanpa awalan "Bab N —", dan isi "summary" 2-3 kalimat yang merangkum versi baru.`,
  };
}
