export type CategoryId = string;

export type Platform =
  | "Windows"
  | "Android"
  | "macOS"
  | "Linux"
  | "Steam Deck";

export type CoverPattern = 1 | 2 | 3 | 4 | 5 | 6;

export type CoverPalette = "lime" | "orange" | "paper" | "mono";

export type ModVersion = {
  version: string;
  date: string;
  sizeMB: number;
  notes: string[];
};

export type Mod = {
  slug: string;
  title: string;
  creator: string;
  category: CategoryId;
  platforms: Platform[];
  version: string;
  sizeMB: number;
  downloads: number;
  updatedAt: string;
  tags: string[];
  description: string;
  features: string[];
  requirements: string[];
  installSteps: string[];
  versions: ModVersion[];
  cover: {
    seed: number;
    pattern: CoverPattern;
    palette: CoverPalette;
  };
  featured?: boolean;
  isNew?: boolean;
  status?: "published" | "hidden";
  /** External download link (MediaFire or any other host). */
  downloadUrl?: string;
  manifestUrl?: string;
};

export type Category = {
  id: string;
  label: string;
  short: string;
  description: string;
  icon: "gamepad" | "smartphone" | "wrench" | "disc" | "image" | "save";
};

export type Profile = {
  id: string;
  email: string;
  role: "admin" | "member";
  banned: boolean;
  createdAt: string;
};

export type Collection = {
  slug: string;
  title: string;
  description: string;
  modSlugs: string[];
};

export type SubmissionStatus = "pending" | "reviewing" | "approved" | "rejected";

export type AdminSubmission = {
  id: string;
  title: string;
  creator: string;
  category: CategoryId;
  platforms: Platform[];
  sizeMB: number;
  submittedAt: string;
  status: SubmissionStatus;
  note: string;
};

export type AdminReport = {
  id: string;
  modSlug: string;
  reason: string;
  openedAt: string;
  status: "open" | "triaged" | "closed";
};

export type AdminActivity = {
  id: string;
  kind:
    | "upload"
    | "approve"
    | "reject"
    | "report"
    | "hide"
    | "publish"
    | "user"
    | "category"
    | "settings";
  message: string;
  meta: string;
  at: string;
  actor: string;
};
