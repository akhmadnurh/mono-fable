import { Link, useLocation } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

type PaginationProps = {
  page: number;
  pageCount: number;
  paramName?: string;
  className?: string;
};

function pageWindow(page: number, pageCount: number): (number | "ellipsis")[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const wanted = new Set<number>([1, pageCount, page - 1, page, page + 1]);

  const pages = [...wanted]
    .filter((value) => value >= 1 && value <= pageCount)
    .sort((a, b) => a - b);

  const result: (number | "ellipsis")[] = [];
  pages.forEach((value, index) => {
    const previous = pages[index - 1];
    if (previous !== undefined && value - previous > 1) result.push("ellipsis");
    result.push(value);
  });
  return result;
}

export function Pagination({
  page,
  pageCount,
  paramName = "page",
  className,
}: PaginationProps) {
  const location = useLocation();

  if (pageCount <= 1) return null;

  function href(target: number) {
    const params = new URLSearchParams(location.search);
    if (target <= 1) params.delete(paramName);
    else params.set(paramName, String(target));
    const query = params.toString();
    return `${location.pathname}${query ? `?${query}` : ""}${location.hash}`;
  }

  return (
    <nav
      aria-label="Navigasi halaman"
      className={cn(
        "flex items-center justify-between gap-3 border-t pt-5",
        className,
      )}
    >
      {page > 1 ? (
        <Button asChild variant="outline" size="sm" className="min-h-11">
          <Link to={href(page - 1)} aria-label="Halaman sebelumnya">
            <ChevronLeft className="size-4" />
            <span className="hidden sm:inline">Sebelumnya</span>
          </Link>
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="min-h-11"
          disabled
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft className="size-4" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </Button>
      )}

      <span className="text-sm text-muted-foreground sm:hidden">
        Halaman {page} dari {pageCount}
      </span>

      <div className="hidden items-center gap-1 sm:flex">
        {pageWindow(page, pageCount).map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              className="px-1 text-sm text-muted-foreground"
            >
              …
            </span>
          ) : (
            <Button
              key={item}
              asChild
              variant={item === page ? "default" : "ghost"}
              size="sm"
              className="min-w-9"
            >
              <Link
                to={href(item)}
                aria-current={item === page ? "page" : undefined}
              >
                {item}
              </Link>
            </Button>
          ),
        )}
      </div>

      {page < pageCount ? (
        <Button asChild variant="outline" size="sm" className="min-h-11">
          <Link to={href(page + 1)} aria-label="Halaman berikutnya">
            <span className="hidden sm:inline">Berikutnya</span>
            <ChevronRight className="size-4" />
          </Link>
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="min-h-11"
          disabled
          aria-label="Halaman berikutnya"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <ChevronRight className="size-4" />
        </Button>
      )}
    </nav>
  );
}
