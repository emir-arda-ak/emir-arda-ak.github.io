<script>
	/**
	 * Small line icons for the TL;DR pages: one 24px grid, 2px stroke, square ends and corners
	 * (no round caps: the circle stays the logo's). Decorative only, the text next to them carries the meaning.
	 */
	let { name, size = 20 } = $props();

	/** @type {Record<string, string>} */
	const P = {
		dial: 'M12 3v4M12 17v4M3 12h4M17 12h4M7 7h10v10H7zM12 10v2',
		list: 'M4 5h16M4 10h16M4 15h10M4 20h7',
		mail: 'M3 5h18v14H3zM3 5l9 8 9-8',
		profile: 'M3 4h18v16H3zM7 9h4v4H7zM14 9h3M14 13h3M7 16h10',
		code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
		briefcase: 'M3 7h18v13H3zM8 7V4h8v3M3 12h18',
		cap: 'M2 9l10-5 10 5-10 5zM6 11v6l6 3 6-3v-6M22 9v6',
		civil: 'M12 4l9.5 16h-19z',
		chip: 'M7 7h10v10H7zM10 10h4v4h-4zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
		web: 'M3 4h18v16H3zM3 8h18M6 6h1M9 6h1',
		search: 'M4 4h10v10H4zM14 14l6 6',
		game: 'M3 7h18v10H3zM7 10v4M5 12h4M15 11h1M18 13h1',
		calendar: 'M3 5h18v15H3zM3 10h18M8 3v4M16 3v4',
		user: 'M8 4h8v8H8zM4 21v-3l4-3h8l4 3v3',
		team: 'M4 5h6v6H4zM14 5h6v6h-6zM2 20v-3l3-3h4l3 3v3M12 20v-3l3-3h4l3 3v3',
		building: 'M4 21V3h11v18M15 9h5v12M2 21h20M8 7h3M8 11h3M8 15h3',
		tag: 'M3 3h9l9 9-9 9-9-9zM7 7h2v2H7z',
		external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
		arrow: 'M4 12h15M13 6l6 6-6 6',
		back: 'M20 12H5M11 6l-6 6 6 6',
		ticket: 'M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4zM15 7v10',
		bolt: 'M13 2L4 14h7l-1 8 9-12h-7z'
	};
</script>

<svg class="ico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" focusable="false"><path d={P[name]} /></svg>

<style>
	.ico {
		flex: none;
		display: block;
		max-width: none;
	}
</style>
