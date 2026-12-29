CREATE TABLE "mail_campaign_recipients" (
  "id" text PRIMARY KEY NOT NULL,
  "campaign_id" text NOT NULL REFERENCES "mail_campaigns"("id") ON DELETE CASCADE,
  "email" text NOT NULL,
  "fields" text NOT NULL,
  "status" text DEFAULT 'pending' NOT NULL CHECK ("status" IN ('pending', 'sending', 'accepted', 'review', 'cancelled')),
  "attempted_at" bigint,
  "message_id" text,
  "error" text,
  CONSTRAINT "mail_campaign_recipients_campaign_email_unique" UNIQUE ("campaign_id", "email")
);
--> statement-breakpoint
CREATE INDEX "mail_campaign_pending" ON "mail_campaign_recipients" USING btree ("status", "campaign_id");
--> statement-breakpoint
CREATE INDEX "mail_campaign_attempted" ON "mail_campaign_recipients" USING btree ("attempted_at");
--> statement-breakpoint
CREATE TABLE "campaign_zoho_credentials" (
  "sender" varchar(320) PRIMARY KEY NOT NULL,
  "region" varchar(32) NOT NULL,
  "encrypted_key" text NOT NULL,
  "validated_at" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "campaign_delivery_providers" (
  "campaign_id" text PRIMARY KEY NOT NULL REFERENCES "mail_campaigns"("id") ON DELETE CASCADE,
  "provider" text NOT NULL CHECK ("provider" IN ('zoho'))
);
