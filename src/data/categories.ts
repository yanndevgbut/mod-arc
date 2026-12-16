import type { Category, CategoryId, Platform } from "@/lib/types";

/**
 * Static taxonomy. Categories are a fixed vocabulary of the archive, so they
 * live in code (safe for client components) instead of the database.
 */
export const categories: Category[] = [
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

export function getCategory(id: string) {
  return categories.find((category) => category.id === id);
}

export function isCategoryId(id: string): id is CategoryId {
  return categories.some((category) => category.id === id);
}
