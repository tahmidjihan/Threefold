const METHOD_STYLES: Record<string, string> = {
  GET: "border-[#0a0a0a] bg-white text-[#0a0a0a] dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100",
  POST: "border-[#0a0a0a] bg-[#0a0a0a] text-white dark:border-zinc-100 dark:bg-white dark:text-black",
  PATCH:
    "border-[#0a0a0a] bg-[#fafafa] text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100",
};

function Endpoint({
  method,
  path,
  who,
  when,
  goal,
  request,
  response,
}: {
  method: "GET" | "POST" | "PATCH";
  path: string;
  who: string;
  when: string;
  goal: string;
  request?: string;
  response: string;
}) {
  return (
    <div className="border border-[#0a0a0a] bg-white p-4 shadow-[2px_2px_0px_0px_#0a0a0a] dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[2px_2px_0px_0px_#27272a]">
      <div className="flex flex-wrap items-center gap-2 border-b border-[#0a0a0a] pb-3 dark:border-zinc-700">
        <span
          className={`border px-2 py-0.5 font-mono text-xs font-semibold tracking-wide ${METHOD_STYLES[method]}`}
        >
          {method}
        </span>
        <code className="border border-[#0a0a0a] bg-[#fafafa] px-2 py-0.5 font-mono text-sm font-medium text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
          {path}
        </code>
      </div>

      <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
        <div className="border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800">
          <dt className="text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500">
            Who calls it
          </dt>
          <dd className="mt-1 text-xs leading-relaxed text-[#525252] dark:text-zinc-400">
            {who}
          </dd>
        </div>
        <div className="border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800">
          <dt className="text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500">
            When it runs
          </dt>
          <dd className="mt-1 text-xs leading-relaxed text-[#525252] dark:text-zinc-400">
            {when}
          </dd>
        </div>
        <div className="border border-[#e5e5e5] bg-[#fafafa] px-3 py-2 dark:border-zinc-700 dark:bg-zinc-800">
          <dt className="text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500">
            Goal
          </dt>
          <dd className="mt-1 text-xs leading-relaxed text-[#525252] dark:text-zinc-400">
            {goal}
          </dd>
        </div>
      </dl>

      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
        {request && (
          <div>
            <p className="mb-1.5 text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500">
              Request
            </p>
            <pre className="overflow-x-auto border border-[#0a0a0a] bg-[#0a0a0a] p-3 font-mono text-xs leading-relaxed text-[#fafafa] dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100">
              {request}
            </pre>
          </div>
        )}
        <div className={request ? "" : "lg:col-span-2"}>
          <p className="mb-1.5 text-[11px] font-semibold tracking-widest text-[#737373] uppercase dark:text-zinc-500">
            Response
          </p>
          <pre className="overflow-x-auto border border-[#0a0a0a] bg-[#fafafa] p-3 font-mono text-xs leading-relaxed text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
            {response}
          </pre>
        </div>
      </div>
    </div>
  );
}

