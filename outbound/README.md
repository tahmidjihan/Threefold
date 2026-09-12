# Outbound — Prospector (SMTP)

Placeholder for the 3rd side of Threefold: reaches generated leads via SMTP email.

**Not built yet — per your note, focus stays on `leadgen` for now.**

## Planned responsibilities
- Poll `dashboard` DB `leads` where `status='NEW'` (or `qualified=true` migrated from `leadgen`)
- Manage sequences (`sequenceStage`, `sequencePaused`, `nextOutreachAt`) and SMTP sending (e.g., Nodemailer / Python `smtplib`)
- Update `dashboard` `leads.lastContactedAt`, `sentFromAccount`, `lastEmailSubject/Body`
- Respect UK CAN-SPAM/GDPR, per-mailbox rate limits, SPF/DKIM, unsubscribe

## Placeholder structure (to create when building)
```
outbound/
├── src/ or pipeline/
├── Dockerfile
├── .env.example  # SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, FROM_DOMAIN
└── README.md
```

## How it will connect
- Reads `SALESITERATE_DATABASE_URL` (same Neon as `dashboard`) or shared `backend` Postgres
- Optionally consumes `leadgen/exports/*.csv` as fallback

## Next
- Design copy/templates, warmup, and tracking (replies → `dashboard/replies`).

See `../CHANGES.md` for reorg log.
