# Production reliability runbook

This checklist separates source-code checks from verification that requires the live Cloudflare account, deployed Worker, database and provider dashboards. Never commit provider credentials, webhook secrets, session tokens or raw message content.

## P0 — Outbound email delivery

- [ ] Send a controlled self-addressed test from a mailbox on each enabled provider: Cloudflare Email Sending, Amazon SES, Resend and Zoho CPaaS.
- [ ] Confirm sender domain/address verification, outbound sending status, account production access and correct SES region / Zoho data center.
- [ ] Confirm the deployed Worker has required settings: Cloudflare `EMAIL` binding and permissions; SES `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION` (or saved admin config); Resend `RESEND_API_KEY` (or admin config); Zoho sender credential plus `ZOHO_CAMPAIGN_ENCRYPTION_KEY`.
- [ ] Correlate Mailflare job/message IDs with provider acceptance IDs and provider activity records.
- [ ] Exercise mocked authentication, domain-verification, throttling, rejection, timeout and 5xx failures. Use no real recipient for fault injection.
- [ ] Confirm a scheduled attachment read that fails before job claim remains queued and can be recovered by queue retry.
- [ ] Never automatically replay an ambiguous timeout/5xx for a provider without an idempotency guarantee. Check provider activity before manual retry to avoid duplicate delivery.
- [ ] Review failed jobs and provider activity together. Keep diagnostic codes/timestamps; do not store credentials, provider response bodies, recipient lists or message content in generic logs.

## P1 — CI, tests and migrations

- [ ] Require install, migration bundle generation, lint, strict TypeScript, regression tests and production build on canonical `shahdhairyah/mailflare`.
- [ ] Keep D1, PostgreSQL and MySQL migration files and runtime bundles synchronized whenever raw SQL tables are added or changed.
- [ ] Apply migrations to disposable PostgreSQL and MySQL databases in CI before release; bundle parity alone does not prove target-dialect SQL executes successfully.
- [ ] Treat failing UI, provider, database or migration tests as blockers. Do not weaken lint rules or skip tests to make a workflow green.

## P1 — Application and dependency security

- [ ] Run `npm audit --json` against the committed lockfile and assess each affected dependency path and fixed version.
- [ ] Prefer compatible direct-dependency updates and narrowly scoped overrides; run the full checks before publishing. Do not use `npm audit fix --force` as an unreviewed shortcut.
- [ ] Review session rotation/revocation, per-route authorization, shared-drive token scope/expiry, and rate limits for login, password reset, API keys, upload/share and send endpoints.
- [ ] Review Worker logs, failed-job rows, audit metadata and webhook payloads for secrets, session material, recipient addresses, subjects and message content.

## P2 — Worker performance and queues

- [ ] Compare Worker CPU time, wall time, request latency, queue age/backlog and retry counts over the same time window.
- [ ] Correlate CPU-limit failures with request path, attachment size, batch size and database query count; profile attachment encoding and expensive queries before changing limits.
- [ ] Investigate cross-request async promise errors for work started outside the lifetime of the current request, queue or scheduled event; use the event execution context for supported background work.
- [ ] Verify queue retry and exhausted-message recovery operationally. Exhausted work must remain diagnosable and recoverable rather than silently disappearing.

## P2 — Production deployment and recovery

- [ ] Compare deployed migration status with the application release for the active database dialect before enabling new code.
- [ ] Take a fresh database and object-storage backup, restore it into an isolated environment, and verify row/object counts plus representative message and attachment reads.
- [ ] Verify D1, R2, inbound/outbound/agent queues and consumers, Durable Objects, Worker service binding, cron triggers and outbound Email binding in the deployed environment.
- [ ] Verify MX, SPF, DKIM, DMARC, provider verification, inbound routing, bounce/complaint webhooks and TLS reporting against authoritative DNS and provider dashboards.
- [ ] Keep the previous Worker version and a database backup available; test rollback and forward-fix steps in an isolated environment before production use.
