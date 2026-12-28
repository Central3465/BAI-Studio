/**
 * Patch notes kept in code, newest first. Administrators can also publish
 * patch notes from /admin/patch-notes; game pages show both.
 */
export const changeKinds = ['New', 'Improved', 'Fixed', 'Balance'] as const;
export type ChangeKind = (typeof changeKinds)[number];

export type PatchNote = {
  version: string;
  date: string; // ISO
  title: string;
  changes: { kind: ChangeKind; text: string }[];
};

export const patchNotes: Record<string, PatchNote[]> = {
  glow: [],
  wanted: [],
  'escape-baron-von-toast': [],
};
