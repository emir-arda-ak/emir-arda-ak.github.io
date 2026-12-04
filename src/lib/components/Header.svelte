<script>
	import { page } from '$app/state';
	import { base } from '$app/paths';
	import { navItems } from '$lib/config.js';
	import { t, pick } from '$lib/i18n/index.svelte.js';
	import tldrCopy from '$lib/i18n/pages/tldr.js';
	import { tldrOn, tldrNav } from '$lib/mode.svelte.js';
	import { ui, openTicket } from '$lib/ui.svelte.js';
	import Logo from './Logo.svelte';
	import LangToggle from './LangToggle.svelte';
	import LightSwitch from './LightSwitch.svelte';
	import MuteSwitch from './MuteSwitch.svelte';
	import MobileNav from './MobileNav.svelte';
	import { game, setGame } from '$lib/game.svelte.js';
	import { games } from '$lib/components/hobbies/data.js';
	import { gameBack } from '$lib/components/hobbies/sound.js';

	/** The game theme replaces the light switch: this button ejects it (visible only on themed pages, game-themes.css). */
	const gameName = $derived(games.find((x) => x.key === game.key)?.name.replace(/ \(\d{4}\)$/, '') ?? '');
	function eject() {
		gameBack();
		setGame('');
	}

	const path = $derived(page.url.pathname.slice(base.length) || '/');
	/** TL;DR mode: the nav only leads to the TL;DR page and its sections, no manual or hobbies */
	const tl = $derived(tldrOn(path));
	const tc = $derived(pick(tldrCopy));
	const items = $derived(
		tl
			? tldrNav.map((n) => ({ ...n, label: tc.nav[n.id], sub: tc.navSub[n.id] }))
			: navItems.map((n) => ({ ...n, label: t().nav[n.id], sub: t().navSub[n.id] }))
	);
	const home = $derived(tl ? '/tldr/' : '/');

	/** Which nav item is current (`/work/…` also counts as work). */
	const current = $derived.by(() => {
		if (tl) return path === '/tldr/' ? 'overview' : path.startsWith('/work/') ? 'work' : '';
		const hit = navItems.filter((n) => n.path !== '/' && path.startsWith(n.path));
		return hit[0]?.id ?? (path === '/' ? 'home' : '');
	});
</script>

<!-- no site-wide hover tick up here: the pointer crosses the bar constantly; the switches keep their own click sounds -->
<header class="header" data-sfx="off">
	<a class="brand" href="{base}{home}" aria-label={t().a11y.home}>
		<Logo size={44} />
		<span>EMIR AK</span>
	</a>

	<nav class="desk" aria-label={t().a11y.mainNav}>
		{#each items as item (item.id)}
			<a href="{base}{item.path}" aria-current={current === item.id ? 'page' : undefined} class:on={current === item.id}>
				{item.label}
			</a>
		{/each}
	</nav>

	<div class="tools">
		<span class="desk-only"><LangToggle /></span>
		<span class="mob-only"><LangToggle compact /></span>
		<LightSwitch />
		<MuteSwitch />
		{#if game.key}
			<button type="button" class="eject" aria-label={t().eject.replace('{g}', gameName)} title={t().eject.replace('{g}', gameName)} onclick={eject}>
				<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 4 L21 15 H3 Z" /><rect x="3" y="18" width="18" height="3" /></svg>
			</button>
		{/if}
		{#if !tl}
			<!-- the ticket is the fun site's way to get in touch; TL;DR lists LinkedIn and GitHub instead -->
			<span class="desk-only"><button type="button" class="btn-accent ticket" onclick={openTicket}>{t().ticketCta}</button></span>
		{/if}
		<button
			type="button"
			class="burger mob-only"
			aria-label={t().a11y.menuOpen}
			aria-expanded={ui.navOpen}
			aria-controls="ak-nav"
			onclick={() => (ui.navOpen = true)}>
			<svg width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M0 2h20M0 8h20M0 14h20" /></svg>
		</button>
	</div>
</header>

<MobileNav {current} {items} {home} ticket={!tl} />

<style>
	.header {
		position: sticky;
		top: 0;
		z-index: 100;
		height: var(--header-h);
		padding: 0 var(--pad-r) 0 var(--pad);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		background: var(--paper);
		border-bottom: var(--rule) solid var(--ink);
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 14px;
		text-decoration: none;
		color: var(--ink);
	}
	.brand span {
		font-weight: 900;
		font-stretch: 125%;
		font-size: 20px;
		letter-spacing: 0.02em;
		white-space: nowrap;
	}
	.desk {
		display: flex;
		gap: clamp(14px, 2.2vw, 36px);
		font-family: var(--mono);
		font-size: 14px;
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}
	.desk a {
		padding: 4px 8px;
		text-decoration: none;
		white-space: nowrap;
	}
	.desk a:hover {
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 4px;
	}
	.desk a.on {
		background: var(--accent);
		color: var(--on-accent);
	}
	.tools {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.ticket {
		margin-right: 5px;
	}
	/* only shown on pages that follow the game theme (game-themes.css) */
	.eject {
		width: 44px;
		height: 44px;
		display: none;
		align-items: center;
		justify-content: center;
		flex: none;
		padding: 0;
		background: transparent;
		color: var(--ink);
		border: 2px solid var(--ink);
		cursor: var(--cur-pointer, pointer);
	}
	.eject:hover,
	.eject:focus-visible {
		background: var(--accent);
		color: var(--on-accent);
	}
	.eject:active svg {
		transform: translateY(-3px);
	}
	.burger {
		width: 44px;
		height: 44px;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0;
		background: var(--accent);
		color: var(--black);
		border: 2px solid var(--ink);
	}
	.mob-only {
		display: none;
	}
	.desk-only {
		display: contents;
	}
	/* burger below 1220px: the German nav and the tools need the room */
	@media (max-width: 1220px) {
		.desk {
			display: none;
		}
		.desk-only {
			display: none;
		}
		.mob-only {
			display: flex;
		}
		.tools {
			gap: 8px;
		}
	}
	@media (max-width: 760px) {
		.brand :global(svg) {
			width: 36px;
			height: 36px;
		}
		.brand span {
			font-size: 17px;
		}
		.brand {
			gap: 10px;
		}
	}
	/* very small phones: language, bulb, speaker and menu need the room, the monogram stays */
	@media (max-width: 350px) {
		.brand span {
			display: none;
		}
	}
</style>
