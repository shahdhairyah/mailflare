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


test("normalizes provider exceptions without exposing provider response details", async () => {
	const { normalizeProviderSendError } = await import("../src/app/api/send/error-utils.ts");
	const throttled = normalizeProviderSendError("ses", Object.assign(new Error("ThrottlingException: private-recipient@example.test"), {
		status: 429, code: "ThrottlingException",
	}));
	assert.equal(throttled.code, "provider_rate_limited");
	assert.equal(throttled.status, 429);
	assert.equal(throttled.retryable, true);
	assert.equal(throttled.provider, "ses");
	assert.doesNotMatch(throttled.message, /private-recipient@example\.test/);

	const denied = normalizeProviderSendError("ses", Object.assign(new Error("AWS access denied for secret-context"), {
		status: 403, code: "AccessDenied",
	}));
	assert.equal(denied.code, "provider_misconfigured");
	assert.equal(denied.status, 502);
	assert.equal(denied.retryable, false);
	assert.doesNotMatch(denied.message, /secret-context/);

	const unverified = normalizeProviderSendError("cloudflare", new Error("The email address is not verified"));
	assert.equal(unverified.code, "domain_not_verified");
	assert.equal(unverified.status, 422);

	const resendUnavailable = normalizeProviderSendError("resend", Object.assign(new Error("upstream failure"), { status: 503 }));
	assert.equal(resendUnavailable.code, "provider_unavailable");
	assert.equal(resendUnavailable.retryable, true, "Resend sends carry a stable idempotency key");

	const sesUnavailable = normalizeProviderSendError("ses", Object.assign(new Error("upstream failure"), { status: 503 }));
	assert.equal(sesUnavailable.code, "provider_unavailable");
	assert.equal(sesUnavailable.retryable, false, "do not blindly retry ambiguous SES sends");
});
