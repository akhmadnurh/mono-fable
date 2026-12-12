import { useNavigate } from "react-router";
import { useState } from "react";
import type { FormEvent } from "react";
import { BookCard } from "~/components/common/book-card";
import { BookCover } from "~/components/cover/BookCover";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Pagination } from "~/components/ui/pagination";
import { LIST_PAGE_SIZE, pageInfo, parsePage } from "~/lib/pagination";
import { NovelJSONSchema, type CoverConfig } from "~/lib/schemas/novel";
import { listPublicNovels } from "~/services/novel.server";
import { getUser } from "~/services/auth.server";

type PublicNovelRow = Awaited<
  ReturnType<typeof listPublicNovels>
>["items"][number];

function toSample(row: PublicNovelRow) {
  const parsed = NovelJSONSchema.safeParse(row.data);
  if (!parsed.success || !row.slug) return null;
  const novel = parsed.data;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    genre: novel.meta.genre,
    cover: novel.cover,
    synopsis: novel.synopsis,
    chapterCount: novel.chapters.filter((c) => c.status === "done").length,
  };
}

export async function loader({ request }: { request: Request }) {
  const user = await getUser(request);
  const url = new URL(request.url);
  const range = parsePage(url.searchParams, LIST_PAGE_SIZE);

  const [heroData, shelfData] = await Promise.all([
    listPublicNovels({ skip: 0, take: 2 }),
    listPublicNovels(range),
  ]);

  const heroCovers = heroData.items
    .map(toSample)
    .filter((sample) => sample !== null);
  const samples = shelfData.items
    .map(toSample)
    .filter((sample) => sample !== null);

  return {
    loggedIn: Boolean(user),
    samples,
    heroCovers,
    page: pageInfo(shelfData.total, range),
  };
}

const fallbackCovers: { cover: CoverConfig; title: string; genre: string }[] = [
  {
    title: "The Library of Lost Days",
    genre: "Fantasi",
    cover: { preset: "fantasy-arcane", palette: "emerald-gold" },
  },
  {
    title: "Ashes of the Ninth Moon",
    genre: "Thriller",
    cover: { preset: "thriller-noir", palette: "noir-red" },
  },
];

const steps = [
  {
    title: "Tentukan premis dan gaya",
    body: "Pilih genre, gaya penulisan, jumlah bab, dan panjang tiap bab. Satu premis kuat sudah cukup.",
  },
  {
    title: "Setujui kerangkanya",
    body: "AI menyusun judul, sinopsis, karakter, dan alur cerita. Semuanya bisa kamu ubah sebelum bab ditulis.",
  },
  {
    title: "Biarkan ceritanya mengalir",
    body: "Bab ditulis berurutan dengan alur yang konsisten. Selesai? Unduh bukunya dalam ukuran A5 atau A4.",
  },
];

export default function LandingPage({
  loaderData,
}: {
  loaderData: Awaited<ReturnType<typeof loader>>;
}) {
  const { loggedIn, samples, heroCovers, page } = loaderData;

  return (
    <div>
      <Hero loggedIn={loggedIn} heroCovers={heroCovers} />
      <HowItWorks />
      <SampleShelf samples={samples} page={page} />
      <FinalCta loggedIn={loggedIn} />
    </div>
  );
}

