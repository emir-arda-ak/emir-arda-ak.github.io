<script>
	import '@fontsource-variable/archivo/standard.css';
	import '@fontsource-variable/jetbrains-mono';
	import '../app.css';
	import '$lib/game-themes.css';
	import '$lib/cursors.css';
	import { onMount } from 'svelte';
	import { initTheme } from '$lib/theme.svelte.js';
	import { initLang, t } from '$lib/i18n/index.svelte.js';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import TicketOverlay from '$lib/components/TicketOverlay.svelte';
	import PageShutter from '$lib/components/PageShutter.svelte';
	import { installHoverSounds } from '$lib/sfx.js';
	import { installCursorPress } from '$lib/cursor.js';
	import { installExternalLinks } from '$lib/externalLinks.js';
	import { installAccordions } from '$lib/accordion.js';
	import { installImageSkeletons } from '$lib/imageSkeleton.js';
	import { page } from '$app/state';
	import { game, initGame } from '$lib/game.svelte.js';
	import { refit } from '$lib/actions/fit.js';
	import { initMode, mode, rememberMode, sharedPage } from '$lib/mode.svelte.js';
	import { base } from '$app/paths';

	let { children } = $props();

	onMount(() => {
		initTheme();
		initLang();
		initGame();
		initMode(); // fun or TL;DR, picked in the menu on / for this session
		const offHover = installHoverSounds(); // hover tick for every button and link
		const offPress = installCursorPress(); // pressed state for the custom cursors
		const offLinks = installExternalLinks(); // links to other sites open in a new tab
		const offAccordions = installAccordions(); // <details> slide open and shut (shadcn-like)
		const offSkeletons = installImageSkeletons(); // images still loading show a pulsing block
		// Chrome does not repaint a styled page scrollbar when only its colour variables change.
		// Light/dark or a game theme switch rebuilds it once (no paint in between, scroll position kept).
		const root = document.documentElement;
		const mo = new MutationObserver(() => {
			const y = root.scrollTop;
			root.style.overflow = 'hidden';
			void root.offsetWidth;
			root.style.overflow = '';
			root.scrollTop = y;
		});
		mo.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-game'] });
		return () => {
			offHover();
			offPress();
			offLinks();
			offAccordions();
			offSkeletons();
			mo.disconnect();
		};
	});

	// game theme (picked on the hobbies page) → <html data-game>, current route → <html data-page>.
	// game-themes.css decides which pages follow the theme.
	$effect(() => {
		const root = document.documentElement;
		if (game.key) root.dataset.game = game.key;
		else delete root.dataset.game;
		refit(); // theme fonts change text widths
		// the theme fonts (self-hosted), loaded only once a theme is picked; fit again once they are in
		if (game.key) import('$lib/game-fonts.css').then(() => document.fonts.ready).then(refit);
	});
	$effect(() => {
		document.documentElement.dataset.page = page.route.id ?? '';
	});
	// TL;DR mode only spans the TL;DR page and the case studies; any fun-only page switches the header back
	$effect(() => {
		const p = page.url.pathname.slice(base.length) || '/';
		if (mode.v === 'tldr' && !sharedPage(p)) rememberMode('fun');
	});
</script>

<svelte:head>
	<meta name="description" content={t().meta.description} />
	<!-- link previews (LinkedIn, Slack, messengers): absolute URLs from the prerender origin in svelte.config.js;
	     og:title comes from each page next to its <title> -->
	<link rel="canonical" href={page.url.origin + page.url.pathname} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Emir Ak" />
	<meta property="og:url" content={page.url.origin + page.url.pathname} />
	<meta property="og:description" content={t().meta.description} />
	<!-- base is relative on prerendered pages (../..), so resolve it against the page URL -->
	<meta property="og:image" content={new URL(`${base}/og.png`, page.url).href} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<a class="skip" href="#main">{t().a11y.skip}</a>
<Header />
<main id="main" tabindex="-1">
	{@render children()}
</main>
<Footer />
<TicketOverlay />
<!-- page transition: the diagonal shutter -->
<PageShutter />

<style>
	main:focus {
		outline: none;
	}
</style>
