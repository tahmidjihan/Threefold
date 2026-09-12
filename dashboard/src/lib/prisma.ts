import { setDefaultAutoSelectFamily } from "node:net";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Pooler hosts (Neon, Supabase, etc.) often publish AAAA records the host
// can't actually route to. Node's Happy Eyeballs (autoSelectFamily) then
// races IPv4/IPv6 and can time out the whole connection even though the
// IPv4 address alone connects instantly — disabling it falls back to a
// plain, reliable single-address connect.
setDefaultAutoSelectFamily(false);

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
