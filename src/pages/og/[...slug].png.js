// The site's Open Graph route, in place of the integration's (which steps aside when the site has one here): the site
// card and the Advent page keep the package's paper cards; each day gets its letter (src/lib/og-day.js).
import { getCollection } from 'astro:content';
import config from 'virtual:deramond/config';
import { ogResponse } from '@deramond.dev/astro/og';
import { dayCard } from '../../lib/og-day.js';

export const prerender = true;

const host = (url) => (url ? url.replace(/^https?:\/\//, '').replace(/\/$/, '') : undefined);
const HEADERS = { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable' };

export async function getStaticPaths() {
	const site = host(import.meta.env.SITE) ?? config.site.name;
	const url = `${site}${config.base}`.replace(/\/$/, '');
	const card = config.og;
	const paths = [{
		params: { slug: 'index' },
		props: { kind: 'site', name: card.name, title: card.title ?? config.site.name, accent: card.accent, subtitle: card.subtitle ?? config.site.description, url, art: card.art },
	}];
	const groups = config.docs.sidebar;
	const entries = (await getCollection(config.docs.collection)).filter((e) => !(import.meta.env.PROD && e.data.draft));
	for (const e of entries) {
		const group = groups.find((g) => g.items.includes(e.id));
		const day = /^advent\/week-(\d+)\/day-(\d+)$/.exec(e.id);
		if (day) {
			const [, week, n] = day;
			const [, weekLabel = ''] = /^Week \d+:\s*(.*)$/.exec(group?.label ?? '') ?? [];
			paths.push({
				params: { slug: e.id },
				props: {
					kind: 'day', day: Number(n), week: Number(week), weekLabel,
					title: e.data.title.replace(/^Day \d+:\s*/, ''), sub: e.data.description, url: `${url}/${e.id}`, site: config.site.name,
				},
			});
		} else {
			paths.push({
				params: { slug: e.id },
				props: { title: e.data.title, sub: e.data.description, eyebrow: { label: [config.site.name, group?.label ?? 'Docs'].join(' · ') }, url: `${url}/${e.id}`, art: card.art },
			});
		}
	}
	return paths;
}

export const GET = ({ props }) =>
	props.kind === 'day'
		? new Response(dayCard({ ...props, mark: config.brand.mark }), { headers: HEADERS })
		: ogResponse({ ...props, mark: config.brand.mark, palette: config.palette, look: config.look });
