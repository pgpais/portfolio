import { getResearchPdf } from '$lib/content/media';
import type { PageLoad } from './$types';

export const trailingSlash = 'always';

// An author PDF's URL can't come from a server load, so it is added here.
export const load: PageLoad = ({ data }) => ({
	...data,
	publications: data.publications.map((publication) => ({
		...publication,
		pdfUrl: publication.pdf ? getResearchPdf(publication.pdf) : undefined
	}))
});
