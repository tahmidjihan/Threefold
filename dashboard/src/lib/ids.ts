import { randomBytes } from "crypto";

export function generateLeadId(): string {
  return `lead_${randomBytes(4).toString("hex")}`;
}

export function generateOutboundId(): string {
  return `out_${randomBytes(4).toString("hex")}`;
}
