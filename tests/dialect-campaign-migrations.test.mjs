import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dialects = [
	{ name: "postgres", dir: "migrations-pg", bundle: "bundle-postgres.json" },
	{ name: "mysql", dir: "migrations-mysql", bundle: "bundle-mysql.json" },
];
const tables = [
	"mail_campaigns",
	"mail_campaign_recipients",
	"campaign_zoho_credentials",
	"campaign_delivery_providers",
];

test("PostgreSQL and MySQL include campaign and Zoho migrations in runtime bundles", () => {
	for (const dialect of dialects) {
		const dir = join(root, "drizzle", dialect.dir);
		const campaignSql = readFileSync(join(dir, "0034_mail_campaigns.sql"), "utf8");
		const providerSql = readFileSync(join(dir, "0035_zoho_campaign_provider.sql"), "utf8");
		const bundle = JSON.parse(readFileSync(join(root, "src/lib/migrations", dialect.bundle), "utf8"));
		const campaign = bundle.migrations.find((migration) => migration.name === "0034_mail_campaigns.sql");
		const provider = bundle.migrations.find((migration) => migration.name === "0035_zoho_campaign_provider.sql");
		assert.ok(campaign, `${dialect.name} campaign migration is included`);
		assert.ok(provider, `${dialect.name} provider migration is included`);
		const sql = campaignSql + "\n" + providerSql;
		for (const table of tables) {
			assert.match(sql, new RegExp(`CREATE TABLE[^;]*\\b${table}\\b`, "i"));
			assert.ok(
				campaign.statements.concat(provider.statements).some((statement) => statement.toLowerCase().includes(table)),
				`${dialect.name} runtime bundle contains ${table}`,
			);
		}
	}
});
