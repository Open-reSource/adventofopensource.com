// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import deramond from '@deramond.dev/astro/integration';
import { ADVENT_DAY, dayHref, dayId } from './src/advent.mjs';

// The top bar's numbered links, on the site's own pages and, as the docs tabs, on the days' pages.
const nav = [
	{ label: 'Advent', href: '/advent/' },
	{ label: 'Day 1', href: '/advent/week-1/day-1/' },
	{ label: 'Open {re}Source', href: 'https://openresource.dev' },
];

// The four weeks of the calendar, in the sidebar.
const weeks = [
	{ label: 'Week 1: The Snowglobe Foundations', days: [1, 2, 3, 4, 5, 6, 7] },
	{ label: 'Week 2: The Gears of Perfection', days: [8, 9, 10, 11, 12, 13, 14] },
	{ label: 'Week 3: The Chorus of Contribution', days: [15, 16, 17, 18, 19, 20, 21] },
	{ label: 'Week 4: The Evergrowing Grove', days: [22, 23, 24, 25] },
];

// https://astro.build/config
export default defineConfig({
	site: 'https://adventofopensource.com',
	integrations: [
		mdx(),
		sitemap(),
		deramond({
			site: {
				name: 'Advent of Open Source',
				description:
					'A community-driven event: a challenge a day in December, in three tracks, to introduce newcomers to open source and help every participant create or enhance their repositories.',
			},
			brand: {
				mark: './src/brand/mark.svg',
				favicons: './src/brand/favicons/',
				accounts: [
					{ label: 'GitHub', href: 'https://github.com/Open-reSource/adventofopensource.com' },
					{ label: 'Discord', href: 'https://discord.gg/fpUDwEMGwE' },
					{ label: 'Bluesky', href: 'https://bsky.app/profile/openresource.dev' },
					{ label: 'Mastodon', href: 'https://fosstodon.org/@openresource' },
					{ label: 'LinkedIn', href: 'https://www.linkedin.com/company/open-re-source/' },
					{ label: 'X', href: 'https://x.com/open_resource' },
					{ label: 'Threads', href: 'https://www.threads.net/@openresource' },
				],
				// The home page's JSON-LD names the organisation behind the event; the accounts above are its own.
				identity: { type: 'Organization', name: 'Open {re}Source', url: 'https://openresource.dev/' },
				twitter: '@JulienDeramond',
			},
			nav,
			footer: {
				columns: [
					{
						title: 'Advent',
						links: [
							{ label: 'About', href: '/advent/' },
							{ label: 'Day 1', href: '/advent/week-1/day-1/' },
							// The last day built: today in December, day 25 the rest of the year.
							...(ADVENT_DAY > 1 ? [{ label: `Day ${ADVENT_DAY}`, href: dayHref(ADVENT_DAY) }] : []),
						],
					},
					{
						title: 'Community',
						links: [
							{ label: 'Open {re}Source', href: 'https://openresource.dev' },
							{ label: 'Become a sponsor', href: 'https://github.com/sponsors/Open-reSource' },
							{ label: 'Cookie policy', href: '/cookie-policy/' },
						],
					},
				],
				copyright: '2024-present © Open {re}Source',
				meta: 'An Open {re}Source event',
			},
			docs: {
				route: '',
				status: false,
				tabs: nav,
				edit: { repo: 'Open-reSource/adventofopensource.com' },
				// The weeks begun and their days up to the last one built.
				sidebar: [
					{ label: 'Advent', items: ['advent'] },
					...weeks
						.map(({ label, days }) => ({ label, items: days.filter((day) => day <= ADVENT_DAY).map(dayId) }))
						.filter((week) => week.items.length > 0),
				],
			},
			og: {
				name: 'Advent of Open Source',
				title: 'Twenty-five days',
				accent: 'of open source.',
				subtitle: 'A challenge a day, in three tracks, to create or enhance your repositories.',
			},
			// Light, Dark and Auto. The event's winter colours override the paper look's custom properties in site.css.
			look: 'paper',
			css: ['./src/styles/site.css'],
			head: [
				{ tag: 'meta', attrs: { name: 'twitter:site', content: '@open_resource' } },
				{ tag: 'meta', attrs: { name: 'fediverse:creator', content: '@openresource@fosstodon.org' } },
			],
		}),
	],
});
