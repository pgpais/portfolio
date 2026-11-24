import type { Period, Project, TimelineEntry } from '$lib/content/schemas';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** `2026-09` → `Sep 2026`. */
export function formatMonth(month: string): string {
	const [year, number] = month.split('-');
	return `${MONTHS[Number(number) - 1]} ${year}`;
}

/** `{start: '2024-09', end: '2025-03'}` → `Sep 2024 – Mar 2025`; without `end` → `Sep 2024 – present`. */
export function formatPeriod(period: Period): string {
	return `${formatMonth(period.start)} – ${period.end ? formatMonth(period.end) : 'present'}`;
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

export const KIND_LABELS: Record<Project['kind'], string> = {
	game: 'Game',
	tool: 'Tool',
	'research-software': 'Research software'
};

export const TIMELINE_KIND_LABELS: Record<TimelineEntry['kind'], string> = {
	phd: 'PhD',
	scholarship: 'Scholarship',
	teaching: 'Teaching',
	'student-group': 'Student group',
	education: 'Education'
};
