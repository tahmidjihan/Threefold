import type { Lead, OutboundMessage, Reply } from "@/generated/prisma/client";

export function serializeLead(lead: Lead) {
  return {
    id: lead.id,
    business_name: lead.businessName,
    phone_number: lead.phoneNumber,
    email: lead.email,
    website_url: lead.websiteUrl,
    has_website: lead.hasWebsite,
    audit_score: lead.auditScore,
    status: lead.status,
    source: lead.source,
    audit_breakdown: lead.auditBreakdown,
    city: lead.city,
    country: lead.country,
    postcode: lead.postcode,
    address: lead.address,
    category: lead.category,
    lat: lead.lat,
    lon: lead.lon,
    sequence_stage: lead.sequenceStage,
    sequence_paused: lead.sequencePaused,
    sent_from_account: lead.sentFromAccount,
    last_contacted_at: lead.lastContactedAt
      ? lead.lastContactedAt.toISOString()
      : null,
    next_outreach_at: lead.nextOutreachAt
      ? lead.nextOutreachAt.toISOString()
      : null,
    last_email_subject: lead.lastEmailSubject,
    last_email_body: lead.lastEmailBody,
    created_at: lead.createdAt.toISOString(),
    updated_at: lead.updatedAt.toISOString(),
  };
}

export function serializeReply(reply: Reply) {
  return {
    id: reply.id,
    lead_id: reply.leadId,
    lead_email: reply.leadEmail,
    business_name: reply.businessName,
    reply_subject: reply.replySubject,
    reply_body: reply.replyBody,
    received_at: reply.receivedAt.toISOString(),
    created_at: reply.createdAt.toISOString(),
  };
}

export function serializeOutboundMessage(message: OutboundMessage) {
  return {
    id: message.id,
    lead_id: message.leadId,
    lead_email: message.leadEmail,
    business_name: message.businessName,
    subject: message.subject,
    body: message.body,
    from_account: message.fromAccount,
    sequence_stage: message.sequenceStage,
    status: message.status,
    demo: message.demo,
    sent_at: message.sentAt.toISOString(),
    created_at: message.createdAt.toISOString(),
  };
}
