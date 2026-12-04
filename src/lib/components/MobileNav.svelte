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
	<div id="ak-nav" class="nav" role="dialog" aria-modal="true" aria-label={t().a11y.mainNav}>
		<div class="watermark" aria-hidden="true"><Logo size={380} /></div>
		<div class="top">
			<a class="brand" href="{base}{home}" onclick={() => (ui.navOpen = false)}><Logo size={36} /><span>EMIR AK</span></a>
			<button bind:this={closeBtn} type="button" class="x" aria-label={t().a11y.menuClose} onclick={close}>
				<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16" /></svg>
			</button>
		</div>
		<div class="where mono"><span class="acc">{t().navMobile.where}</span><span>{t().navMobile.here}{items.find((i) => i.id === current)?.label ?? ''}</span></div>
		<nav aria-label={t().a11y.mainNav}>
			{#each items as item, i (item.id)}
				<a
					href="{base}{item.path}"
					class="item"
					class:on={current === item.id}
					aria-current={current === item.id ? 'page' : undefined}
					style="animation-delay:{120 + i * 60}ms"
					onclick={() => (ui.navOpen = false)}>
					<span class="txt"><span class="big">{item.label}</span><span class="sub">{item.sub}</span></span>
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
				<div class="note mono">{t().navMobile.intro}<br />{t().navMobile.intro2}</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.nav {
		--ink: var(--paper-c);
		--paper: var(--black);
		--muted-2: #9a9994;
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
	.watermark {
		position: absolute;
		right: -110px;
		bottom: -70px;
		opacity: 0.07;
		transform: rotate(-8deg);
		pointer-events: none;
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
	.where {
		position: relative;
		padding: 26px 16px 10px;
		display: flex;
		justify-content: space-between;
		font-size: 12px;
		letter-spacing: 0.08em;
		color: var(--muted-2);
	}
	.acc {
		color: var(--accent);
	}
	nav {
		position: relative;
		border-bottom: 2px solid var(--nav-rule, #2a2a28);
	}
	.item {
		display: grid;
		padding: 16px 16px 14px;
		border-top: 2px solid var(--nav-rule, #2a2a28);
		text-decoration: none;
		animation: in 460ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	@keyframes in {
		0% { opacity: 0; transform: translateX(60px) rotate(4deg); }
		100% { opacity: 1; transform: none; }
	}
	.item.on {
		background: var(--accent);
		color: var(--black);
	}
	.item:active {
		background: var(--nav-press, #1c1c1c);
	}
	.txt {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.big {
		font-size: clamp(40px, 12vw, 48px);
		line-height: 0.88;
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: -0.04em;
	}
	.sub {
		font-family: var(--mono);
		font-size: 11px;
		letter-spacing: 0.06em;
		opacity: 0.75;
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
		box-shadow: 5px 5px 0 var(--paper-c);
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
	.note {
		font-size: 11px;
		line-height: 1.5;
		text-align: right;
		text-transform: none;
		letter-spacing: 0;
		color: var(--muted-2);
	}
</style>
