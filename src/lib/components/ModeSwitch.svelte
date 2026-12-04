<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { base } from '$app/paths';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/tldr.js';
	import { tldrOn, switchTarget, rememberMode } from '$lib/mode.svelte.js';

	/** Fun mode ⇄ TL;DR: work and career land on their TL;DR section; back to fun keeps the page (or goes home from /tldr/). */
	let { variant = 'header' } = $props();
	const c = $derived(pick(copy));
	const path = $derived(page.url.pathname.slice(base.length) || '/');
	const tldr = $derived(tldrOn(path));
	const target = $derived(switchTarget(path));

	/**
	 * Read the target first, then flip the mode: flipping it rewrites this link's href (TL;DR → fun
	 * keeps the page), and the router must not follow the rewritten one.
	 * @param {MouseEvent} e
	 */
	function go(e) {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // new tab: plain link
		e.preventDefault();
		const to = target;
		rememberMode(tldr ? 'fun' : 'tldr');
		if (to !== path) goto(`${base}${to}`);
	}
</script>

<a
	class="mode {variant}"
	class:fun={tldr}
	href="{base}{target}"
	aria-label={tldr ? c.toFunAria : c.toTldrAria}
	onclick={go}>{tldr ? c.toFun : c.toTldr}</a>

<style>
	.mode {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		padding: 0 12px;
		color: var(--ink);
		border: 2px solid var(--ink);
		font-family: var(--mono);
		font-size: 13px;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		text-decoration: none;
		white-space: nowrap;
	}
	.mode:hover,
	.mode:focus-visible {
		background: var(--accent);
		color: var(--on-accent);
		border-color: var(--black);
	}
	/* footer: a plain text link */
	.mode.footer {
		min-height: 0;
		padding: 0;
		border: 0;
		font-weight: 500;
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.mode.footer:hover,
	.mode.footer:focus-visible {
		background: none;
		color: var(--ink);
		text-decoration-thickness: 2px;
	}
</style>
