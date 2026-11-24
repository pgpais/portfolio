import { describe, expect, it } from 'vitest';
import type { Project, Publication } from '$lib/content/schemas';
import { projectData, publicationData } from '$lib/content/test-fixtures/content';
import { neighbours, relatedResearch } from './project';

const project = (slug: string) => ({ ...projectData(), slug }) as unknown as Project;
const publication = (id: string, slug?: string) =>
	publicationData({ id, project: slug }) as unknown as Publication;

describe('neighbours', () => {
	const projects = [project('a'), project('b'), project('c')];

	it('loops from the last Project to the first and back', () => {
		expect(neighbours(projects, 'c').next.slug).toBe('a');
		expect(neighbours(projects, 'a').previous.slug).toBe('c');
		expect(neighbours(projects, 'b')).toMatchObject({
			previous: { slug: 'a' },
			next: { slug: 'c' }
		});
	});
});

describe('relatedResearch', () => {
	it('keeps only Publications for this Project', () => {
		const publications = [publication('one', 'a'), publication('two', 'b'), publication('three')];
		expect(relatedResearch(publications, 'a').map((p) => p.id)).toEqual(['one']);
		expect(relatedResearch(publications, 'zzz')).toEqual([]);
	});
});
