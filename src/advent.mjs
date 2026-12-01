// The calendar, worked out at build time. In December the site opens a day at a time: the build only makes the days up
// to today, on the event's clock (Europe/Paris), and a scheduled workflow (.github/workflows/advent-daily-build.yml)
// rebuilds it every morning. The rest of the year every day is built.
// `ADVENT_DAY=N` builds the days 1 to N whatever the date: a preview of a given day, or every day with 25.

export const LAST_DAY = 25;

/** The last day the build makes, 1 to 25. */
export function revealedDay(env = process.env, now = new Date()) {
	const forced = env.ADVENT_DAY?.trim();
	if (forced) {
		const n = Number(forced);
		if (!Number.isInteger(n) || n < 1 || n > LAST_DAY) throw new Error(`ADVENT_DAY must be a day from 1 to ${LAST_DAY}, not "${forced}"`);
		return n;
	}
	const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', month: 'numeric', day: 'numeric' }).formatToParts(now);
	const part = (type) => Number(parts.find((p) => p.type === type)?.value);
	return part('month') === 12 ? Math.min(part('day'), LAST_DAY) : LAST_DAY;
}

/** Days 1 to 7 are week 1, 8 to 14 week 2, 15 to 21 week 3, 22 to 25 week 4. */
export const weekOf = (day) => Math.ceil(day / 7);

/** The entry id of a day in the docs collection, e.g. `advent/week-1/day-1`. */
export const dayId = (day) => `advent/week-${weekOf(day)}/day-${day}`;

/** The URL of a day's page. */
export const dayHref = (day) => `/${dayId(day)}/`;

export const ADVENT_DAY = revealedDay();
