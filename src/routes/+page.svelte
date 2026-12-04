<script>
	/*
	 * The start page before the Swiss-first redesign of 2026-12-02, back since 2026-12-04, without the
	 * small labels above the section headings (the one thing kept from the redesign).
	 * Components: lib/components/legacy-home, copy: i18n/pages/legacy-home.js on top of the site copy.
	 * The redesigned version was set aside before launch (2026-12-04).
	 */
	import { t } from '$lib/components/legacy-home/t.svelte.js';
	import Hero from '$lib/components/legacy-home/Hero.svelte';
	import About from '$lib/components/legacy-home/About.svelte';
	import Posters from '$lib/components/legacy-home/Posters.svelte';
	import Tools from '$lib/components/legacy-home/Tools.svelte';
	import OffTheWall from '$lib/components/legacy-home/OffTheWall.svelte';
	import NextStop from '$lib/components/legacy-home/NextStop.svelte';
	import CaseNav from '$lib/components/case/CaseNav.svelte';
	import ModeMenu from '$lib/components/ModeMenu.svelte';

	/* the same section index as on the case studies: it shows right away that the page goes on below the hero */
	const SECTIONS = ['#top', '#about', 'section.wall', '#tools', '#more', '#ticket'];
	const sections = $derived(/** @type {[string, string][]} */ (SECTIONS.map((sel, i) => [sel, t().homeNav[i]])));
</script>

<svelte:head><title>{t().meta.title}</title><meta property="og:title" content="{t().meta.title}" /></svelte:head>

<Hero />
<About />
<Posters />
<Tools />
<OffTheWall />
<NextStop />
<!-- phones: no chip, it only covered the running text there -->
<CaseNav {sections} phone={false} />
<!-- first screen of a session: fun mode or TL;DR -->
<ModeMenu />
