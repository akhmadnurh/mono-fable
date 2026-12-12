import { cn } from "~/lib/utils";
import type { CoverConfig } from "~/lib/schemas/novel";
import { findPreset, type CoverColors } from "./presets";

function isDark(hex: string) {
  const value = hex.replace("#", "");
  if (value.length !== 6) return true;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.6;
}

type BookCoverProps = {
  cover: CoverConfig;
  title: string;
  genre?: string;
  author?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
};

export function BookCover({
  cover,
  title,
  genre,
  author,
  className,
  size = "md",
}: BookCoverProps) {
  const preset = findPreset(cover.preset);
  const palette =
    preset.palettes.find((item) => item.id === cover.palette) ??
    preset.palettes[0];
  const colors: CoverColors = cover.customColors ?? palette.colors;

  const text = isDark(colors.primary) ? "#f4efe6" : "#1b1a18";
  const { Pattern } = preset;

  const titleSize =
    size === "sm"
      ? "text-lg sm:text-xl"
      : size === "lg"
        ? "text-3xl sm:text-4xl"
        : "text-2xl sm:text-3xl";

  return (
    <div
      className={cn(
        "relative aspect-[2/3] w-full overflow-hidden rounded-md shadow-sm ring-1 ring-black/10",
        className,
      )}
      style={{ backgroundColor: colors.primary }}
    >
      {cover.backgroundImageUrl ? (
        <img
          src={cover.backgroundImageUrl}
          alt=""
          crossOrigin="anonymous"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
      ) : null}

      <Pattern colors={colors} className="absolute inset-0 h-full w-full" />

      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/0 to-black/10" />

      <div className="absolute inset-y-0 left-0 w-1.5 bg-black/25" />

      <div
        className={cn(
          "relative flex h-full flex-col justify-between",
          size === "sm" ? "p-3 sm:p-4" : "p-5 sm:p-6",
        )}
        style={{ color: text }}
      >
        <p className="text-[10px] uppercase tracking-[0.22em] opacity-70">
          {genre ?? preset.name}
        </p>

        <div>
          <h3
            className={cn(
              "font-display font-semibold leading-tight text-balance",
              titleSize,
            )}
          >
            {cover.titleOverride?.trim() || title}
          </h3>
          <p className="mt-2 text-xs opacity-80">
            {cover.authorName?.trim() || author || "MonoFable"}
          </p>
        </div>
      </div>
    </div>
  );
}
