-- CreateTable
CREATE TABLE "leads" (
    "id" TEXT NOT NULL,
    "business_name" TEXT NOT NULL,
    "phone_number" TEXT,
    "email" TEXT,
    "website_url" TEXT,
    "has_website" BOOLEAN NOT NULL DEFAULT false,
    "audit_score" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "source" TEXT,
    "audit_breakdown" JSONB,
    "sequence_stage" INTEGER NOT NULL DEFAULT 0,
    "sequence_paused" BOOLEAN NOT NULL DEFAULT false,
    "sent_from_account" TEXT,
    "last_contacted_at" TIMESTAMP(3),
    "next_outreach_at" TIMESTAMP(3),
    "last_email_subject" TEXT,
    "last_email_body" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "leads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replies" (
    "id" TEXT NOT NULL,
    "lead_id" TEXT,
    "lead_email" TEXT NOT NULL,
    "business_name" TEXT NOT NULL,
    "reply_subject" TEXT NOT NULL,
    "reply_body" TEXT NOT NULL,
    "received_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "replies_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "replies" ADD CONSTRAINT "replies_lead_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE SET NULL ON UPDATE CASCADE;
