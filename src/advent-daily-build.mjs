// Opens the day of the calendar on the live site: if today's page is not there yet, it calls the Netlify build hook so
// that a new production build makes it (src/advent.mjs). Two clocks run it every December morning, so that one missing
// a run does not leave the day closed: the GitHub workflow .github/workflows/advent-daily-build.yml and the Netlify
// scheduled function netlify/functions/advent-daily-build.mjs. Each run looks first, so running it again changes nothing.
//
// From a shell: `NETLIFY_BUILD_HOOK=… node src/advent-daily-build.mjs [--force]`.

import { pathToFileURL } from 'node:url';
import { dayHref, revealedDay } from './advent.mjs';

export const SITE = 'https://adventofopensource.com';

/**
 * Builds the site if today's page is not live yet, or whatever the case with `force`.
 * @returns {Promise<'open' | 'triggered'>}
 */
export async function openToday({ hook, force = false, now = new Date(), title = 'Advent daily build', log = console.log }) {
	// Today on the event's clock, whatever ADVENT_DAY says; day 25 outside December.
	const day = revealedDay({}, now);
	const page = new URL(dayHref(day), SITE);
	const live = await fetch(page, { method: 'HEAD', cache: 'no-store', redirect: 'manual' });
	if (live.ok && !force) {
		log(`Day ${day} is already open: ${page}`);
		return 'open';
	}
	if (!hook) throw new Error('The Netlify build hook URL is not set.');
	const url = new URL(hook);
	url.searchParams.set('trigger_title', title);
	const build = await fetch(url, { method: 'POST', body: '{}' });
	if (!build.ok) throw new Error(`The Netlify build hook answered HTTP ${build.status}.`);
	log(`Day ${day} ${force ? 'rebuilt on request' : `was not open (HTTP ${live.status})`}: a production build has started.`);
	return 'triggered';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	await openToday({ hook: process.env.NETLIFY_BUILD_HOOK, force: process.argv.includes('--force') });
}
