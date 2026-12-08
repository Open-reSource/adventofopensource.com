// The structured data of a day's page: an Article that is part of the event, and its breadcrumb trail, as one @graph.

const EVENT = 'Advent of Open Source';
const PUBLISHER = { '@type': 'Organization', name: 'Open {re}Source', url: 'https://openresource.dev/' };

/** The day's date: day N of the event is N December of its year. */
export const dayDate = (day, year) => `${year}-12-${String(day).padStart(2, '0')}`;

/**
 * @param {{ origin: string, url: string, image: string, title: string, description: string, day: number, year: number }} p
 *   `url` and `image` are absolute; `title` is the page's, "Day 2: …".
 */
export function dayGraph({ origin, url, image, title, description, day, year }) {
	const date = dayDate(day, year);
	return {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'Article',
				headline: title,
				description,
				image,
				datePublished: date,
				dateModified: date,
				author: PUBLISHER,
				publisher: PUBLISHER,
				mainEntityOfPage: url,
				isPartOf: { '@type': 'CreativeWorkSeries', name: EVENT, url: origin },
				position: day,
			},
			{
				'@type': 'BreadcrumbList',
				itemListElement: [
					{ '@type': 'ListItem', position: 1, name: EVENT, item: origin },
					{ '@type': 'ListItem', position: 2, name: 'Advent', item: new URL('/advent/', origin).href },
					{ '@type': 'ListItem', position: 3, name: title, item: url },
				],
			},
		],
	};
}

/** JSON for a <script type="application/ld+json">: `<` escaped so the data cannot close the tag. */
export const toJsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
