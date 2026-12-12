import { Link } from "react-router";
import { BookCover } from "~/components/cover/BookCover";
import type { CoverConfig } from "~/lib/schemas/novel";

type BookCardProps = {
  to: string;
  title: string;
  cover: CoverConfig;
  genre?: string;
  meta?: string;
  badge?: string;
};

export function BookCard({
  to,
  title,
  cover,
  genre,
  meta,
  badge,
}: BookCardProps) {
  return (
    <Link to={to} className="group block">
      <div className="transition-transform duration-200 group-hover:-translate-y-1">
        <BookCover cover={cover} title={title} genre={genre} size="md" />
      </div>
      <div className="mt-3 space-y-1">
        <p className="line-clamp-1 font-medium leading-snug">{title}</p>
        <p className="text-xs text-muted-foreground">
          {badge ?? meta ?? genre ?? "Novel"}
        </p>
      </div>
    </Link>
  );
}
