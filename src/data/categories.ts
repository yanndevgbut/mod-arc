import type { Category, Platform } from "@/lib/types";

/**
 * Fallback taxonomy. Used before the database is seeded and whenever the
 * categories table is unreachable, so the site always has shelves to show.
 */
export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: "game-mods",
    label: "Game Mods",
    short: "GAME",
    description: "Overhauls, fixes, and sandbox tools for the games you already own.",
    icon: "gamepad",
  },
  {
    id: "app-mods",
    label: "App Mods",
    short: "APP",
    description: "Patched builds with the ads, locks, and account walls removed.",
    icon: "smartphone",
  },
  {
    id: "tools",
    label: "Tools",
    short: "TOOL",
    description: "Packers, inspectors, and managers for a healthier modded setup.",
    icon: "wrench",
  },
  {
    id: "emulators",
    label: "Emulators",
    short: "EMU",
    description: "Frame-accurate players for the hardware you still keep around.",
    icon: "disc",
  },
  {
    id: "texture-packs",
    label: "Texture Packs",
    short: "TEX",
    description: "Full art passes that change the light without breaking the read.",
    icon: "image",
  },
  {
    id: "save-editors",
    label: "Save Editors",
    short: "SAVE",
    description: "Checksum-aware editors and guards for the files that matter.",
    icon: "save",
  },
];

export const PLATFORMS: Platform[] = [
  "Windows",
  "Android",
  "macOS",
  "Linux",
  "Steam Deck",
];

export const CATEGORY_ICONS = [
  "gamepad",
  "smartphone",
  "wrench",
  "disc",
  "image",
  "save",
] as const;

/** Pure lookup shared by server and client code. */
export function findCategory(list: Category[], id: string | undefined) {
  if (!id) return undefined;
  return list.find((category) => category.id === id);
}
