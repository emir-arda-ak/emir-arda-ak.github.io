<script>
	import { base } from '$app/paths';
	import { t } from '$lib/i18n/index.svelte.js';
	import { ui, openTicket } from '$lib/ui.svelte.js';
	import Logo from './Logo.svelte';
	import LangToggle from './LangToggle.svelte';
	import ModeSwitch from './ModeSwitch.svelte';

	/** items: the nav for the current mode (fun or TL;DR), each with its label and sub line */
	let { current = '', items = [], home = '/', ticket = true } = $props();
	/** @type {HTMLButtonElement | undefined} */
	let closeBtn = $state();

	function close() {
		ui.navOpen = false;
		/** @type {HTMLElement|null} */ (document.querySelector('[aria-controls="ak-nav"]'))?.focus();
	}

	$effect(() => {
		if (!ui.navOpen) return;
		document.body.style.overflow = 'hidden';
		closeBtn?.focus();
		/** @param {KeyboardEvent} e */
		const onKey = (e) => e.key === 'Escape' && close();
		window.addEventListener('keydown', onKey);
		return () => {
			document.body.style.overflow = '';
			window.removeEventListener('keydown', onKey);
		};
	});
</script>

{#if ui.navOpen}
	<!-- quiet on purpose: the pages, the ticket and the two switches, nothing else competes with them
	     (no "where to" line, no sub lines, no watermark, no note) -->
	<div id="ak-nav" class="nav" role="dialog" aria-modal="true" aria-label={t().a11y.mainNav}>
		<div class="top">
			<a class="brand" href="{base}{home}" onclick={() => (ui.navOpen = false)}><Logo size={36} /><span>EMIR AK</span></a>
			<button bind:this={closeBtn} type="button" class="x" aria-label={t().a11y.menuClose} onclick={close}>
				<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16" /></svg>
			</button>
		</div>
		<nav aria-label={t().a11y.mainNav}>
			{#each items as item, i (item.id)}
				<a
					href="{base}{item.path}"
					class="item"
					class:on={current === item.id}
					aria-current={current === item.id ? 'page' : undefined}
					style="animation-delay:{120 + i * 60}ms"
					onclick={() => (ui.navOpen = false)}>
					<span class="big">{item.label}</span>
				</a>
			{/each}
		</nav>
		<div class="bottom">
			{#if ticket}
			<button type="button" class="ticket" onclick={openTicket}>
				<span>{t().ticketCta}</span>
				<svg width="26" height="18" viewBox="0 0 22 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 1h20v4a3 3 0 0 0 0 6v4H1v-4a3 3 0 0 0 0-6z" /><path d="M14 2v12" stroke-dasharray="2 2" /></svg>
			</button>
			{/if}
			<div class="row">
				<span class="switches"><LangToggle /><span role="presentation" onclick={() => (ui.navOpen = false)}><ModeSwitch /></span></span>
			</div>
		</div>
	</div>
{/if}

<style>
	.nav {
		--ink: var(--paper-c);
		--paper: var(--black);
		position: fixed;
		inset: 0;
		z-index: 400;
		display: flex;
		flex-direction: column;
		/* vertical scroll only: the watermark and the skewed rows stick out on the right on purpose */
		overflow: hidden auto;
		overscroll-behavior: contain;
		background: var(--black);
		color: var(--paper-c);
		animation: wipe 420ms cubic-bezier(0.7, 0, 0.2, 1) both;
	}
	@keyframes wipe {
		0% { clip-path: polygon(100% 0, 100% 0, 100% 0); }
		100% { clip-path: polygon(-120% 0, 100% 0, 100% 220%); }
	}
	.top {
		position: relative;
		height: 64px;
		flex: none;
		padding: 0 16px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		border-bottom: 3px solid var(--paper-c);
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		text-decoration: none;
		font-weight: 900;
		font-stretch: 125%;
		font-size: 17px;
	}
	.x {
		width: 44px;
		height: 44px;
		padding: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--accent);
		color: var(--black);
		border: 2px solid var(--paper-c);
	}
	nav {
		position: relative;
		margin-top: 20px;
		border-bottom: 2px solid var(--nav-rule, #2a2a28);
	}
	.item {
		position: relative;
		display: grid;
		padding: 18px 16px 16px;
		border-top: 2px solid var(--nav-rule, #2a2a28);
		text-decoration: none;
		animation: in 460ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	@keyframes in {
		0% { opacity: 0; transform: translateX(60px) rotate(4deg); }
		100% { opacity: 1; transform: none; }
	}
	/* the page you are on: lime type and a lime edge on the left, no full lime bar */
	.item.on {
		color: var(--accent);
		box-shadow: inset 6px 0 0.6px var(--accent);
	}
	.item:active {
		background: var(--nav-press, #1c1c1c);
	}
	.big {
		font-size: clamp(40px, 12vw, 48px);
		line-height: 0.88;
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: -0.04em;
	}
	.bottom {
		position: relative;
		margin-top: auto;
		padding: 24px 16px 22px;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.ticket {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 56px;
		padding: 0 18px;
		background: var(--accent);
		color: var(--black);
		border: 3px solid var(--paper-c);
		box-shadow: 5px 5px 0.6px var(--paper-c);
		font-weight: 900;
		font-size: 18px;
		text-transform: uppercase;
		transform: rotate(-1deg);
	}
	.ticket:active {
		transform: translate(3px, 3px);
		box-shadow: none;
	}
	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.switches {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	/* tablet and up: no full-width strip. One line: the switches on the left, the ticket at its own
	   size bottom right, diagonal to the close button, tilted so it breaks out of the line */
	@media (min-width: 700px) {
		.bottom {
			flex-direction: row-reverse;
			align-items: center;
			justify-content: space-between;
			gap: 24px;
			padding: 40px 16px 36px;
		}
		.ticket {
			gap: 28px;
			height: 72px;
			padding: 0 26px 0 30px;
			font-size: 22px;
			font-stretch: 125%;
			letter-spacing: 0.01em;
			box-shadow: 6px 6px 0.6px var(--paper-c);
			transform: rotate(-2deg);
		}
		.ticket svg {
			width: 34px;
			height: 24px;
		}
		.ticket:active {
			transform: rotate(-2deg) translate(4px, 4px);
		}
		/* the switches grow a step so they hold their own next to the ticket */
		.switches {
			gap: 12px;
		}
		.switches :global(.group button) {
			width: 52px;
			height: 52px;
			font-size: 15px;
		}
		.switches :global(.mode) {
			min-height: 52px;
			padding: 0 18px;
			font-size: 14px;
		}
	}
</style>
