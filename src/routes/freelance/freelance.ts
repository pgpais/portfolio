import type { Availability } from '$lib/content/schemas';

/** Fixed wording for the status line under the intro (plan P7). */
const STATUS_LINES: Record<Availability['freelance'], string> = {
	available: 'Taking new projects.',
	limited: 'Limited availability: taking a small number of projects.',
	booked: 'Fully booked right now; get in touch about later dates.'
};

/** The status line for the freelance Availability. */
export function freelanceStatus(availability: Availability): string {
	return STATUS_LINES[availability.freelance];
}

/** "Projects usually start from €2,000." (en grouping, no decimals). */
export function startingFromText(euros: number): string {
	return `Projects usually start from €${euros.toLocaleString('en-GB', { maximumFractionDigits: 0 })}.`;
}
