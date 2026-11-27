/** One static page: its URL path, its label in the nav and footer, and whether the Header nav lists it. */
export interface PageEntry {
	path: string;
	label: string;
	nav: boolean;
}

/** The page list: the static pages the Header, Footer, 404 page and sitemap read. Add a new page here once. */
export const PAGES: PageEntry[] = [
	{ path: '/', label: 'Home', nav: false },
	{ path: '/work/', label: 'Work', nav: true },
	{ path: '/research/', label: 'Research', nav: true },
	{ path: '/cv/', label: 'CV', nav: true },
	{ path: '/freelance/', label: 'Freelance', nav: false },
	{ path: '/contact/', label: 'Contact', nav: true }
];

/** The CV file in `static/`. */
export const CV_PATH = '/Pedro_Pais_CV.pdf';

/** The label of a page in `PAGES`; throws for a path that is not in the list. */
export function pageLabel(path: string): string {
	const entry = PAGES.find((page) => page.path === path);
	if (!entry) throw new Error(`No page ${path} in PAGES`);
	return entry.label;
}
