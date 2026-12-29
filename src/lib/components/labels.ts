import type { Period, Project, TimelineEntry } from '$lib/content/schemas';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** `2026-09` → `Sep 2026`. */
export function formatMonth(month: string): string {
	const [year, number] = month.split('-');
	return `${MONTHS[Number(number) - 1]} ${year}`;
}

/** `{start: '2021', end: '2023'}` → `2021 – 2023`; equal years → `2025`; `end: 'current'` → `2025 – present`. */
export function formatPeriod(period: Period): string {
	if (period.end === 'current') return `${period.start} – present`;
	return period.end === period.start ? period.start : `${period.start} – ${period.end}`;
}

/** `2026-03-14` → `14 Mar 2026`. */
export function formatDate(date: string): string {
	const [year, month, day] = date.split('-');
	return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}

export const STATUS_LABELS: Record<Project['status'], string> = {
	'in-development': 'In development',
	released: 'Released',
	discontinued: 'Discontinued'
};

export const TYPE_LABELS: Record<Project['type'], string> = {
	game: 'Game',
	tool: 'Tool',
	'research-software': 'Research software'
};

export const CATEGORY_LABELS: Record<TimelineEntry['category'], string> = {
	phd: 'Research',
	scholarship: 'Scholarship',
	teaching: 'Teaching',
	'student-group': 'Student group',
	education: 'Education'
};
