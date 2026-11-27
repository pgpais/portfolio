export const REASONS = {
	freelance: 'Freelance project',
	job: 'Job opportunity',
	other: 'Other'
} as const;

export type Reason = keyof typeof REASONS;

/** The Web3Forms endpoint (Decision 0004). */
export const SUBMIT_URL = 'https://api.web3forms.com/submit';

/** The sender name on the emails: the host of the site URL, without `www.`. */
export function fromName(siteUrl: string): string {
	return new URL(siteUrl).host.replace(/^www\./, '');
}

/** The LinkedIn link, found by its URL host rather than its label. */
export function findLinkedIn<T extends { url: string }>(links: T[]): T | undefined {
	return links.find((link) => {
		const host = new URL(link.url).hostname;
		return host === 'linkedin.com' || host.endsWith('.linkedin.com');
	});
}

/** `?reason=` value to a Reason; anything else is no reason. */
export function parseReason(value: string | null): Reason | '' {
	return value !== null && Object.hasOwn(REASONS, value) ? (value as Reason) : '';
}

export function emailSubject(reason: Reason, name: string): string {
	return `Portfolio: ${REASONS[reason]} from ${name}`;
}

/** The fields to post: Budget and Timeline only for freelance, plus the key, subject and sender name. */
export function formPayload(
	fields: Record<string, string>,
	accessKey: string,
	sender: string
): Record<string, string> {
	const payload: Record<string, string> = { ...fields };
	const reason = parseReason(fields.reason ?? null);
	if (reason !== 'freelance') {
		delete payload.budget;
		delete payload.timeline;
	}
	payload.access_key = accessKey;
	payload.subject = emailSubject(reason === '' ? 'other' : reason, fields.name ?? '');
	payload.from_name = sender;
	return payload;
}

/** The field the hCaptcha widget adds to the form. */
export const CAPTCHA_FIELD = 'h-captcha-response';

/** True when the hCaptcha widget is on the form but not solved; with no widget (script not loaded) Web3Forms decides. */
export function isCaptchaUnsolved(fields: Record<string, string>): boolean {
	return CAPTCHA_FIELD in fields && fields[CAPTCHA_FIELD] === '';
}

/** Sent only for HTTP 200 with `success: true`; everything else is an error. */
export function submitResult(status: number, body: unknown): 'sent' | 'error' {
	const success =
		typeof body === 'object' && body !== null && (body as { success?: unknown }).success === true;
	return status === 200 && success ? 'sent' : 'error';
}
