import { getSite } from '$lib/content/load';
import { robotsTxt } from './robots';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = () =>
	new Response(robotsTxt(getSite().url), { headers: { 'Content-Type': 'text/plain' } });
