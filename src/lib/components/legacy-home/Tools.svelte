<script>
	import { fit } from '$lib/actions/fit.js';
	import { base } from '$app/paths';
	import { t } from './t.svelte.js';
	import Logo from '../Logo.svelte';
	import { projects } from '$lib/config.js';
	import { knobClick } from '$lib/sfx.js';

	/** [name, kind, used in, logo file, logo scale] */
	const TOOLS = [
		['Flutter', 'code', 'EmirPi-Boy', 'flutter', 0.75],
		['Dart', 'code', 'EmirPi-Boy', 'dart', 1],
		['Python', 'code', 'Chessica', 'python', 1],
		['C#', 'code', 'Kampf um Granada', 'csharp', 1],
		['Unity', 'code', 'Kampf um Granada', 'unity', 0.8],
		['Svelte', 'code', 'Material Array', 'svelte', 1],
		['Three.js', 'code', 'Material Array', 'threejs', 0.85],
		['HTML', 'code', 'LinkedIndigestion', 'html', 1],
		['CSS', 'code', 'LinkedIndigestion', 'css', 1],
		['JavaScript', 'code', 'LinkedIndigestion', 'javascript', 1],
		['Claude API', 'code', 'LinkedIndigestion', 'claude-api', 1],
		['Stakeholder map', 'method', 'Material Array', '', 0],
		['Service blueprint', 'method', 'Material Array', '', 0],
		['User research', 'method', 'DigiKick · BewerbMich', '', 0],
		['Prototyping', 'method', 'DigiKick · EmirPi-Boy · BewerbMich', '', 0],
		['WordPress', 'platform', 'Freelance client sites', 'wordpress', 1],
		['Odoo', 'platform', 'Tells Armory', 'odoo', 0.6]
	];
	/** Desktop sticker positions on an 800 × 500 lid: [x, y, rotation] */
	const P = [[30, 28, -6], [272, 116, 4], [226, 22, 3], [326, 30, -4], [436, 26, 6], [640, 24, -5], [560, 130, 3], [30, 236, -4], [120, 242, 5], [206, 232, -3], [706, 322, 6], [30, 140, 3], [490, 234, -2], [30, 346, 5], [510, 350, -3], [250, 400, -4], [400, 418, 6]];
	const ROT_MOB = [-4, 3, -2, 5, -3, 2, -5, 3, -2, 4, -3, 2, -4, 3, -2, 4, -3];

	let hover = $state(/** @type {number|null} */ (null));
	let touch = $state(false);

	/* ── perfectionist mode: every sticker straight, packed in rows, sorted by kind ── */
	const ORDER = { code: 0, platform: 1, method: 2 };
	let tidy = $state(false);
	/** per sticker: [dx, dy, scale] from its crooked spot to its tidy spot (desktop lid only) */
	let moves = $state(/** @type {[number, number, number][]} */ ([]));
	/** @type {HTMLElement | undefined} */
	let lid = $state();
	/** sort rank for the wrapped (mobile) lid */
	const rank = TOOLS.map((tl, i) => ORDER[/** @type {'code'|'platform'|'method'} */ (tl[1])] * 100 + i);

	/** pack the stickers in rows around the logo; shrink a little if they don't fit */
	function pack() {
		if (!lid) return [];
		const els = /** @type {HTMLElement[]} */ ([...lid.querySelectorAll('.sticker')]);
		if (!els.length || getComputedStyle(els[0]).position !== 'absolute') return [];
		const W = lid.clientWidth, H = lid.clientHeight, PAD = 28, GAP = 12;
		const logo = { x: W * 0.41, y: H * 0.36, w: W * 0.18, h: H * 0.3 };
		const order = TOOLS.map((_, i) => i).sort((a, b) => rank[a] - rank[b]);
		for (let k = 1; k >= 0.55; k -= 0.05) {
			/** @type {[number, number, number][]} */
			const out = [];
			let x = PAD, y = PAD, rowH = 0, ok = true;
			for (const i of order) {
				const w = els[i].offsetWidth * k, h = els[i].offsetHeight * k;
				const place = () => {
					if (x + w > W - PAD) { x = PAD; y += rowH + GAP; rowH = 0; }
					const hitsLogo = x < logo.x + logo.w && x + w > logo.x && y < logo.y + logo.h && y + h > logo.y;
					if (hitsLogo) { x = logo.x + logo.w + GAP; if (x + w > W - PAD) { x = PAD; y += rowH + GAP; rowH = 0; } }
				};
				place();
				if (x < logo.x + logo.w && x + w > logo.x && y < logo.y + logo.h && y + h > logo.y) place();
				out[i] = [x - els[i].offsetLeft, y - els[i].offsetTop, k];
				x += w + GAP;
				rowH = Math.max(rowH, h);
			}
			if (y + rowH <= H - 64) return out; // keep the bottom free for WARRANTY: VOID
			ok = false;
		}
		return [];
	}
	function toggleTidy() {
		knobClick();
		if (!tidy) moves = pack();
		tidy = !tidy;
	}

	/** project names in the label become links to their case studies */
	const slugOf = (/** @type {string} */ n) => projects.find((p) => p.title === n)?.slug;

	$effect(() => {
		touch = window.matchMedia('(hover: none)').matches;
	});

	/** what the label maker prints: idle hint, or the projects of the last sticker you touched */
	const usedIn = $derived.by(() => {
		if (hover === null) return null;
		const used = /** @type {string} */ (TOOLS[hover][2]);
		return (t().tools.places[used] ?? used).split(' · ').map((n) => ({ n, slug: slugOf(n) }));
	});
	const name = (/** @type {string} */ n) => t().tools.names[n] ?? n;
