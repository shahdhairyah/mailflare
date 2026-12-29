CREATE TABLE mail_campaigns (
  id varchar(191) NOT NULL PRIMARY KEY,
  user_id varchar(191) NOT NULL,
  mailbox_id varchar(191) NOT NULL,
  sender varchar(320) NOT NULL,
  name varchar(191) NOT NULL,
  subject text NOT NULL,
  body longtext NOT NULL,
  status varchar(64) NOT NULL DEFAULT 'active',
  created_at bigint NOT NULL,
  CONSTRAINT mail_campaigns_status_check CHECK (status IN ('active','paused','cancelled','completed'))
);
--> statement-breakpoint
CREATE INDEX mail_campaign_owner ON mail_campaigns(user_id,created_at DESC);
