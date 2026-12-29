import assert from "node:assert/strict";
import test from "node:test";
import { classifySendError, getSendErrorStatus, SendError } from "../src/app/api/send/error-utils.ts";

test("getSendErrorStatus keeps existing validation and ownership mappings", () => {
	assert.equal(getSendErrorStatus("Mailbox is required"), 400);
	assert.equal(getSendErrorStatus("Attachments exceed maximum size"), 400);
	assert.equal(getSendErrorStatus("Mailbox not found"), 403);
	assert.equal(getSendErrorStatus("You do not have permission to send from this mailbox"), 403);
	assert.equal(getSendErrorStatus("Unexpected failure"), 500);
});

test("classifySendError maps SendError instances directly", () => {
	const err = new SendError("Provider rejected payload", {
		code: "provider_rejected",
		status: 422,
		retryable: false,
		provider: "resend",
	});
	assert.deepEqual(classifySendError(err), {
		status: 422,
		code: "provider_rejected",
		publicMessage: "Provider rejected payload",
		retryable: false,
	});
});

test("classifySendError maps provider rate limit, auth, domain, and timeout errors", () => {
	const rateLimited = classifySendError(new Error("Resend 429 rate limit exceeded"));
	assert.equal(rateLimited.status, 429);
	assert.equal(rateLimited.code, "provider_rate_limited");
	assert.equal(rateLimited.retryable, true);

	const auth = classifySendError(new Error("SES invalid api key"));
	assert.equal(auth.status, 502);
	assert.equal(auth.code, "provider_misconfigured");
	assert.equal(auth.retryable, false);

	const domain = classifySendError(new Error("Sender domain is not verified"));
	assert.equal(domain.status, 422);
	assert.equal(domain.code, "domain_not_verified");

	const timeout = classifySendError(new Error("Provider request timeout"));
	assert.equal(timeout.status, 503);
	assert.equal(timeout.code, "provider_unavailable");
	assert.equal(timeout.retryable, true);
});
