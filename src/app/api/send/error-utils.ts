
export type SendErrorCode =
	| "validation"
	| "limit_exceeded"
	| "forbidden"
	| "suppressed_recipient"
	| "provider_rejected"
	| "domain_not_verified"
	| "provider_rate_limited"
	| "provider_misconfigured"
	| "provider_unavailable"
	| "internal";

export interface ClassifiedSendError {
	status: number;
	code: SendErrorCode;
	publicMessage: string;
	retryable: boolean;
}

export class SendError extends Error {
	readonly code: SendErrorCode;
	readonly status: number;
	readonly retryable: boolean;
	readonly provider?: string;

	constructor(
		message: string,
		options: {
			code: SendErrorCode;
			status: number;
			retryable?: boolean;
			provider?: string;
			cause?: unknown;
		},
	) {
		super(
			message,
			options.cause !== undefined
				? { cause: options.cause }
				: undefined,
		);

		this.name = "SendError";
		this.code = options.code;
		this.status = options.status;
		this.retryable = options.retryable ?? false;
		this.provider = options.provider;
	}
}

export function getSendErrorStatus(message: string): number {
	if (message === "Mailbox is required") return 400;

	if (
		message.startsWith("Attachments exceed") ||
		message.startsWith("Subject exceeds") ||
		message.startsWith("Headers exceed") ||
		message.startsWith("Message exceeds Cloudflare") ||
		message.startsWith("A message can include at most")
	) {
		return 400;
	}

	if (
		message === "Mailbox not found" ||
		message === "Sender account not found" ||
		message === "You do not have permission to send from this mailbox" ||
		message === "Sender address does not match the selected mailbox"
	) {
		return 403;
	}

	return 500;
}

export function classifySendError(
	err: unknown,
): ClassifiedSendError {
	if (err instanceof SendError) {
		return {
			status: err.status,
			code: err.code,
			publicMessage: err.message,
			retryable: err.retryable,
		};
	}

	const message =
		err instanceof Error ? err.message : "Send failed";

	const status = getSendErrorStatus(message);

	if (status === 400) {
		const isLimit =
			message.startsWith("Attachments exceed") ||
			message.startsWith("Subject exceeds") ||
			message.startsWith("Headers exceed") ||
			message.startsWith("Message exceeds Cloudflare") ||
			message.startsWith("A message can include at most");

		return {
			status,
			code: isLimit ? "limit_exceeded" : "validation",
			publicMessage: message,
			retryable: false,
		};
	}

	if (status === 403) {
		return {
			status,
			code: "forbidden",
			publicMessage: message,
			retryable: false,
		};
	}

	const lower = message.toLowerCase();

	if (
		lower.includes("rate limit") ||
		lower.includes("too many requests") ||
		lower.includes("429")
	) {
		return {
			status: 429,
			code: "provider_rate_limited",
			publicMessage:
				"Email provider rate limit reached. Please retry shortly.",
			retryable: true,
		};
	}

	if (
		lower.includes("not configured") ||
		lower.includes("missing api key") ||
		lower.includes("invalid api key") ||
		lower.includes("unauthorized")
	) {
		return {
			status: 502,
			code: "provider_misconfigured",
			publicMessage:
				"Outbound email provider is misconfigured or rejected authentication.",
			retryable: false,
		};
	}

	if (
		lower.includes("domain") &&
		(lower.includes("not verified") ||
			lower.includes("unverified"))
	) {
		return {
			status: 422,
			code: "domain_not_verified",
			publicMessage: message,
			retryable: false,
		};
	}

	if (
		lower.includes("timeout") ||
		lower.includes("temporarily unavailable") ||
		lower.includes("service unavailable") ||
		lower.includes("503")
	) {
		return {
			status: 503,
			code: "provider_unavailable",
			publicMessage:
				"Outbound email provider is temporarily unavailable. Please retry.",
			retryable: true,
		};
	}

	return {
		status: 500,
		code: "internal",
		publicMessage: "Unable to send email. Please try again later.",
		retryable: false,
	};
}


/**
 * Convert provider failures to stable, non-sensitive send errors.
 * Provider response text is never persisted or returned to the caller.
 */
export function normalizeProviderSendError(provider: string, error: unknown): SendError {
	if (error instanceof SendError) return error;
	const record = error && typeof error === "object"
		? error as { status?: unknown; statusCode?: unknown; code?: unknown; message?: unknown }
		: null;
	const rawStatus = record?.status ?? record?.statusCode;
	const status = typeof rawStatus === "number" ? rawStatus : Number(rawStatus);
	const providerCode = typeof record?.code === "string" ? record.code : "";
	const message = error instanceof Error ? error.message
		: typeof record?.message === "string" ? record.message : String(error ?? "Unknown provider error");
	const detail = `${providerCode} ${message}`.toLowerCase();
	const name = provider.toLowerCase();
	const fail = (code: SendErrorCode, httpStatus: number, publicMessage: string, retryable = false) =>
		new SendError(publicMessage, { code, status: httpStatus, retryable, provider: name });

	if (status === 429 || /throttl|rate.?limit|too many requests/.test(detail)) {
		return fail("provider_rate_limited", 429, "The email provider is rate limiting requests. Retry after the provider limit resets.", true);
	}
	if (status === 401 || status === 403 || /accessdenied|unauthorized|invalidclienttoken|signaturedoesnotmatch|authentication failed|invalid api key/.test(detail)) {
		return fail("provider_misconfigured", 502, "The email provider rejected its credentials or sending permissions.");
	}
	if (/domain.{0,40}(not verified|unverified)|email address is not verified|identity is not verified|mail.?from.{0,30}not verified/.test(detail)) {
		return fail("domain_not_verified", 422, "The sender domain or address is not verified with the selected email provider.");
	}
	if (status >= 400 && status < 500 && status !== 408) {
		return fail("provider_rejected", 422, "The email provider rejected the message. Check sender verification, recipients, limits and provider settings.");
	}
	if (status === 408 || status >= 500 || /timeout|timed out|network|fetch failed|connection|socket|temporarily unavailable/.test(detail)) {
		// Resend sends carry a stable idempotency key. Do not blindly replay ambiguous
		// results from providers without a verified idempotency guarantee.
		return fail("provider_unavailable", 503, "The email provider could not confirm acceptance. Check provider status before retrying.", name === "resend");
	}
	return fail("provider_unavailable", 503, "The email provider could not confirm acceptance. Check provider status before retrying.", false);
}
