CREATE TABLE mail_campaign_recipients (
  id varchar(191) NOT NULL PRIMARY KEY,
  campaign_id varchar(191) NOT NULL,
  email varchar(320) NOT NULL,
  fields longtext NOT NULL,
  status varchar(64) NOT NULL DEFAULT 'pending',
  attempted_at bigint NULL,
  message_id varchar(191) NULL,
  error text NULL,
  CONSTRAINT mail_campaign_recipients_campaign_fk FOREIGN KEY (campaign_id) REFERENCES mail_campaigns(id) ON DELETE CASCADE,
  CONSTRAINT mail_campaign_recipients_status_check CHECK (status IN ('pending','sending','accepted','review','cancelled')),
  CONSTRAINT mail_campaign_recipients_campaign_email_unique UNIQUE (campaign_id,email)
);
--> statement-breakpoint
CREATE INDEX mail_campaign_pending ON mail_campaign_recipients(status,campaign_id);
--> statement-breakpoint
CREATE INDEX mail_campaign_attempted ON mail_campaign_recipients(attempted_at);
--> statement-breakpoint
CREATE TABLE campaign_zoho_credentials (
  sender varchar(320) NOT NULL PRIMARY KEY,
  region varchar(32) NOT NULL,
  encrypted_key text NOT NULL,
  validated_at bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE campaign_delivery_providers (
  campaign_id varchar(191) NOT NULL PRIMARY KEY,
  provider varchar(64) NOT NULL,
  CONSTRAINT campaign_delivery_providers_campaign_fk FOREIGN KEY (campaign_id) REFERENCES mail_campaigns(id) ON DELETE CASCADE,
  CONSTRAINT campaign_delivery_providers_provider_check CHECK (provider IN ('zoho'))
);