function Hero({
  loggedIn,
  heroCovers,
}: {
  loggedIn: boolean;
  heroCovers: Awaited<ReturnType<typeof loader>>["heroCovers"];
}) {
  const navigate = useNavigate();
  const [premise, setPremise] = useState("");
  const [error, setError] = useState("");

  const covers = [
    ...heroCovers.map((sample) => ({
      cover: sample.cover,
      title: sample.title,
      genre: sample.genre,
    })),
    ...fallbackCovers,
  ].slice(0, 2);

  function submit(event: FormEvent) {
    event.preventDefault();
    const text = premise.trim();
    if (text.length < 10) {
      setError("Tulis premis minimal 10 karakter.");
      return;
    }
    setError("");
    try {
      sessionStorage.setItem("monofable:premise", text);
    } catch {
      // sessionStorage tidak tersedia — premis tetap dibawa lewat query.
    }
    navigate(
      loggedIn
        ? "/create"
        : `/register?premise=${encodeURIComponent(text.slice(0, 300))}`,
    );
  }

  return (
    <section className="mx-auto grid w-full max-w-7xl gap-10 px-4 pb-14 pt-12 md:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-brand">
          MonoFable Studio
        </p>
        <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl md:text-6xl">
          Ceritakan idenya.
          <br />
          Biarkan jadi novel.
        </h1>
        <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-muted-foreground">
          Tulis satu premis, lalu ikuti ceritanya tumbuh bab demi bab. Setiap
          novel bisa langsung kamu unduh sebagai buku siap baca.
        </p>

        <form onSubmit={submit} className="mt-8">
          <label htmlFor="premise" className="sr-only">
            Premis cerita
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              id="premise"
              value={premise}
              onChange={(event) => setPremise(event.target.value)}
              className="h-12 bg-card text-base"
              placeholder="Seorang pustakawan menemukan buku yang menulis ulang masa lalu…"
            />
            <Button type="submit" size="lg" className="h-12 shrink-0 px-6">
              Buat Novel
            </Button>
          </div>
          {error ? (
            <p className="mt-2 text-xs text-brand">{error}</p>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">
              Gratis 2 novel baru. Karyamu tersimpan dan bisa diunduh kapan
              saja.
            </p>
          )}
        </form>
      </div>

      <div className="relative mx-auto w-full max-w-sm lg:max-w-none lg:pl-10">
        <div className="relative w-3/4 rotate-2 shadow-xl">
          <BookCover
            cover={covers[0].cover}
            title={covers[0].title}
            genre={covers[0].genre}
            size="lg"
          />
        </div>
        <div className="absolute left-[36%] top-[16%] w-2/3 -rotate-3 shadow-2xl">
          <BookCover
            cover={covers[1].cover}
            title={covers[1].title}
            genre={covers[1].genre}
            size="md"
          />
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="border-t">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight">
            Tiga langkah menuju buku pertamamu.
          </h2>
          <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-muted-foreground">
            Tanpa formulir panjang. Kamu tetap pegang kendali — mulai dari
            kerangka, bab, sampai tampilan bukunya.
          </p>
        </div>
        <ol className="divide-y border-y">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-5 py-5">
              <span className="w-8 font-display text-2xl font-semibold text-brand">
                0{index + 1}
              </span>
              <div>
                <p className="font-medium">{step.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function SampleShelf({
  samples,
  page,
}: {
  samples: Awaited<ReturnType<typeof loader>>["samples"];
  page: Awaited<ReturnType<typeof loader>>["page"];
}) {
  return (
    <section id="rak" className="border-t bg-card/70">
      <div className="mx-auto w-full max-w-7xl px-4 py-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight">
              Rak buku sample
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Contoh karya pembaca lain — baca langsung dan unduh PDF-nya, tanpa
              perlu masuk.
            </p>
          </div>
        </div>

        {samples.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {samples.map((sample) => (
              <BookCard
                key={sample.id}
                to={`/sample/${sample.slug}`}
                title={sample.title}
                cover={sample.cover}
                genre={sample.genre}
                badge={`${sample.chapterCount} bab · Sample`}
              />
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
            Rak sample masih kosong. Nanti karya pilihan akan tampil di sini.
          </p>
        )}

        <Pagination
          page={page.page}
          pageCount={page.pageCount}
          className="mt-10"
        />
      </div>
    </section>
  );
}

function FinalCta({ loggedIn }: { loggedIn: boolean }) {
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight">
            Novel pertamamu dimulai dari satu paragraf.
          </h2>
          <p className="mt-2 max-w-[52ch] text-sm opacity-80">
            Mulai gratis. Hasilnya: buku utuh yang siap kamu bagikan.
          </p>
        </div>
        <Button asChild size="lg" variant="secondary" className="shrink-0">
          <a href={loggedIn ? "/create" : "/register"}>
            {loggedIn ? "Lanjut ke studio" : "Mulai gratis"}
          </a>
        </Button>
      </div>
    </section>
  );
}
