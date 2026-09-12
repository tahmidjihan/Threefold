export const KNOWN_LEAD_STATUSES = [
  "NEW",
  "NEEDS_REDESIGN_PITCH",
  "NEEDS_SITE_PITCH",
  "IN_SEQUENCE",
  "REPLIED",
  "UNMATCHED",
] as const;

export type KnownLeadStatus = (typeof KNOWN_LEAD_STATUSES)[number];

export const STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  NEEDS_REDESIGN_PITCH: "Needs Redesign Pitch",
  NEEDS_SITE_PITCH: "Needs Site Pitch",
  IN_SEQUENCE: "In Sequence",
  REPLIED: "Replied",
  UNMATCHED: "Unmatched Reply",
};

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}
