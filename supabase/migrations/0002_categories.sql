-- Static category vocabulary. Apply after 0001_init.sql.
-- `mods.category_id` references this table, so seed it before adding files.

insert into public.categories (id, label, short, description, icon, sort)
values
  ('game-mods', 'Game Mods', 'GAME', 'Overhauls, fixes, and sandbox tools for the games you already own.', 'gamepad', 1),
  ('app-mods', 'App Mods', 'APP', 'Patched builds with the ads, locks, and account walls removed.', 'smartphone', 2),
  ('tools', 'Tools', 'TOOL', 'Packers, inspectors, and managers for a healthier modded setup.', 'wrench', 3),
  ('emulators', 'Emulators', 'EMU', 'Frame-accurate players for the hardware you still keep around.', 'disc', 4),
  ('texture-packs', 'Texture Packs', 'TEX', 'Full art passes that change the light without breaking the read.', 'image', 5),
  ('save-editors', 'Save Editors', 'SAVE', 'Checksum-aware editors and guards for the files that matter.', 'save', 6)
on conflict (id) do update set
  label = excluded.label,
  short = excluded.short,
  description = excluded.description,
  icon = excluded.icon,
  sort = excluded.sort;