</script>

<section id="tools" class="tools">
	<div class="intro">
		<h2 class="display t-h2" use:fit={{ min: 0.6 }}>{@html t().tools.title}</h2>
		<p class="t-lead">{touch ? t().tools.textTouch : t().tools.text}</p>
		<button type="button" class="switch mono" role="switch" aria-checked={tidy} onclick={toggleTidy}>
			<span class="sw-label">{t().tools.switchLabel}</span>
			<span class="track" aria-hidden="true"><span>{t().tools.crooked}</span><span>{t().tools.straight}</span><i class="knob"></i></span>
		</button>
		<div class="legend mono">
			<span><i class="sw tool"></i>{t().tools.legendTools}</span>
			<span><i class="sw method"></i>{t().tools.legendMethods}</span>
		</div>
		<div class="note mono">{@html tidy ? t().tools.noteTidy : t().tools.note}</div>
	</div>

	<div class="laptop">
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="lid" class:tidy bind:this={lid}>
			<!-- tower only (portrait): top panel with power button and ports -->
			<span class="io" aria-hidden="true"><i class="pwr"></i><i class="led"></i><i class="usb"></i><i class="usb"></i></span>
			<span class="apple" aria-hidden="true"><Logo size={120} /></span>
			{#each TOOLS as tool, i (tool[0])}
				{@const on = hover === i}
				<button
					type="button"
					class="sticker {tool[1]}"
					class:logo={!!tool[3]}
					class:on
					style="--x:{P[i][0]}px;--y:{P[i][1]}px;--r:{P[i][2]}deg;--rm:{ROT_MOB[i]}deg;--lh:{Math.round(56 * Number(tool[4] || 1))}px;--lhm:{Math.round(32 * Number(tool[4] || 1))}px;--i:{i};--rank:{rank[i]};{tidy && moves[i] ? `--tx:${moves[i][0]}px;--ty:${moves[i][1]}px;--ts:${moves[i][2]}` : ''}"
					aria-label="{name(String(tool[0]))}: {t().tools.usedInLabel} {t().tools.places[String(tool[2])] ?? tool[2]}"
					aria-pressed={on}
					onmouseenter={() => (hover = i)}
					onfocus={() => (hover = i)}
					onclick={() => (hover = i)}>
					<span class="face">
						{#if tool[3]}
							<img src="{base}/img/tools/{tool[3]}.svg" alt="" />
						{:else}
							{name(String(tool[0]))}
						{/if}
					</span>
				</button>
			{/each}
			<span class="void mono" aria-hidden="true"><span>{t().tools.warranty}</span></span>
		</div>
		<div class="base" aria-hidden="true"><i></i><i></i></div>
		<!-- the label maker strip under the laptop: where the tool was used, with links to the case studies -->
		<div class="dymo mono" aria-live="polite">
			<span class="dl">{t().tools.usedIn}</span>
			{#if usedIn}
				{#each usedIn as u, k (u.n)}
					{#if k}<span class="sep" aria-hidden="true">/</span>{/if}
					{#if u.slug}<a href="{base}/work/{u.slug}/">{u.n}</a>{:else}<span>{u.n}</span>{/if}
				{/each}
			{:else}
				<span class="idle">{touch ? t().tools.idleTouch : t().tools.idle}</span>
			{/if}
		</div>
	</div>
</section>

<style>
	.tools {
		padding: var(--sec-gap) var(--pad) var(--sec-end);
		display: flex;
		align-items: center;
		gap: 40px;
	}
	.intro {
		width: 440px;
		flex-shrink: 0;
	}
	p {
		margin: 24px 0 0;
	}
	/* perfectionist switch: a square knob that slides from SCHIEF to GERADE */
	.switch {
		margin-top: 26px;
		display: grid;
		gap: 8px;
		padding: 0;
		border: 0;
		background: none;
		text-align: left;
	}
	.sw-label {
		font-size: 13px;
		font-weight: 700;
	}
	.track {
		position: relative;
		display: grid;
		grid-template-columns: 1fr 1fr;
		width: 260px;
		border: 3px solid var(--ink);
		background: var(--card);
		box-shadow: 4px 4px 0 var(--hard);
		font-size: 13px;
		font-weight: 700;
	}
	.track span {
		position: relative;
		z-index: 1;
		padding: 10px 0;
		text-align: center;
		transition: color 0.2s;
	}
	.track span:first-child {
		color: var(--on-accent);
		/* crooked label sits a little crooked, of course */
		rotate: -4deg;
		transition: color 0.2s, rotate 0.3s;
	}
	.knob {
		position: absolute;
		inset: 3px auto 3px 3px;
		width: calc(50% - 6px);
		background: var(--accent);
		border: 2px solid var(--black);
		rotate: -3deg;
		transition: translate 0.35s cubic-bezier(0.2, 1.3, 0.4, 1), rotate 0.35s;
	}
	.switch[aria-checked='true'] .knob {
		translate: calc(100% + 6px) 0;
		rotate: 0deg;
	}
	.switch[aria-checked='true'] .track span:first-child {
		color: inherit;
		rotate: 0deg;
	}
	.switch[aria-checked='true'] .track span:last-of-type {
		color: var(--on-accent);
	}
	.switch:hover .track {
		translate: -2px -2px;
		box-shadow: 6px 6px 0 var(--hard);
	}
	.switch:active .track {
		translate: 3px 3px;
		box-shadow: 0 0 0 var(--hard);
	}
	.track {
		transition: translate 0.15s, box-shadow 0.15s;
	}

	/* label maker strip: black embossed tape stuck under the laptop */
	.dymo {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 10px;
		margin: 22px 0 0 40px;
		padding: 9px 16px 10px;
		background: #161615;
		color: #f5f4ef;
		font-size: 15px;
		font-weight: 700;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		/* raised letters */
		text-shadow: 0 1px 0 rgba(0, 0, 0, 0.9), 0 -1px 0 rgba(255, 255, 255, 0.25);
		rotate: -1.5deg;
		box-shadow: 3px 4px 0 var(--soft);
		clip-path: polygon(0 0, 100% 0, 99.2% 50%, 100% 100%, 0 100%, 0.8% 50%);
	}
	:global([data-theme='dark']) .dymo {
		background: #2a2a28;
	}
	.dl {
		color: var(--accent);
	}
	.dymo a {
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 4px;
	}
	.dymo a:hover,
	.dymo a:focus-visible {
		color: var(--accent);
	}
	.sep {
		opacity: 0.5;
	}
	.idle {
		opacity: 0.7;
	}
	.legend {
		margin-top: 16px;
		display: flex;
		gap: 20px;
		font-size: 13px;
	}
	.legend span {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.sw {
		width: 18px;
		height: 14px;
		border: 2px solid var(--black);
	}
	.sw.tool {
		background: #fff;
		border-radius: 3px;
		box-shadow: 2px 2px 0 rgba(0, 0, 0, 0.35);
	}
	.sw.method {
		background: var(--paper-c);
		border-style: dashed;
	}
	.note {
		margin-top: 22px;
		font-size: 13px;
		line-height: 1.5;
		color: var(--muted);
		text-transform: none;
		letter-spacing: 0;
	}

	.laptop {
		position: relative;
		width: 824px;
		flex: none;
	}
	.lid {
		position: relative;
		margin-left: 12px;
		width: 800px;
		height: 500px;
		background: var(--black);
		border-radius: 24px 24px 6px 6px;
		box-shadow: inset 0 0 0 6px #1e1e1e, 12px 14px 0 var(--soft);
	}
	:global([data-theme='dark']) .lid {
		box-shadow: inset 0 0 0 6px #2a2a28, 0 0 0 2px #2a2a28;
	}
	.apple {
		position: absolute;
		left: 340px;
		top: 190px;
		color: var(--paper-c);
		opacity: 0.92;
	}
	.sticker {
		position: absolute;
		left: var(--x);
		top: var(--y);
		z-index: 1;
		padding: 4px;
		border: 0;
		background: #fff;
		border-radius: 7px;
		box-shadow: 2px 3px 0 rgba(0, 0, 0, 0.35);
		transform-origin: 0 0;
		rotate: var(--r);
		transition:
			translate 0.6s cubic-bezier(0.2, 1.3, 0.4, 1) calc(var(--i) * 28ms),
			rotate 0.6s cubic-bezier(0.2, 1.3, 0.4, 1) calc(var(--i) * 28ms),
			scale 0.6s cubic-bezier(0.2, 1.3, 0.4, 1) calc(var(--i) * 28ms),
			transform 0.15s,
			box-shadow 0.15s;
	}
	/* perfectionist mode: straight, packed, sorted. The spring overshoots a little: they snap into place */
	.tidy .sticker {
		rotate: 0deg;
		translate: var(--tx, 0) var(--ty, 0);
		scale: var(--ts, 1);
	}
	.tidy .void {
		rotate: 0deg;
	}
	.face {
		display: block;
		padding: 9px 14px;
		background: #fff;
		color: var(--black);
		border: 3px solid var(--black);
		border-radius: 3px;
		font-weight: 900;
		font-size: 20px;
		line-height: 1;
		white-space: nowrap;
	}
	.logo .face {
		padding: 8px;
	}
	.face img {
		height: var(--lh);
		width: auto;
	}
	.method {
		border-radius: 3px;
	}
	.method .face {
		background: var(--paper-c);
		border-style: dashed;
		border-radius: 0;
	}
	.platform,
	.platform .face {
		border-radius: 999px;
	}
	.platform:not(.logo) .face {
		background: var(--black);
		color: var(--paper-c);
	}
	.sticker.on {
		z-index: 5;
		transition-delay: 0s; /* hover reacts at once, the stagger is only for the tidy-up */
		rotate: 0deg;
		transform: scale(1.12) translateY(-6px);
		box-shadow: 6px 10px 0 rgba(0, 0, 0, 0.45);
	}
	.void {
		position: absolute;
		left: 600px;
		top: 440px;
		padding: 3px;
		background: #fff;
		border-radius: 4px;
		rotate: -8deg;
		box-shadow: 2px 3px 0 rgba(0, 0, 0, 0.35);
		transition: rotate 0.5s cubic-bezier(0.2, 1.3, 0.4, 1) 0.4s;
	}
	.void span {
		display: block;
		padding: 6px 10px;
		background: var(--red);
		color: #fff;
		font-weight: 700;
		font-size: 12px;
		letter-spacing: 0.04em;
	}
	.base {
		position: relative;
		height: 26px;
		background: var(--black);
		border-radius: 4px 4px 18px 18px;
	}
	:global([data-theme='dark']) .base {
		background: #2a2a28;
	}
	.io,
	.base i + i {
		display: none;
	}
	.base i {
		position: absolute;
		left: 342px;
		top: 0;
		width: 140px;
		height: 10px;
		background: #2a2a28;
		border-radius: 0 0 10px 10px;
	}

	@media (max-width: 1360px) {
		.laptop {
			zoom: 0.85;
		}
		.intro {
			width: 400px;
		}
	}
	@media (max-width: 1200px) {
		.laptop {
			zoom: 0.72;
		}
	}
	/* Tablet + mobile: stickers wrap instead of being placed */
	@media (max-width: 1120px) {
		.tools {
			flex-direction: column;
			align-items: stretch;
		}
		.intro {
			width: auto;
			max-width: 560px;
		}
		.laptop {
			zoom: 1;
			width: auto;
			max-width: 640px;
		}
		.lid {
			margin: 0;
			width: auto;
			height: auto;
			padding: 22px 16px 26px;
			border-radius: 20px 20px 6px 6px;
			display: flex;
			flex-wrap: wrap;
			justify-content: center;
			column-gap: 10px;
			row-gap: 14px;
		}
		.apple {
			position: static;
			flex-basis: 100%;
			display: flex;
			justify-content: center;
			margin-bottom: 4px;
		}
		.apple :global(svg) {
			width: 56px;
			height: 56px;
		}
		.sticker {
			position: relative;
			left: auto;
			top: auto;
			padding: 3px;
		}
		.face {
			font-size: 15px;
		}
		.face img {
			height: var(--lhm);
		}
		.void {
			position: relative;
			left: auto;
			top: auto;
			rotate: -6deg;
		}
		.sticker {
			rotate: var(--rm);
		}
		/* wrapped lid: straighten and sort by kind, no packing needed */
		.tidy .sticker {
			rotate: 0deg;
			translate: none;
			scale: none;
			order: var(--rank);
		}
		.tidy .void {
			order: 999;
		}
		.dymo {
			margin-left: 8px;
			font-size: 13px;
		}
		.base {
			margin: 0 -8px;
			height: 18px;
			border-radius: 3px 3px 14px 14px;
		}
		.base i {
			display: none;
		}
		p {
			font-size: 17px;
		}
	}
	/* Portrait (phones, tablets upright): the wrapped lid gets tall, so the laptop becomes a desktop
	   tower. Same stickers, the hinge base turns into two feet and the top gets a power button. */
	@media (max-width: 1120px) and (orientation: portrait) {
		.laptop {
			max-width: 380px;
		}
		.lid {
			padding-top: 0;
			border-radius: 8px 8px 4px 4px;
		}
		.io {
			flex-basis: 100%;
			display: flex;
			align-items: center;
			gap: 10px;
			margin: 0 -16px 14px;
			padding: 14px 18px;
			border-bottom: 3px solid #2a2a28;
		}
		.io i {
			display: block;
		}
		.pwr {
			position: relative;
			width: 20px;
			height: 20px;
			border: 2px solid var(--paper-c);
		}
		.pwr::after {
			content: '';
			position: absolute;
			left: 50%;
			top: 3px;
			width: 2px;
			height: 8px;
			margin-left: -1px;
			background: var(--paper-c);
		}
		.led {
			width: 8px;
			height: 8px;
			background: var(--accent);
		}
		.usb {
			width: 18px;
			height: 7px;
			border: 2px solid #555;
		}
		.led + .usb {
			margin-left: auto;
		}
		.base {
			display: flex;
			justify-content: space-between;
			margin: 0 18px;
			height: 12px;
			background: none;
		}
		:global([data-theme='dark']) .base {
			background: none;
		}
		.base i,
		.base i + i {
			display: block;
			position: static;
			width: 64px;
			height: 12px;
			background: var(--black);
			border-radius: 0 0 4px 4px;
		}
		:global([data-theme='dark']) .base i {
			background: #2a2a28;
		}
	}
	/* tablets: the laptop (or the tower, upright) stands next to the intro instead of below it, like on desktop */
	@media (min-width: 761px) and (max-width: 1120px) {
		.tools {
			flex-direction: row;
			align-items: center;
		}
		.intro {
			flex: 0 1 340px;
			min-width: 0;
		}
		.laptop {
			flex: 1 1 0;
			min-width: 0;
		}
	}
	@media (min-width: 761px) and (max-width: 1120px) and (orientation: portrait) {
		.tools {
			align-items: flex-start;
		}
		.intro {
			flex: 1 1 0;
		}
		.laptop {
			flex: 0 0 min(380px, 52%);
		}
	}
	/* phones: the legend (frame = tool, dashed = method) goes, the switch and its punchline stay */
	@media (max-width: 640px) {
		.legend {
			display: none;
		}
	}
	@media (hover: hover) {
		.sticker:hover {
			cursor: var(--cur-pointer, pointer);
		}
	}
</style>
