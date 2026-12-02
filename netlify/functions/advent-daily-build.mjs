// The second clock that opens the day of the calendar (src/advent-daily-build.mjs), next to the GitHub workflow, whose
// scheduled runs can start late or not at all. Netlify runs it on the published production deploy only, at minutes the
// workflow does not use, and it does nothing when the day is already open.
// Needs the environment variable ADVENT_BUILD_HOOK, with the Functions scope, set to the URL of a build hook on the
// production branch (the same one as the workflow's NETLIFY_BUILD_HOOK secret).

import { openToday } from '../../src/advent-daily-build.mjs';

export default async () => {
	await openToday({ hook: process.env.ADVENT_BUILD_HOOK, title: 'Advent daily build (Netlify)' });
};

// UTC: 04:23, 05:23 and 06:23 in Paris, from 1 to 25 December.
export const config = { schedule: '23 3,4,5 1-25 12 *' };
