import type { ComponentType } from "react";

export type CoverColors = {
  primary: string;
  secondary: string;
  accent: string;
};

export type Palette = {
  id: string;
  name: string;
  colors: CoverColors;
};

export type CoverPreset = {
  id: string;
  name: string;
  genres: string[];
  palettes: Palette[];
  Pattern: ComponentType<{ colors: CoverColors; className?: string }>;
};

function PatternSvg({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 400 600"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

const FantasyPattern: CoverPreset["Pattern"] = ({ colors, className }) => (
  <PatternSvg className={className}>
    <circle
      cx="200"
      cy="120"
      r="150"
      fill="none"
      stroke={colors.accent}
      strokeOpacity="0.35"
      strokeWidth="1"
    />
    <circle
      cx="200"
      cy="120"
      r="110"
      fill="none"
      stroke={colors.accent}
      strokeOpacity="0.25"
      strokeWidth="1"
    />
    <circle
      cx="200"
      cy="120"
      r="70"
      fill="none"
      stroke={colors.accent}
      strokeOpacity="0.18"
      strokeWidth="1"
    />
    <path
      d="M200 300 L260 420 L200 540 L140 420 Z"
      fill="none"
      stroke={colors.secondary}
      strokeOpacity="0.5"
      strokeWidth="1"
    />
    <path
      d="M40 560 Q200 480 360 560"
      fill="none"
      stroke={colors.accent}
      strokeOpacity="0.3"
      strokeWidth="1"
    />
  </PatternSvg>
);

const ScifiPattern: CoverPreset["Pattern"] = ({ colors, className }) => (
  <PatternSvg className={className}>
    {Array.from({ length: 9 }).map((_, index) => (
      <line
        key={`v-${index}`}
        x1={index * 50}
        y1="0"
        x2={index * 50}
        y2="600"
        stroke={colors.secondary}
        strokeOpacity="0.25"
        strokeWidth="0.6"
      />
    ))}
    {Array.from({ length: 13 }).map((_, index) => (
      <line
        key={`h-${index}`}
        x1="0"
        y1={index * 50}
        x2="400"
        y2={index * 50}
        stroke={colors.secondary}
        strokeOpacity="0.25"
        strokeWidth="0.6"
      />
    ))}
    <circle
      cx="300"
      cy="200"
      r="90"
      fill="none"
      stroke={colors.accent}
      strokeOpacity="0.5"
      strokeWidth="1.5"
    />
    <rect
      x="60"
      y="420"
      width="120"
      height="6"
      fill={colors.accent}
      fillOpacity="0.5"
    />
    <rect
      x="60"
      y="436"
      width="70"
      height="6"
      fill={colors.accent}
      fillOpacity="0.3"
    />
  </PatternSvg>
);

const ThrillerPattern: CoverPreset["Pattern"] = ({ colors, className }) => (
  <PatternSvg className={className}>
    <polygon
      points="0,600 400,180 400,600"
      fill={colors.secondary}
      fillOpacity="0.5"
    />
    <polygon
      points="0,600 240,600 0,340"
      fill={colors.accent}
      fillOpacity="0.25"
    />
    <line
      x1="0"
      y1="180"
      x2="400"
      y2="60"
      stroke={colors.accent}
      strokeOpacity="0.5"
      strokeWidth="1"
    />
  </PatternSvg>
);

const RomancePattern: CoverPreset["Pattern"] = ({ colors, className }) => (
  <PatternSvg className={className}>
    {[
      [60, 90, 34],
      [330, 140, 52],
      [120, 420, 44],
      [290, 480, 30],
      [210, 240, 22],
      [70, 300, 16],
      [340, 360, 20],
    ].map(([cx, cy, r]) => (
      <circle
        key={`${cx}-${cy}`}
        cx={cx}
        cy={cy}
        r={r}
        fill={colors.secondary}
        fillOpacity="0.28"
      />
    ))}
    <path
      d="M0 590 Q120 520 240 570 T400 540"
      fill="none"
      stroke={colors.accent}
      strokeOpacity="0.35"
      strokeWidth="1.5"
    />
  </PatternSvg>
);

const MysteryPattern: CoverPreset["Pattern"] = ({ colors, className }) => (
  <PatternSvg className={className}>
    {[80, 200, 320, 440, 540].map((y, index) => (
      <ellipse
        key={y}
        cx={index % 2 === 0 ? 140 : 280}
        cy={y}
        rx="220"
        ry="52"
        fill={colors.secondary}
        fillOpacity="0.18"
      />
    ))}
    <circle cx="320" cy="120" r="46" fill={colors.accent} fillOpacity="0.5" />
    <circle
      cx="320"
      cy="120"
      r="46"
      fill={colors.primary}
      fillOpacity="0.35"
      transform="translate(22 -14)"
    />
  </PatternSvg>
);

const ComedyPattern: CoverPreset["Pattern"] = ({ colors, className }) => (
  <PatternSvg className={className}>
    <circle cx="90" cy="120" r="70" fill={colors.secondary} fillOpacity="0.6" />
    <rect
      x="230"
      y="80"
      width="120"
      height="120"
      rx="28"
      fill={colors.accent}
      fillOpacity="0.55"
      transform="rotate(12 290 140)"
    />
    <path
      d="M40 460 q60 -70 120 0 t120 0 t120 0"
      fill="none"
      stroke={colors.secondary}
      strokeOpacity="0.5"
      strokeWidth="6"
      strokeLinecap="round"
    />
  </PatternSvg>
);

const LiteraryPattern: CoverPreset["Pattern"] = ({ colors, className }) => (
  <PatternSvg className={className}>
    <line
      x1="40"
      y1="96"
      x2="360"
      y2="96"
      stroke={colors.accent}
      strokeOpacity="0.6"
      strokeWidth="1.5"
    />
    <line
      x1="40"
      y1="106"
      x2="360"
      y2="106"
      stroke={colors.accent}
      strokeOpacity="0.3"
      strokeWidth="0.75"
    />
    <line
      x1="40"
      y1="500"
      x2="360"
      y2="500"
      stroke={colors.accent}
      strokeOpacity="0.5"
      strokeWidth="1"
    />
    <circle cx="200" cy="300" r="5" fill={colors.accent} fillOpacity="0.6" />
  </PatternSvg>
);

export const PRESETS: CoverPreset[] = [
  {
    id: "fantasy-arcane",
    name: "Arcane",
    genres: ["Fantasi", "Petualangan"],
    Pattern: FantasyPattern,
    palettes: [
      {
        id: "emerald-gold",
        name: "Emerald",
        colors: { primary: "#12251f", secondary: "#2c4a3c", accent: "#c9a227" },
      },
      {
        id: "midnight-violet",
        name: "Midnight",
        colors: { primary: "#1c1633", secondary: "#332a55", accent: "#b9a1e6" },
      },
      {
        id: "crimson-relic",
        name: "Relic",
        colors: { primary: "#2a1414", secondary: "#4a2222", accent: "#d9a05b" },
      },
    ],
  },
  {
    id: "scifi-grid",
    name: "Grid",
    genres: ["Fiksi Ilmiah"],
    Pattern: ScifiPattern,
    palettes: [
      {
        id: "deep-space",
        name: "Deep Space",
        colors: { primary: "#0b1220", secondary: "#1d2c47", accent: "#5fd0c5" },
      },
      {
        id: "signal-red",
        name: "Signal",
        colors: { primary: "#140f12", secondary: "#2b1d24", accent: "#e05d4f" },
      },
      {
        id: "steel",
        name: "Steel",
        colors: { primary: "#1a1e22", secondary: "#303943", accent: "#9fb6c9" },
      },
    ],
  },
  {
    id: "thriller-noir",
    name: "Noir",
    genres: ["Thriller", "Horor", "Misteri"],
    Pattern: ThrillerPattern,
    palettes: [
      {
        id: "noir-red",
        name: "Noir",
        colors: { primary: "#0e0d0d", secondary: "#262222", accent: "#b3392e" },
      },
      {
        id: "ash",
        name: "Ash",
        colors: { primary: "#141517", secondary: "#2c2f33", accent: "#c8c2b4" },
      },
      {
        id: "cold-blue",
        name: "Cold",
        colors: { primary: "#0d1318", secondary: "#1d2833", accent: "#7fa7c4" },
      },
    ],
  },
  {
    id: "romance-bloom",
    name: "Bloom",
    genres: ["Romansa", "Drama"],
    Pattern: RomancePattern,
    palettes: [
      {
        id: "rose",
        name: "Rose",
        colors: { primary: "#3a1d24", secondary: "#5c303a", accent: "#e8b4b8" },
      },
      {
        id: "dusk",
        name: "Dusk",
        colors: { primary: "#241f33", secondary: "#3a3350", accent: "#d3a9c9" },
      },
      {
        id: "sand",
        name: "Sand",
        colors: { primary: "#33291d", secondary: "#4d3f2c", accent: "#e3c894" },
      },
    ],
  },
  {
    id: "mystery-veil",
    name: "Veil",
    genres: ["Misteri", "Thriller"],
    Pattern: MysteryPattern,
    palettes: [
      {
        id: "fog",
        name: "Fog",
        colors: { primary: "#15181a", secondary: "#2a3134", accent: "#a8b5a2" },
      },
      {
        id: "sepia",
        name: "Sepia",
        colors: { primary: "#221a12", secondary: "#3b2f22", accent: "#c9a97c" },
      },
    ],
  },
  {
    id: "comedy-pop",
    name: "Pop",
    genres: ["Komedi"],
    Pattern: ComedyPattern,
    palettes: [
      {
        id: "sunny",
        name: "Sunny",
        colors: { primary: "#2b2413", secondary: "#4a3e20", accent: "#f0c14b" },
      },
      {
        id: "mint",
        name: "Mint",
        colors: { primary: "#122523", secondary: "#20413d", accent: "#7fe0c3" },
      },
      {
        id: "coral",
        name: "Coral",
        colors: { primary: "#2a1616", secondary: "#452525", accent: "#f2836b" },
      },
    ],
  },
  {
    id: "literary-minimal",
    name: "Minimal",
    genres: ["Drama", "Romansa", "Sastra"],
    Pattern: LiteraryPattern,
    palettes: [
      {
        id: "ink",
        name: "Ink",
        colors: { primary: "#1a1a1b", secondary: "#2c2c2e", accent: "#e8e4da" },
      },
      {
        id: "forest",
        name: "Forest",
        colors: { primary: "#16211c", secondary: "#24352d", accent: "#cfd8c8" },
      },
      {
        id: "oxblood",
        name: "Oxblood",
        colors: { primary: "#241414", secondary: "#3c2222", accent: "#e6d5c3" },
      },
    ],
  },
];

export function presetForGenre(genre: string): CoverPreset {
  return PRESETS.find((preset) => preset.genres.includes(genre)) ?? PRESETS[6];
}

export function findPreset(id: string | undefined): CoverPreset {
  return PRESETS.find((preset) => preset.id === id) ?? PRESETS[6];
}
