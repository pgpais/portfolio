import { newestFirst } from '$lib/content/paths';
import type { Project, TimelineEntry } from '$lib/content/schemas';

/** The Project's `type` is `projectType` here, since `type` tells a Project from a Timeline entry. */
export type HistoryProject = Pick<Project, 'slug' | 'title' | 'pitch' | 'role' | 'period'> & {
	projectType: Project['type'];
};
export type HistoryTimelineEntry = Pick<
	TimelineEntry,
	'id' | 'title' | 'organisation' | 'category' | 'period' | 'summary'
>;

export type HistoryItem =
	({ type: 'project' } & HistoryProject) | ({ type: 'timeline' } & HistoryTimelineEntry);

export type HistoryGroup = { heading?: string; items: HistoryItem[] };

export type HistoryOrder = 'highlights' | 'chronological';

/** The History order from `?order=`; anything but `chronological` is Highlights. */
export function parseOrder(value: string | null): HistoryOrder {
	return value === 'chronological' ? 'chronological' : 'highlights';
}

/**
 * The History on `/cv` (Decision 0018). Highlights: Projects (in the given `/work` order), then
 * Timeline entries as Experience (in the given newest-first order); an empty group is left out.
 * Chronological: one group with no heading, both types mixed, newest `period.start` year first; on a
 * tie a Project comes before a Timeline entry, and each source keeps its given order.
 */
export function history(
	projects: HistoryProject[],
	timeline: HistoryTimelineEntry[],
	order: HistoryOrder
): HistoryGroup[] {
	if (order === 'chronological') {
		const items: HistoryItem[] = [
			...projects.map((project) => ({ type: 'project' as const, ...project })),
			...timeline.map((entry) => ({ type: 'timeline' as const, ...entry }))
		];
		// Array.prototype.sort is stable; the concatenation puts Projects first, so ties resolve to them.
		items.sort(newestFirst((item) => item.period.start));
		return items.length > 0 ? [{ items }] : [];
	}
	const groups: HistoryGroup[] = [
		{
			heading: 'Projects',
			items: projects.map((project) => ({ type: 'project' as const, ...project }))
		},
		{
			heading: 'Experience',
			items: timeline.map((entry) => ({ type: 'timeline' as const, ...entry }))
		}
	];
	return groups.filter((group) => group.items.length > 0);
}
