CREATE TABLE "mail_campaigns" (
  "id" text PRIMARY KEY NOT NULL,
  "user_id" text NOT NULL,
  "mailbox_id" text NOT NULL,
  "sender" text NOT NULL,
  "name" text NOT NULL,
  "subject" text NOT NULL,
  "body" text NOT NULL,
  "status" text DEFAULT 'active' NOT NULL CHECK ("status" IN ('active', 'paused', 'cancelled', 'completed')),
  "created_at" bigint NOT NULL
);
--> statement-breakpoint
CREATE INDEX "mail_campaign_owner" ON "mail_campaigns" USING btree ("user_id", "created_at" DESC);
