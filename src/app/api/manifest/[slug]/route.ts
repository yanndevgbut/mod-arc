import { getCategory } from "@/data/categories";
import { getMod } from "@/data/mods";
import { demoHash, formatDate, formatSize } from "@/lib/utils";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const mod = await getMod(slug);

  if (!mod) {
    return new Response("File not found in this archive.\n", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const category = getCategory(mod.category);
  const hash = demoHash(`${mod.slug}:${mod.version}`);
  const divider = "=".repeat(64);

  const body = [
    "MOD/ARC — DEMO FILE MANIFEST",
    divider,
    "",
    "This is a demo manifest from the MOD/ARC frontend. It describes a",
    "fictional build and does not contain or link to any game files.",
    "",
    "FILE",
    `  Title       ${mod.title}`,
    `  Slug        ${mod.slug}`,
    `  Creator     ${mod.creator}`,
    `  Category    ${category?.label ?? "File"} (${mod.category})`,
    `  Version     ${mod.version}`,
    `  Released    ${formatDate(mod.updatedAt)}`,
    `  Size        ${formatSize(mod.sizeMB)} (${mod.sizeMB} MB)`,
    `  Platforms   ${mod.platforms.join(", ")}`,
    `  Downloads   ${mod.downloads} (demo figure)`,
    "",
    "INTEGRITY",
    `  Algorithm   SHA-256 (demo value, not cryptographic)`,
    `  Digest      ${hash}`,
    "",
    "ABOUT",
    ...wrap(mod.description, 64).map((line) => `  ${line}`),
    "",
    "FEATURES",
    ...mod.features.map((feature, index) => `  ${String(index + 1).padStart(2, "0")}. ${feature}`),
    "",
    "REQUIREMENTS",
    ...mod.requirements.map((requirement) => `  - ${requirement}`),
    "",
    "INSTALL",
    ...mod.installSteps.map((step, index) => `  ${index + 1}. ${step}`),
    "",
    "TAGS",
    `  ${mod.tags.map((tag) => `#${tag}`).join("  ")}`,
    "",
    "VERSION HISTORY",
    ...mod.versions.flatMap((entry) => [
      `  v${entry.version} — ${formatDate(entry.date)} — ${formatSize(entry.sizeMB)}`,
      ...entry.notes.map((note) => `    · ${note}`),
    ]),
    "",
    divider,
    "MOD/ARC / archive demo / every entry is fictional",
    `Generated for /mod/${mod.slug}`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="modarc-${mod.slug}-v${mod.version}.txt"`,
      "X-MODARC-Demo": "true",
    },
  });
}

function wrap(text: string, width: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    if (!line) {
      line = word;
    } else if (`${line} ${word}`.length > width) {
      lines.push(line);
      line = word;
    } else {
      line = `${line} ${word}`;
    }
  }

  if (line) lines.push(line);
  return lines;
}
