<script>
	import { fit } from '$lib/actions/fit.js';
	import { base } from '$app/paths';
	import { t } from './t.svelte.js';
	import { keyClick } from '$lib/components/hobbies/sound.js';

	const m = $derived(t().more);
	/** pad a value to n flap cells */
	const cells = (/** @type {string} */ s, /** @type {number} */ n) => s.padEnd(n, ' ').slice(0, n).split('');

	/** macropad: which key the screen is talking about (-1 = idle line) */
	let active = $state(-1);
	const screen = $derived(active >= 0 ? m.padKeys[active] : null);
	/** a switch click when a mouse lands on a key, or a finger presses one */
	function clack(/** @type {PointerEvent} */ e, enter = false) {
		if (enter ? e.pointerType === 'mouse' : e.pointerType !== 'mouse') keyClick('tactile', false, 0.6); // quieter than the keyboard hobby: here it is a hover tick (lands on the TICK level, sound-levels.js)
	}
</script>

<section id="more" class="more">
	<div class="top">
		<div>
			<h2 class="display t-h2" use:fit={{ min: 0.6 }}>{m.title}</h2>
		</div>
		<div class="side mono">{@html m.side}</div>
	</div>

	<div class="cards">
		<a class="career" href="{base}/career/">
			<div class="mono lbl">{m.careerLabel}</div>
			<div class="ttl" use:fit={{ min: 0.6 }}>{m.careerTitle}</div>
			<div class="board" role="table" aria-label={m.careerTitle}>
				<div class="r head mono" role="row">
					{#each m.cols as c, i (i)}<span role="columnheader" class:end={i === 3} class:arr={i === 1}>{c}</span>{/each}
				</div>
				{#each m.rows as row, ri (ri)}
					<div class="r" role="row" style="--d:{ri * 90}ms">
						<span role="cell" class="flaps" aria-label={row[0]}>{#each cells(row[0], 4) as ch, k (k)}<span class="flap" aria-hidden="true">{ch}</span>{/each}</span>
						<span role="cell" class="flaps arr" aria-label={row[1]}>{#each cells(row[1], 5) as ch, k (k)}<span class="flap" aria-hidden="true">{ch}</span>{/each}</span>
						<span role="cell" class="flaps dest" aria-label={row[2]}>{#each cells(row[2], 20) as ch, k (k)}<span class="flap" aria-hidden="true">{ch}</span>{/each}</span>
						<span role="cell" class="end"><span class="flap" class:hot={ri === 3}>{row[3]}</span></span>
					</div>
				{/each}
			</div>
			<div class="cta">{m.careerCta}</div>
		</a>

		<article class="hobbies" aria-labelledby="hob-ttl">
			<div class="mono hlbl">{m.hobbiesLabel}</div>
			<div class="ttl" id="hob-ttl" use:fit={{ min: 0.6 }}>{m.move}</div>

			<!-- an 8-key macropad: one keycap per hobby, a tall Enter key for the whole page -->
			<div class="pad" data-sfx="own">
				<div class="oled mono" aria-hidden="true">
					{#key active}
						<span class="type">{#if screen}<b>{screen.name}</b> {screen.line}{:else}{m.padIdle}{/if}</span>
					{/key}
					<i class="cursor"></i>
				</div>
				<div class="keys">
					{#each m.padKeys as k, i (k.id)}
						<a
							class="key"
							href="{base}/hobbies/#{k.id}"
							style="--i:{i}"
							onpointerenter={(e) => (clack(e, true), (active = i))}
							onpointerleave={() => (active = -1)}
							onpointerdown={(e) => clack(e)}
							onfocus={() => (active = i)}
							onblur={() => (active = -1)}
							><span class="cap" aria-hidden="true">{k.key}</span><span class="sr-only">{k.key === k.name ? k.name : `${k.key}, ${k.name}`}: {k.line.toLowerCase()}</span></a
						>
					{/each}
					<a
						class="key enter"
						href="{base}/hobbies/"
						style="--i:8"
						aria-label="{m.padPlay}: {m.padPlayLabel}"
						onpointerenter={(e) => clack(e, true)}
						onpointerdown={(e) => clack(e)}><span class="cap">{m.padPlay}</span><span class="ret" aria-hidden="true">↵</span></a
					>
				</div>
			</div>
		</article>
	</div>
</section>

<style>
	.more {
		padding: var(--sec-gap) var(--pad) var(--sec-end);
	}
	.top {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 24px;
		flex-wrap: wrap;
		border-bottom: 3px solid var(--ink);
		padding-bottom: 20px;
	}
	.side {
		font-size: 14px;
		text-align: left; /* the block wraps under the title on mid widths, so right-aligned text looked broken */
		line-height: 1.5;
		text-transform: none;
		letter-spacing: 0.02em;
	}
	.cards {
		margin-top: 36px;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 36px;
	}
	.career,
	.hobbies {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 380px;
		padding: 22px;
		text-decoration: none;
		box-shadow: 8px 8px 0.6px var(--soft);
		transition: transform 0.2s;
	}
	.career {
		background: var(--block);
		color: var(--on-block);
		transform: rotate(-1deg);
	}
	.hobbies {
		background: #fff;
		color: var(--black);
		border: 3px solid var(--black);
		transform: rotate(-0.8deg);
	}
	.career:hover,
	.hobbies:hover {
		transform: rotate(0deg) translateY(-4px);
	}
	.lbl {
		font-size: 12px;
		color: var(--accent);
	}
	.ttl {
		margin-top: 8px;
		font-size: clamp(40px, 3.8vw, 54px);
		line-height: 0.9;
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: -0.04em;
	}
	.board {
		margin-top: 16px;
	}
	.r {
		display: grid;
		--fw: 14px;
		--fs: 13px;
		/* AN column holds 5 cells: DE "JETZT" */
		grid-template-columns: 68px 82px minmax(0, 1fr) 24px;
		align-items: center;
		padding: 7px 0;
		border-bottom: 1px solid #2a2a28;
	}
	.head {
		padding-bottom: 6px;
		border-bottom: 2px solid #3a3a38;
		font-size: 10px;
		letter-spacing: 0.08em;
		color: var(--muted-2);
	}
	.end {
		justify-self: end;
	}
	.flaps {
		display: flex;
		overflow: hidden;
	}
	/* 20 cells must fit the column: shrink cells (and their letters) instead of cutting words */
	.flaps.dest {
		container-type: inline-size;
	}
	.flaps.dest .flap {
		width: min(var(--fw), calc(100cqi / 20 - 1px));
		font-size: min(var(--fs), calc(100cqi / 20 - 1.5px));
	}
	.flap {
		display: inline-block;
		flex: none;
		width: var(--fw);
		height: 22px;
		margin-right: 1px;
		background: #1c1c1c;
		background-image: linear-gradient(transparent 48%, #000 48%, #000 54%, transparent 54%);
		color: var(--paper-c);
		text-align: center;
		font-family: var(--mono);
		font-weight: 700;
		font-size: var(--fs);
		line-height: 22px;
		animation: flip 0.6s steps(5) both;
		animation-delay: var(--d);
	}
	.flap.hot {
		background-color: var(--accent);
		color: var(--black);
	}
	@keyframes flip {
		0% { transform: scaleY(0.2); color: transparent; }
		50% { transform: scaleY(-1); }
		100% { transform: scaleY(1); }
	}
	.career:hover .flap {
		animation: flip 0.45s steps(4) both;
		animation-delay: calc(var(--d) * 0.5);
	}
	.cta {
		margin-top: auto;
		padding-top: 14px;
		font-weight: 800;
		font-size: 15px;
		text-transform: uppercase;
	}
	.hlbl {
		font-size: 12px;
		font-weight: 700;
	}
	.hobbies .ttl {
		margin-bottom: 22px;
	}

	/* ── macropad ── */
	.pad {
		--cap: var(--paper-c);
		--skirt: #c9c7bf;
		margin-top: auto;
		padding: 12px;
		display: grid;
		gap: 10px;
		background: var(--black);
		color: var(--paper-c);
		border-radius: 14px; /* objects are rounded (the laptop, the keycaps), the page is not */
		box-shadow: 6px 6px 0.6px rgba(10, 10, 10, 0.25);
		transform: rotate(1.2deg);
		transition: transform 0.3s;
	}
	.hobbies:hover .pad {
		transform: rotate(0deg);
	}
	.oled {
		display: flex;
		align-items: center;
		gap: 4px;
		min-width: 0;
		height: 36px;
		padding: 0 12px;
		background: #141413;
		border: 1px solid #2a2a28;
		border-radius: 4px;
		color: var(--accent);
		font-size: 13px;
		letter-spacing: 0.08em;
		white-space: nowrap;
		overflow: hidden;
	}
	.type {
		overflow: hidden;
		text-overflow: ellipsis;
		animation: type 0.28s steps(14) both;
	}
	.type b {
		color: var(--paper-c);
	}
	@keyframes type {
		from { clip-path: inset(0 100% 0 0); }
		to { clip-path: inset(0 0 0 0); }
	}
	.cursor {
		flex: none;
		width: 0.6em;
		height: 1.1em;
		background: var(--accent);
		animation: blink 1s steps(2, jump-none) infinite;
	}
	@keyframes blink {
		50% { opacity: 0; }
	}
	.keys {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr)) minmax(0, 1.15fr);
		gap: 8px;
	}
	.key {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		aspect-ratio: 1 / 0.78;
		padding: 7px 9px 11px;
		background: var(--cap);
		color: var(--black);
		border: 2px solid #000;
		border-radius: 7px;
		/* the skirt: a darker band at the bottom reads as the keycap's side */
		box-shadow: inset 0 -6px 0.6px var(--skirt);
		font-family: var(--mono);
		font-weight: 700;
		font-size: 12px;
		letter-spacing: 0.04em;
		white-space: nowrap;
		overflow-wrap: normal; /* never "BÜCHE-R": legends are short on purpose */
		text-decoration: none;
		transition: transform 0.12s, box-shadow 0.12s, background-color 0.12s;
	}
	/* the dished top of the keycap: a soft highlight inset from the edges */
	.key::before {
		content: '';
		position: absolute;
		inset: 3px 4px 9px;
		border-radius: 4px;
		background: linear-gradient(rgba(255, 255, 255, 0.4), rgba(255, 255, 255, 0));
		pointer-events: none;
	}
	.cap,
	.ret {
		position: relative;
	}
	.key:hover,
	.key:focus-visible {
		--cap: var(--accent);
		--skirt: #a3c400;
		transform: translateY(3px);
		box-shadow: inset 0 -3px 0.6px var(--skirt);
	}
	.key:active {
		transform: translateY(5px);
		box-shadow: inset 0 -1px 0.6px var(--skirt);
		transition-duration: 0.05s;
	}
	.key:focus-visible {
		outline: 3px solid var(--paper-c);
		outline-offset: 2px;
		box-shadow: inset 0 -3px 0.6px var(--skirt);
	}
	.enter {
		grid-column: 5;
		grid-row: 1 / span 2;
		aspect-ratio: auto;
		--cap: var(--accent);
		--skirt: #a3c400;
	}
	.enter:hover,
	.enter:focus-visible {
		--cap: var(--paper-c);
		--skirt: #c9c7bf;
	}
	.ret {
		align-self: flex-end;
		font-size: 30px;
		line-height: 1;
	}
	/* entering the card runs one wave across the keys, like the flaps on Departures */
	.hobbies:hover .key {
		animation: wave 0.32s ease-out both;
		animation-delay: calc(var(--i) * 35ms);
	}
	@keyframes wave {
		40% { translate: 0 3px; }
	}
	@media (max-width: 1000px) {
		.hobbies {
			min-height: 0; /* stacked: no need to match the career card's height */
		}
		.cards {
			grid-template-columns: minmax(0, 1fr);
			gap: 28px;
		}
		.side {
			text-align: left;
		}
	}
	/* phones: the two cards say career and hobbies themselves */
	@media (max-width: 640px) {
		.side {
			display: none;
		}
		.top {
			border-bottom: 0;
			padding-bottom: 0;
		}
	}
	@media (max-width: 520px) {
		.r {
			--fw: 10px;
			--fs: 10px;
			grid-template-columns: 52px minmax(0, 1fr) 24px;
		}
		.r > :nth-child(2) {
			display: none;
		}
		.flap {
			height: 16px;
			line-height: 16px;
		}
		.pad {
			padding: 9px;
			gap: 8px;
			border-radius: 11px;
		}
		.oled {
			height: 32px;
			padding: 0 9px;
			font-size: 11px;
		}
		/* four keys a row, Enter becomes a wide bar under them (wide enough for "BÜCHER") */
		.keys {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: 6px;
		}
		.enter {
			grid-column: 1 / -1;
			grid-row: auto;
			flex-direction: row;
			align-items: center;
			min-height: 46px;
			padding: 0 12px 4px;
		}
		.enter .ret {
			align-self: center;
		}
		.key {
			padding: 5px 5px 9px;
			border-radius: 6px;
			font-size: 10px;
			letter-spacing: 0;
		}
		.ret {
			font-size: 22px;
		}
	}
</style>
