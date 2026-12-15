export const KNOWN_LEAD_STATUSES = [
  "NEW",
  "NEEDS_REDESIGN_PITCH",
  "NEEDS_SITE_PITCH",
  "IN_SEQUENCE",
  "REACHED",
  "DECLINED",
  "SUCCESS",
  "REPLIED",
  "UNMATCHED",
] as const;

export type KnownLeadStatus = (typeof KNOWN_LEAD_STATUSES)[number];

export const STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  NEEDS_REDESIGN_PITCH: "Needs Redesign Pitch",
  NEEDS_SITE_PITCH: "Needs Site Pitch",
  IN_SEQUENCE: "In Sequence",
  REACHED: "Reached",
  DECLINED: "Declined",
  SUCCESS: "Success",
  REPLIED: "Replied",
  UNMATCHED: "Unmatched Reply",
};

// "Flagged" / actioned outcomes. Leads tab shows only leads NOT in these.
export const FLAGGED_LEAD_STATUSES = ["REACHED", "DECLINED", "SUCCESS"] as const;

// Statuses shown in the default "Leads" tab (unflagged, still workable).
export const ACTIVE_LEAD_STATUSES = [
  "NEW",
  "NEEDS_REDESIGN_PITCH",
  "NEEDS_SITE_PITCH",
  "IN_SEQUENCE",
  "REPLIED",
  "UNMATCHED",
] as const;

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}