export default function ApiReferencePage() {
  return (
    <div className="flex flex-col gap-5">
      <div className="border-b border-[#0a0a0a] pb-4 dark:border-zinc-700">
        <h1 className="text-[24px] font-semibold tracking-tight text-[#0a0a0a] dark:text-zinc-50">
          API Reference
        </h1>
        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#525252] dark:text-zinc-400">
          Endpoints for the Threefold pipeline. The dashboard itself owns the
          whole flow — leadgen writes leads, this app logs outbound and inbound.
          Base URL is wherever this app is deployed, e.g.{" "}
          <code className="border border-[#0a0a0a] bg-white px-1 py-0.5 font-mono text-[11px] font-medium text-[#0a0a0a] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100">
            https://your-domain.com
          </code>
          .
        </p>
        <p className="mt-2 text-[11px] tracking-wide text-[#737373] uppercase dark:text-zinc-500">
          6 endpoints · Threefold token-driven · 150ms instant motion
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Endpoint
          method="POST"
          path="/api/leads"
          who="Threefold Leadgen (DuckDuckGo + OSM audit)"
          when="Right after the leadgen pipeline discovers a business"
          goal="Creates a new lead in Postgres"
          request={`{
  "business_name": "Apex Dental Care",
  "phone_number": "+44 20 7946 0958",
  "email": "contact@apexdentalexample.co.uk",
  "website_url": "https://apexdentalexample.co.uk",
  "has_website": true,
  "audit_score": 48,
  "status": "NEEDS_REDESIGN_PITCH",
  "source": "threefold_leadgen",
  "audit_breakdown": {
    "has_cta": true,
    "has_booking": false,
    "is_https": true,
    "speed_score": 38
  }
}`}
          response={`201 Created
{
  "success": true,
  "message": "Lead created successfully",
  "data": {
    "id": "lead_9823471a",
    "business_name": "Apex Dental Care",
    "status": "NEEDS_REDESIGN_PITCH",
    "sequence_stage": 0,
    "created_at": "2026-09-07T09:20:00Z"
  }
}`}
        />

        <Endpoint
          method="GET"
          path="/api/leads/pending"
          who="Any outbound sender / scheduler"
          when="On your scheduled interval during outreach hours"
          goal="Returns leads due for their next email step (not replied, not paused, next_outreach_at in the past or null)"
          response={`200 OK
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": "lead_9823471a",
      "business_name": "Apex Dental Care",
      "phone_number": "+44 20 7946 0958",
      "website_url": "https://apexdentalexample.co.uk",
      "has_website": true,
      "audit_score": 48,
      "status": "NEEDS_REDESIGN_PITCH",
      "sequence_stage": 0,
      "last_contacted_at": null,
      "next_outreach_at": null
    }
  ]
}`}
        />

        <Endpoint
          method="PATCH"
          path="/api/leads/:id"
          who="This dashboard's outbound flow"
          when="Right after an email is dispatched"
          goal="Advances the lead's sequence stage and schedules the next follow-up"
          request={`{
  "sequence_stage": 1,
  "status": "IN_SEQUENCE",
  "sent_from_account": "outreach@threefold.co.uk",
  "last_contacted_at": "2026-09-07T09:25:00Z",
  "next_outreach_at": "2026-09-10T09:25:00Z",
  "last_email_sent": {
    "subject": "Quick question regarding Apex Dental Care's website",
    "body": "Hey team at Apex Dental Care, noticed your mobile site score..."
  }
}`}
          response={`200 OK
{
  "success": true,
  "message": "Lead lead_9823471a updated to Stage 1",
  "data": {
    "id": "lead_9823471a",
    "sequence_stage": 1,
    "status": "IN_SEQUENCE",
    "next_outreach_at": "2026-09-10T09:25:00Z"
  }
}`}
        />

        <Endpoint
          method="GET"
          path="/api/outbound"
          who="Dashboard UI, overview chart, and exports"
          when="Every page load — reads the outbound log"
          goal="Lists every outbound message, newest first"
          response={`200 OK
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": "out_a1b2c3d4",
      "lead_id": "lead_9823471a",
      "lead_email": "contact@apexdentalexample.co.uk",
      "business_name": "Apex Dental Care",
      "subject": "Quick question regarding Apex Dental Care's website",
      "body": "Hey team at Apex Dental Care...",
      "from_account": "outreach@threefold.co.uk",
      "sequence_stage": 0,
      "status": "SENT",
      "demo": false,
      "sent_at": "2026-09-07T09:25:00Z"
    }
  ]
}`}
        />

        <Endpoint
          method="POST"
          path="/api/outbound"
          who="This dashboard's outbound flow"
          when="Right after the SMTP sender dispatches an email"
          goal="Logs a real outbound message (demo = false) so it feeds the overview graph"
          request={`{
  "business_name": "Apex Dental Care",
  "lead_email": "contact@apexdentalexample.co.uk",
  "lead_id": "lead_9823471a",
  "subject": "Quick question regarding Apex Dental Care's website",
  "body": "Hey team at Apex Dental Care...",
  "from_account": "outreach@threefold.co.uk",
  "sequence_stage": 1,
  "status": "SENT",
  "sent_at": "2026-09-07T09:25:00Z"
}`}
          response={`201 Created
{
  "success": true,
  "message": "Outbound message logged",
  "data": {
    "id": "out_a1b2c3d4",
    "business_name": "Apex Dental Care",
    "status": "SENT",
    "sequence_stage": 1,
    "sent_at": "2026-09-07T09:25:00Z"
  }
}`}
        />

        <Endpoint
          method="POST"
          path="/api/outbound/demo"
          who="You, from the Outbound page"
          when="Clicking 'Seed demo data' while outbound is unbuilt"
          goal="Generates demo outbound messages from collected leads so the log and graph have something to show"
          response={`200 OK
{
  "success": true,
  "message": "12 demo outbound messages + 6 demo replies seeded",
  "data": {
    "created": 12,
    "replies_created": 6,
    "total_outbound": 12
  }
}`}
        />

        <Endpoint
          method="POST"
          path="/api/inbox/reply"
          who="Inbound email reader"
          when="When a prospect replies to an outbound email"
          goal="Logs the reply, matches it to a lead by email (falling back to business name), pauses future outreach"
          request={`{
  "lead_email": "contact@apexdentalexample.co.uk",
  "business_name": "Apex Dental Care",
  "reply_subject": "Re: Quick question regarding Apex Dental Care's website",
  "reply_body": "Hey! Thanks for reaching out. We've actually been looking to update our site...",
  "received_at": "2026-09-07T09:27:00Z"
}`}
          response={`200 OK
{
  "success": true,
  "message": "Reply logged and lead status set to REPLIED",
  "data": {
    "reply_id": "...",
    "lead_id": "lead_9823471a",
    "status": "REPLIED",
    "sequence_paused": true
  }
}`}
        />
      </div>
    </div>
  );
}