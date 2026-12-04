<script>
	import { LOGO_D } from '$lib/logoPath.js';

	/**
	 * The six plush prizes of the claw machine, drawn on one 60×60 grid: soft shapes, a dashed seam
	 * a little inside each outline, tokens only (paper, ink, accent), so dark mode and the game themes follow.
	 * Soft corners are allowed here: this is an in-world object, like the other game UIs.
	 * @type {{ id: import('./claw.svelte.js').Prize, size?: number }}
	 */
	let { id, size = 56 } = $props();
</script>

<svg class="plush" viewBox="0 0 60 60" width={size} height={size} aria-hidden="true" focusable="false">
	{#if id === 'emir'}
		<!-- Mini-Emir: looks away, like a good introvert -->
		<rect class="body" x="14" y="30" width="32" height="26" rx="9" />
		<rect class="seam" x="17" y="33" width="26" height="20" rx="6" />
		<rect class="body" x="12" y="5" width="36" height="30" rx="12" />
		<rect class="seam" x="15" y="8" width="30" height="24" rx="9" />
		<rect class="ink" x="31" y="17" width="4" height="4" />
		<rect class="ink" x="40" y="17" width="4" height="4" />
		<path class="line" d="M33 27 h8" />
		<text class="tag" x="30" y="49" text-anchor="middle">AK</text>
	{:else if id === 'level'}
		<!-- the spirit level from the About photo, bubble dead centre -->
		<rect class="lime" x="3" y="20" width="54" height="20" rx="7" />
		<rect class="seam" x="6" y="23" width="48" height="14" rx="5" />
		<rect class="vial" x="20" y="25" width="20" height="10" rx="5" />
		<rect class="ink" x="27.5" y="27.5" width="5" height="5" rx="2.5" />
		<path class="line" d="M24 25 v10 M36 25 v10" />
	{:else if id === 'pawn'}
		<!-- a chess pawn, the London System kind -->
		<rect class="body" x="20" y="5" width="20" height="20" rx="10" />
		<rect class="seam" x="23" y="8" width="14" height="14" rx="7" />
		<path class="body" d="M22 26 h16 l6 22 h-28 z" />
		<rect class="body" x="10" y="46" width="40" height="10" rx="4" />
		<rect class="seam" x="13" y="48.5" width="34" height="5" rx="2" />
	{:else if id === 'dumbbell'}
		<!-- a dumbbell full of cotton -->
		<rect class="body" x="14" y="26" width="32" height="8" rx="3" />
		<rect class="ink" x="4" y="14" width="12" height="32" rx="5" />
		<rect class="ink" x="44" y="14" width="12" height="32" rx="5" />
		<rect class="seam-light" x="7" y="17" width="6" height="26" rx="3" />
		<rect class="seam-light" x="47" y="17" width="6" height="26" rx="3" />
	{:else if id === 'keycap'}
		<!-- one keycap, the rest of the keyboard is on order -->
		<path class="body" d="M6 52 L12 12 h36 l6 40 z" />
		<rect class="top" x="15" y="15" width="30" height="26" rx="5" />
		<rect class="seam" x="18" y="18" width="24" height="20" rx="3" />
		<text class="key" x="30" y="33" text-anchor="middle">K</text>
	{:else}
		<!-- the AK knob as a cushion -->
		<rect class="lime" x="3" y="3" width="54" height="54" rx="14" />
		<rect class="seam" x="7" y="7" width="46" height="46" rx="11" />
		<path class="ink" fill-rule="evenodd" d={LOGO_D} transform="translate(12 12) scale(0.0451)" />
	{/if}
</svg>

<style>
	.plush {
		display: block;
		max-width: none;
		overflow: visible;
	}
	.body,
	.top {
		fill: var(--card);
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.top {
		fill: var(--paper);
		stroke-width: 2;
	}
	.lime {
		fill: var(--accent);
		stroke: var(--black);
		stroke-width: 2.5;
	}
	.vial {
		fill: var(--card);
		stroke: var(--black);
		stroke-width: 2;
	}
	.ink {
		fill: var(--ink);
	}
	.lime ~ .ink,
	.vial ~ .ink {
		fill: var(--black);
	}
	.seam,
	.seam-light {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1;
		stroke-dasharray: 2 2.5;
		opacity: 0.55;
	}
	.lime ~ .seam {
		stroke: var(--black);
	}
	.seam-light {
		stroke: var(--paper);
		opacity: 0.7;
	}
	.line {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
	}
	.vial ~ .line {
		stroke: var(--black);
	}
	.tag,
	.key {
		fill: var(--ink);
		font-family: var(--mono);
		font-weight: 700;
	}
	.tag {
		font-size: 9px;
	}
	.key {
		font-size: 13px;
	}
</style>
