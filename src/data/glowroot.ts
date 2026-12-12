/**
 * Glowroot Hollow developer announcements and patch notes.
 * Add entries as updates ship; the product page renders an empty state
 * while these lists are empty. Newest first.
 */

export type PatchNote = {
  version: string;
  date: string; // ISO
  title: string;
  changes: { kind: 'New' | 'Improved' | 'Fixed' | 'Balance'; text: string }[];
};

export type DevAnnouncement = { date: string; title: string; body: string };

export const patchNotes: PatchNote[] = [];

export const devAnnouncements: DevAnnouncement[] = [];
