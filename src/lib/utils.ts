import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatSize(sizeMB: number) {
  if (sizeMB >= 1024) {
    return `${(sizeMB / 1024).toFixed(1)} GB`;
  }
  return `${Math.round(sizeMB)} MB`;
}

export function formatDownloads(downloads: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  })
    .format(downloads)
    .toUpperCase();
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

const PLATFORM_SHORT: Record<string, string> = {
  Windows: "WIN",
  Android: "AND",
  macOS: "MAC",
  Linux: "LNX",
  "Steam Deck": "DECK",
};

export function platformShort(platform: string) {
  return PLATFORM_SHORT[platform] ?? platform.slice(0, 4).toUpperCase();
}

export function getInitials(value: string) {
  const words = value
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (words.length === 0) return "MA";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

/**
 * Deterministic archive fingerprint. Not cryptographic: it gives each build a
 * stable, readable digest in the interface and the manifest.
 */
export function demoHash(input: string) {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  let h3 = 0x85ebca6b;
  let h4 = 0xc2b2ae35;

  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 0x01000193);
    h2 = Math.imul(h2 ^ code, 0x85ebca6b);
    h3 = Math.imul(h3 ^ code, 0xc2b2ae35);
    h4 = Math.imul(h4 ^ code, 0x27d4eb2f);
  }

  const parts = [h1, h2, h3, h4].map((h) => {
    const a = (h >>> 0).toString(16).padStart(8, "0");
    const b = (Math.imul(h, 0x9e3779b1) >>> 0).toString(16).padStart(8, "0");
    return `${a}${b}`;
  });

  return parts.join("");
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/** Only allow same-origin relative paths as post-login destinations. */
export function safeNext(value: string | null | undefined, fallback = "/") {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}
