<script>
	import { base } from '$app/paths';
	import HobTitle from './HobTitle.svelte';
	import { fade } from 'svelte/transition';
	import { tick } from 'svelte';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/hobbies.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import { games, themes } from './data.js';
	import { caseTap, gameOut, gameBack } from './sound.js';
	import { flipSound } from '$lib/components/manual/flipSound.js';
	import { holdHeight } from '$lib/actions/holdHeight.js';

	/** @type {{ selected: number, onpick: (k: number) => void }} */
	let { selected, onpick } = $props();

	const c = $derived(pick(copy).games);
	const img = (/** @type {string} */ f) => `${base}/img/hobbies/${f}`;

	// a game picked earlier in this visit (site-wide theme) comes back already inserted
	// only the starting value on purpose: after that the module owns disc / out
	/** @type {number|null} */
	// svelte-ignore state_referenced_locally
	let disc = $state(selected >= 0 ? selected : null);
	// svelte-ignore state_referenced_locally
	let out = $state(selected >= 0);
	let picking = false;
	// restored after hydration (the theme is read from the session once the page is live)
	$effect(() => {
		if (selected >= 0 && disc === null && !picking) {
			disc = selected;
			out = true;
		}
	});
	/** @type {ReturnType<typeof setTimeout>|undefined} */
	let dt;
	$effect(() => () => clearTimeout(dt));

	/** @type {HTMLElement|undefined} */
	let sec = $state();
	/** @type {HTMLElement|undefined} */
	let strip = $state();
	/** phones: the text box follows the current review instead of the longest one */
	const compact = () => !!sec && sec.clientWidth <= 760;

	/**
	 * On phones the hero changes height with each game. Keep the cover strip under the finger:
	 * measure it before the switch and scroll by the difference afterwards.
	 * @param {() => void} change
	 */
	async function keepStrip(change) {
		if (pinNav()) return change();
		if (!compact() || !strip) return change();
		const before = strip.getBoundingClientRect().top;
		change();
		await tick();
		const d = strip.getBoundingClientRect().top - before;
		if (Math.abs(d) > 1) window.scrollBy({ top: d, behavior: 'instant' });
	}

	/**
	 * Phones: the ← → row stays put on the screen while a game is switched, so it can be tapped again and
	 * again. A theme changes fonts and sizes all over the page (also above this module) and its fonts load
	 * late, so one measurement is not enough: for a moment after each tap the row is held in place frame by
	 * frame. Taps in a row keep the first position. A scroll by the user ends the hold.
	 */
	/** @type {number|null} */
	let pinTop = null;
	let pinUntil = 0;
	let pinRaf = 0;
	/** where the last hold ended: the next tap starts from there if the page was not scrolled since, so
	    sub-pixel rounding does not add up over many games */
	/** @type {number|null} */
	let restTop = null;
	let restY = 0;
	const navEl = () => /** @type {HTMLElement | null | undefined} */ (sec?.querySelector('.pnav'));
	function pinNav() {
		const n = navEl();
		if (!n || !n.offsetParent) return false;
		if (pinTop === null) pinTop = restTop !== null && Math.abs(window.scrollY - restY) < 2 ? restTop : n.getBoundingClientRect().top;
		pinUntil = performance.now() + 1500;
		cancelAnimationFrame(pinRaf);
		const hold = () => {
			const el = navEl();
			if (el && pinTop !== null) {
				const d = el.getBoundingClientRect().top - pinTop;
				if (Math.abs(d) > 0.25) window.scrollBy({ top: d, behavior: 'instant' });
			}
			if (performance.now() < pinUntil) pinRaf = requestAnimationFrame(hold);
			else {
				restTop = pinUntil ? pinTop : null;
				restY = window.scrollY;
				pinTop = null;
			}
		};
		pinRaf = requestAnimationFrame(hold);
		return true;
	}
	$effect(() => {
		const stop = () => {
			pinUntil = 0;
			restTop = null;
		};
		window.addEventListener('touchmove', stop, { passive: true });
		window.addEventListener('wheel', stop, { passive: true });
		return () => {
			cancelAnimationFrame(pinRaf);
			window.removeEventListener('touchmove', stop);
			window.removeEventListener('wheel', stop);
		};
	});
	/** @param {number} k */
	function choose(k) {
		keepStrip(() => swap(k));
	}
	/** @param {number} k */
	function swap(k) {
		clearTimeout(dt);
		if (k === selected) {
			gameBack();
			onpick(-1);
			disc = null;
			out = false;
			return;
		}
		if (games[k].digital) flipSound(0.2);
		else gameOut(!!games[k].cart);
		picking = true;
		onpick(k);
		out = false;
		dt = setTimeout(() => {
			disc = k;
			out = true;
			picking = false;
		}, 280);
	}

	/** phones: ← → and a swipe on the case step through the games (wrapping, from no game to the first or last) */
	function stepGame(/** @type {number} */ d) {
		const n = games.length;
		choose(selected < 0 ? (d > 0 ? 0 : n - 1) : (selected + d + n) % n);
	}
	/** @type {number|null} */
	let px = null;
	const swipeEnd = (/** @type {PointerEvent} */ e) => {
		if (px !== null && Math.abs(e.clientX - px) > 40) stepGame(e.clientX < px ? 1 : -1);
		px = null;
	};
	/** @param {KeyboardEvent} e */
	function stripKeys(e) {
		const n = games.length;
		const none = selected < 0;
		/** @type {number|null} */
		let k = null;
		if (e.key === 'ArrowRight' || e.key === 'ArrowDown') k = none ? 0 : (selected + 1) % n;
		else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') k = none ? n - 1 : (selected - 1 + n) % n;
		else if (e.key === 'Escape' && !none) k = selected;
		if (k === null) return;
		e.preventDefault();
		choose(k);
		const b = /** @type {HTMLElement} */ (e.currentTarget).querySelectorAll('button')[k];
		b?.focus();
		b?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
	}

	const g = $derived(selected >= 0 ? games[selected] : null);
	const th = $derived(g ? themes[/** @type {keyof typeof themes} */ (g.key)] : null);
	const dk = $derived(!!th && !th.light);
	const title = $derived(g ? g.name.replace(/ \(\d{4}\)$/, '').toUpperCase() : '');
	const titleOf = (/** @type {number} */ k) => games[k].name.replace(/ \(\d{4}\)$/, '').toUpperCase();
	const isLong = (/** @type {string} */ t) => Math.max(...t.split(' ').map((w) => w.length)) >= 9 || t.length > 16;
	const dg = $derived(games[disc ?? Math.max(0, selected)]);
	const discTitle = $derived(dg.name.replace(/ \(\d{4}\)$/, '').toUpperCase());
	const discDev = $derived(`${dg.dev} · ${dg.meta.slice(0, 4)}`);
	/** font size for one line on an arc of 165° (the mono font is 0.6em per character) */
	const arcSize = (/** @type {string} */ t, /** @type {number} */ radius, /** @type {number} */ max) =>
		Math.min(max, ((165 / 180) * Math.PI * radius) / (t.length * 0.6)).toFixed(2);

	/** wallpaper layer: desktop + mobile backgrounds, ported from the design */
	function layer(/** @type {any} */ t) {
		const rgb = t.rgb || (t.light ? '233,233,233' : '8,10,22');
		const bse = t.base || (t.light ? '#E9E9E9' : '#0b0d18');
		const u = `url(${img(t.img)})`;
		const um = `url(${img(t.mimg || t.img)})`;
		const a = (/** @type {number} */ o) => `rgba(${rgb},${o})`;
		const desk = (/** @type {string} */ pos, /** @type {string} */ size, /** @type {string|undefined} */ grid) =>
			t.split
				? `linear-gradient(90deg, transparent 0 ${t.split}%, #0A0A0A ${t.split}% calc(${t.split}% + 4px), ${bse} calc(${t.split}% + 4px) 100%), ${u} left center / auto 100% no-repeat ${bse}`
				: `linear-gradient(90deg, ${a(0.35)} 0%, ${a(0.05)} 30%, ${a(0.05)} 55%, ${a(0.85)} 72%, ${a(0.92)} 100%), linear-gradient(180deg, ${a(0.4)} 0%, ${a(0)} 18%, ${a(0)} 72%, ${bse} 94%, ${bse} 100%), ${grid ? grid + ', ' : ''}${u} ${pos} / ${size} no-repeat ${bse}`;
		const mob = (/** @type {string} */ pos, /** @type {string} */ size, /** @type {string|undefined} */ grid) =>
			t.light
				? `linear-gradient(180deg, ${a(0.75)} 0%, ${a(0)} 22%, ${a(0)} 62%, ${bse} 94%, ${bse} 100%), ${um} ${pos} / ${size} no-repeat ${bse}`
				: `linear-gradient(180deg, ${a(0.25)} 0%, ${a(0)} 22%, ${a(0)} 46%, ${a(0.6)} 60%, ${a(0.75)} 82%, ${bse} 96%, ${bse} 100%), ${grid ? grid + ', ' : ''}${um} ${pos} / ${size} no-repeat ${bse}`;
		const v = [`--bd:${desk(t.pos, t.size || 'cover', t.grid)}`, `--bm:${mob(t.mpos, t.msize || 'auto 100%', t.mgrid)}`];
		// tablets: own framing only where the phone or desktop one puts the subject behind the case
		if (t.tpos) v.push(`--bt:${mob(t.tpos, t.tsize || t.msize || 'auto 100%', t.tgrid || t.mgrid)}`);
		if (t.lpos) v.push(`--bl:${desk(t.lpos, t.lsize || t.size || 'cover', t.lgrid || t.grid)}`);
		return v.join(';');
	}

	const vars = $derived(
		[
			`--gbg:${th ? th.base || (th.light ? '#E9E9E9' : '#0b0d18') : 'var(--paper)'}`,
			`--gink:${dk ? '#F5F4EF' : 'var(--ink)'}`,
			`--gsub:${dk ? '#b9bccb' : 'var(--muted)'}`,
			`--gline:${dk ? '#F5F4EF' : 'var(--ink)'}`,
			`--gacc:${th ? th.gAccent : 'var(--accent)'}`,
			`--gcase:${dk ? '10px 12px 24px rgba(0,0,0,0.6)' : '8px 8px 0.6px var(--hard)'}`
		].join(';')
	);
	const fadeMs = $derived(reducedMotion() ? 0 : 700);
</script>

{#snippet pnav()}
	<!-- phones, as on the bookshelf: no cover strip, the case is the carousel. Eject on the left, ← count → on the right -->
	<div class="pnav">
		<button type="button" class="btn-ghost eject" class:off={!g} aria-hidden={!g} tabindex={g ? 0 : -1} onclick={() => g && choose(selected)} data-sfx="own">⏏ {c.eject}</button>
		<span class="pn-r">
			<button type="button" class="btn-ghost" aria-label={c.prevGame} onclick={() => stepGame(-1)} data-sfx="own">←</button>
			<span class="hob-mono count" aria-hidden="true">{g ? String(selected + 1).padStart(2, '0') : '--'} / {games.length}</span>
			<button type="button" class="btn-ghost" aria-label={c.nextGame} onclick={() => stepGame(1)} data-sfx="own">→</button>
		</span>
	</div>
{/snippet}

{#snippet texts()}
	<!-- All texts share one grid cell; only the current one is visible. The box is always as tall
	     as the longest text, so picking a game never pushes the rest of the page around. -->
	<div class="text">
		<div class="v" class:cur={selected < 0} aria-hidden={selected >= 0} inert={selected >= 0}>
			<div class="big akHd">{c.insert}</div>
			<p class="lead"><span class="ld">{c.lead}</span><span class="lp">{c.leadPhone}</span></p>
			<div class="hob-mono sub browse">{c.browse}</div>
		</div>
		{#each games as x, k (x.key)}
			{@const t = titleOf(k)}
			<div class="v" class:cur={k === selected} aria-hidden={k !== selected} inert={k !== selected}>
				<div class="hob-mono sub">{x.meta}</div>
				<div class="big akHd" class:long={isLong(t)} class:longm={x.name.length > 22}>{t}</div>
				{#if x.note}<div class="badge hob-mono akOnAcc">★ {c.note}</div>{/if}
				<p class="lead">“{c.reviews[k]}”</p>
				<div class="facts hob-mono">
					<div><div class="sub">{c.category}</div><strong>{c.cats[k]}</strong></div>
					<div><div class="sub">{c.studio}</div><strong>{x.dev}</strong></div>
				</div>
				<div class="hob-mono sub factsm">{c.cats[k]} · {x.dev}</div>
			</div>
		{/each}
	</div>
{/snippet}

<section id="games" bind:this={sec} class="hob-mod hob-wide akGameSec g-games games" class:themed={!!th} style="--rot:-0.4deg;--rot-m:-0.7deg;{vars}">
	<!-- theme fonts differ in height: the hero only ever grows, so the page below stays put -->
	<div class="hero" class:has-credit={!!th?.credit} use:holdHeight={{ skip: compact }}>
		{#if th}
			{#key selected}
				<div class="layer" class:pixel={th.pixel} style={layer(th)} aria-hidden="true" transition:fade={{ duration: fadeMs }}></div>
			{/key}
		{/if}
		<div class="seam" aria-hidden="true"></div>
		{#if th?.credit}
			<a class="credit hob-mono" href={th.creditUrl} target="_blank" rel="noopener noreferrer" title={c.bgTitle.replace('{c}', th.credit)}>
				<span class="cd">{c.bg.replace('{c}', th.credit)}</span><span class="cm">BG ↗</span>
			</a>
		{/if}
		<div class="hob-head akGHead">
			<HobTitle head={c.head} />
			<span>{g ? String(selected + 1).padStart(2, '0') : '--'} / {games.length}{#if g}<span class="dh"> · {c.ejectHint}</span>{/if}</span>
		</div>

		<div class="areas">
		{#if !g}
			<div class="area">
				<div class="stage" aria-hidden="true" onpointerdown={(e) => (px = e.clientX)} onpointerup={swipeEnd} onpointercancel={() => (px = null)}>
					<div class="case-pos"><div class="akEmptyCase empty"><div class="ring"><div></div></div></div></div>
					<div class="nodisc hob-mono akOnAcc">{c.noDisc}</div>
				</div>
				{@render pnav()}
				{@render texts()}
			</div>
		{:else}
			<div class="area">
				<div class="stage" onpointerdown={(e) => (px = e.clientX)} onpointerup={swipeEnd} onpointercancel={() => (px = null)}>
					<div class="disc-pos" class:out class:cart={dg.cart || dg.digital} aria-hidden="true">
						{#if dg.digital}
							<!-- sold as a code in a box: no disc, so a slip of paper slides out. A printed object, English in both languages. -->
							<div class="slip hob-mono">
								<strong>DISC NOT<br />INCLUDED.</strong>
								<div class="sl"><span>1× EMPTY BOX</span><span>0× DISC</span></div>
								<div class="bars"></div>
								<div class="code">N0-D1SC-1N-H3RE</div>
								<div class="sl"><span>DOWNLOADING</span><span class="pct"></span></div>
								<div class="dl"><i></i></div>
								<div class="sl left">TIME LEFT: 13 YEARS</div>
							</div>
						{:else if dg.cart}
							<div class="cartridge">
								<div class="ridges"></div>
								<div class="notch"></div>
								<div class="label hob-mono">
									<div class="ct">{discTitle}</div>
									<div class="cb"><span>{c.gba}</span><i></i></div>
								</div>
								<div class="pins"></div>
							</div>
						{:else}
							<div class="disc">
								<div class="rim"></div>
								<div class="face">
									<div class="groove"></div>
									<!-- the print follows the disc: two arcs, sized so the longest title still fits -->
									<svg class="print hob-mono" viewBox="-105 -105 210 210">
										<path id="disc-arc-title" d="M-82 0A82 82 0 0 1 82 0" fill="none" />
										<path id="disc-arc-dev" d="M-54 0A54 54 0 0 1 54 0" fill="none" />
										<text class="dt" style="font-size:{arcSize(discTitle, 82, 15)}px"><textPath href="#disc-arc-title" startOffset="50%">{discTitle}</textPath></text>
										<text class="ds" style="font-size:{arcSize(discDev, 54, 10)}px"><textPath href="#disc-arc-dev" startOffset="50%">{discDev}</textPath></text>
									</svg>
								</div>
								<div class="hole"></div>
								<div class="shine"></div>
							</div>
						{/if}
					</div>
					{#if dg.digital}<span class="sr-only">{c.slip}</span>{/if}
					<div class="case-pos">
						<div class="float">
							<div class="case"><img src={img(`cover-${g.key}.jpg`)} alt={c.cover.replace('{t}', title)} /></div>
						</div>
					</div>
				</div>
				{@render pnav()}
				{@render texts()}
			</div>
		{/if}
		</div>
	</div>

	<div class="hob-mono sub mhint">
		<span class:cur={!g} aria-hidden={!!g}>{c.pickHintTouch}</span><span class:cur={!!g} aria-hidden={!g}>{c.ejectHintTouch}</span>
	</div>
	<!-- arrow keys roam the buttons inside (stripKeys), the group only listens -->
	<!-- svelte-ignore a11y_no_static_element_interactions, a11y_no_noninteractive_element_interactions -->
	<div class="strip" bind:this={strip} role="group" aria-label={c.strip} onkeydown={stripKeys}>
		{#each games as x, k (x.key)}
			<button type="button" class:on={k === selected} aria-pressed={k === selected} aria-label={x.name} onclick={() => choose(k)} data-sfx="own" onpointerenter={(e) => e.pointerType === 'mouse' && caseTap()}>
				<img src={img(`cover-${x.key}.jpg`)} alt="" loading="lazy" />
			</button>
		{/each}
	</div>
	<div class="hob-mono sub credit-line">{c.credit}</div>
</section>

<style>
	@keyframes game-float {
		0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg) }
		50% { transform: translate3d(0, -12px, 0) rotate(1.5deg) }
	}
	.games {
		--pad-s: clamp(18px, 2vw, 28px);
		display: flex;
		flex-direction: column;
		background: var(--gbg);
		color: var(--gink);
		transition: background-color 400ms, color 400ms;
	}
	.hero {
		position: relative;
		margin: calc(var(--pad-s) * -1) calc(var(--pad-s) * -1) 0;
		padding: var(--pad-s) var(--pad-s) 22px;
	}
	.layer {
		position: absolute;
		inset: 0;
		background: var(--bd);
		pointer-events: none;
	}
	.layer.pixel {
		image-rendering: pixelated;
	}
	.seam {
		position: absolute;
		left: 0;
		right: 0;
		bottom: -6px;
		height: 12px;
		background: var(--gbg);
		pointer-events: none;
	}
	.credit {
		position: absolute;
		right: var(--pad-s);
		bottom: 10px;
		z-index: 2;
		padding: 2px 6px;
		background: rgba(10, 10, 10, 0.55);
		color: #f5f4ef;
		font-size: 12px;
		text-decoration: none;
		text-transform: uppercase;
	}
	.credit .cm {
		display: none;
	}
	.akGHead {
		position: relative;
	}
	.sub {
		font-size: 13px;
		color: var(--gsub);
	}
	.areas {
		display: flow-root;
	}
	.area {
		position: relative;
		margin-top: 20px;
		display: flex;
		gap: 56px;
		align-items: center;
		min-height: 380px;
	}
	.themed .area {
		gap: 40px;
	}
	.stage {
		position: relative;
		flex: none;
		width: 450px;
		height: 380px;
		/* the global .stage wrapper (app.css) centres itself with auto margins; here that would push the
		   case to the right as soon as a game theme leaves free space in the row */
		margin-inline: 0;
	}
	.case-pos {
		position: absolute;
		left: 24px;
		top: 14px;
		transform: rotate(-3deg);
	}
	.empty {
		width: 246px;
		height: 350px;
		box-sizing: border-box;
		border: 3px dashed currentColor;
		border-radius: 4px 8px 8px 4px;
		display: flex;
		align-items: center;
		justify-content: center;
		opacity: 0.55;
	}
	.ring {
		width: 150px;
		height: 150px;
		box-sizing: border-box;
		border: 3px dashed currentColor;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.ring div {
		width: 34px;
		height: 34px;
		box-sizing: border-box;
		border: 3px dashed currentColor;
		border-radius: 50%;
	}
	.nodisc {
		position: absolute;
		left: 228px;
		top: 150px;
		padding: 6px 10px;
		background: var(--accent);
		color: #0a0a0a;
		border: 3px solid var(--black);
		box-shadow: 4px 4px 0.6px var(--hard);
		transform: rotate(6deg);
		font-weight: 700;
		font-size: 13px;
	}
	.float {
		animation: game-float 4.2s ease-in-out infinite;
		will-change: transform;
		backface-visibility: hidden;
	}
	.case {
		width: 246px;
		height: 350px;
		box-sizing: border-box;
		padding: 8px 8px 8px 14px;
		background: #3a3a37;
		border: 3px solid #0a0a0a;
		border-radius: 4px 8px 8px 4px;
		box-shadow: var(--gcase);
	}
	.case img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* disc slides out of the case */
	.disc-pos {
		position: absolute;
		left: 32px;
		top: 74px;
		transform: translateX(0);
		transition: transform 260ms ease-in;
	}
	.disc-pos.out {
		transform: translateX(160px);
		transition: transform 650ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.disc-pos.cart.out {
		transform: translateX(250px);
	}
	.disc {
		position: relative;
		width: 230px;
		height: 230px;
		border-radius: 50%;
		-webkit-mask: radial-gradient(circle, transparent 0 23px, #000 23.5px);
		mask: radial-gradient(circle, transparent 0 23px, #000 23.5px);
		transform: rotate(-130deg);
		transition: transform 260ms ease-in;
		filter: drop-shadow(5px 5px 0 rgba(0, 0, 0, 0.35));
	}
	.out .disc {
		transform: rotate(90deg);
		transition: transform 650ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.rim {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		box-sizing: border-box;
		border: 3px solid #0a0a0a;
		background: conic-gradient(from 30deg, #cfd4d8, #f4f3ee, #bfe0ec, #e6d7ee, #f4f3ee, #d3e8c4, #efe4c6, #cfd4d8);
	}
	.face {
		position: absolute;
		inset: 8px;
		border-radius: 50%;
		overflow: hidden;
		background: #f5f4ef;
		border: 2px solid #0a0a0a;
		color: #0a0a0a;
	}
	.groove {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 143px;
		height: 143px;
		margin: -71px 0 0 -71px;
		border-radius: 50%;
		border: 1px solid rgba(10, 10, 10, 0.25);
	}
	.print {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		max-width: none;
	}
	.dt,
	.ds {
		fill: currentColor;
		text-anchor: middle;
		letter-spacing: 0;
	}
	.dt {
		font-weight: 700;
	}
	.hole {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 69px;
		height: 69px;
		margin: -34px 0 0 -34px;
		border-radius: 50%;
		box-sizing: border-box;
		border: 2px solid #0a0a0a;
		background: radial-gradient(circle, transparent 0 26px, rgba(10, 10, 10, 0.55) 26px 27px, rgba(210, 216, 222, 0.92) 27px);
	}
	.shine {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: conic-gradient(from 200deg, transparent 0 8%, rgba(255, 255, 255, 0.45) 12%, transparent 18% 58%, rgba(255, 255, 255, 0.3) 62%, transparent 68%);
		pointer-events: none;
	}
	.cartridge {
		position: relative;
		top: 53px;
		width: 204px;
		height: 126px;
		box-sizing: border-box;
		border: 3px solid #0a0a0a;
		border-radius: 4px 9px 9px 4px;
		background: linear-gradient(135deg, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0) 35%), #1e9c6a;
		box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.18), 6px 6px 0.6px rgba(0, 0, 0, 0.35);
		overflow: hidden;
	}
	.ridges {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		height: 14px;
		background: repeating-linear-gradient(90deg, rgba(10, 10, 10, 0.35) 0 2px, transparent 2px 6px);
		border-bottom: 2px solid rgba(10, 10, 10, 0.45);
	}
	.notch {
		position: absolute;
		right: -3px;
		top: -3px;
		width: 18px;
		height: 18px;
		background: var(--gbg);
		transform: rotate(45deg) translate(9px, -9px);
	}
	.label {
		position: absolute;
		left: 16px;
		right: 16px;
		top: 22px;
		bottom: 14px;
		box-sizing: border-box;
		padding: 6px 8px;
		background: #f5f4ef;
		border: 2px solid #0a0a0a;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		color: #0a0a0a;
	}
	.ct {
		font-weight: 700;
		font-size: 14px;
		line-height: 1.05;
	}
	.cb {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 6px;
		font-size: 9px;
		letter-spacing: 0.08em;
	}
	.cb i {
		flex: none;
		width: 22px;
		height: 5px;
		background: var(--gacc);
	}
	.pins {
		position: absolute;
		left: 22px;
		right: 22px;
		bottom: 0;
		height: 5px;
		background: repeating-linear-gradient(90deg, #c9a227 0 3px, transparent 3px 6px);
	}

	/* download code instead of a disc */
	@property --n {
		syntax: '<integer>';
		inherits: true;
		initial-value: 99;
	}
	.slip {
		position: relative;
		top: -6px;
		left: -8px;
		box-sizing: border-box;
		width: 182px;
		padding: 14px 14px 20px;
		/* torn off at the bottom */
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 7px), 95% 100%, 90% calc(100% - 7px), 85% 100%, 80% calc(100% - 7px), 75% 100%, 70% calc(100% - 7px), 65% 100%, 60% calc(100% - 7px), 55% 100%, 50% calc(100% - 7px), 45% 100%, 40% calc(100% - 7px), 35% 100%, 30% calc(100% - 7px), 25% 100%, 20% calc(100% - 7px), 15% 100%, 10% calc(100% - 7px), 5% 100%, 0 calc(100% - 7px));
		background: #f5f4ef;
		color: #0a0a0a;
		font-size: 10px;
		line-height: 1.3;
		transform: rotate(2deg);
	}
	.slip strong {
		display: block;
		color: #0a0a0a !important;
		font-size: 22px;
		font-weight: 800;
		line-height: 1;
	}
	.sl {
		margin-top: 8px;
		display: flex;
		justify-content: space-between;
		font-weight: 700;
	}
	.bars {
		margin-top: 10px;
		height: 30px;
		background: repeating-linear-gradient(90deg, #0a0a0a 0 2px, transparent 2px 5px, #0a0a0a 5px 6px, transparent 6px 8px, #0a0a0a 8px 12px, transparent 12px 14px);
	}
	.code {
		margin-top: 5px;
		padding-bottom: 8px;
		border-bottom: 2px dashed #0a0a0a;
		font-size: 13px;
		font-weight: 700;
		text-align: center;
	}
	.pct::after {
		counter-reset: pct var(--n);
		content: counter(pct) ' %';
	}
	.dl {
		margin-top: 4px;
		height: 14px;
		box-sizing: border-box;
		padding: 2px;
		border: 2px solid #0a0a0a;
	}
	.dl i {
		display: block;
		height: 100%;
		background: #0a0a0a;
		transform: scaleX(0.97);
		transform-origin: left;
	}
	/* races to 99 % and stays there */
	.pct {
		--n: 99;
	}
	.out .pct {
		animation: slip-count 2.6s cubic-bezier(0.1, 0.7, 0.2, 1) 0.5s backwards;
	}
	.out .dl i {
		animation: slip-bar 2.6s cubic-bezier(0.1, 0.7, 0.2, 1) 0.5s backwards;
	}
	.out .left {
		animation: slip-late 0.01s linear 3.2s backwards;
	}
	@keyframes slip-count {
		from { --n: 0 }
	}
	@keyframes slip-bar {
		from { transform: scaleX(0) }
	}
	@keyframes slip-late {
		from { opacity: 0 }
	}
	@media (prefers-reduced-motion: reduce) {
		.out .pct,
		.out .dl i,
		.out .left {
			animation: none;
		}
	}

	/* text next to the case */
	.text {
		position: relative;
		flex: 1 1 auto;
		min-width: 0;
		display: grid;
	}
	.text > .v,
	.mhint > span {
		grid-area: 1 / 1;
		min-width: 0;
		visibility: hidden;
	}
	.text > .v.cur,
	.mhint > span.cur {
		visibility: visible;
	}
	.themed .text {
		flex: 0 1 480px;
		margin-left: auto;
	}
	.big {
		margin-top: 8px;
		font-size: 64px;
		line-height: 0.92;
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: -0.01em;
		overflow-wrap: anywhere;
	}
	.themed .big {
		font-size: 60px;
	}
	.themed .big.long {
		font-size: 46px;
	}
	.badge {
		margin-top: 12px;
		display: inline-block;
		padding: 4px 8px;
		background: var(--gacc);
		color: #0a0a0a;
		font-size: 12px;
		font-weight: 700;
	}
	.lead {
		margin: 22px 0 0;
		max-width: 560px;
		padding-left: 16px;
		border-left: 5px solid var(--gacc);
		font-size: 21px;
		line-height: 1.35;
	}
	.browse {
		margin-top: 24px;
		font-size: 12px;
	}
	.facts {
		margin-top: 24px;
		display: flex;
		gap: 12px 36px;
		flex-wrap: wrap;
		font-size: 12px;
	}
	.facts .sub {
		font-size: 12px;
	}
	.factsm,
	.mhint,
	.pnav,
	.lp {
		display: none;
	}

	/* cover strip */
	.strip {
		margin-top: 26px;
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		gap: 14px;
		padding: 18px 6px 0;
		border-bottom: 4px solid var(--gline);
		overflow-x: auto;
		scrollbar-width: none;
	}
	.strip button {
		flex: none;
		width: 80px;
		height: 114px;
		padding: 3px 3px 3px 6px;
		box-sizing: border-box;
		cursor: var(--cur-pointer, pointer);
		background: #3a3a37;
		border: 3px solid #0a0a0a;
		border-radius: 3px 5px 5px 3px;
		box-shadow: 3px 3px 0.6px rgba(10, 10, 10, 0.3);
		transition: transform 200ms ease-out, box-shadow 200ms;
	}
	.strip button:last-child {
		margin-right: 6px;
	}
	.strip button.on {
		background: #0a0a0a;
		transform: translateY(-14px);
		box-shadow: 5px 5px 0.6px var(--gacc);
	}
	.strip button:hover:not(.on) {
		transform: translateY(-6px);
	}
	.strip button:focus-visible {
		outline-offset: 2px;
	}
	.strip img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		pointer-events: none;
	}
	.credit-line {
		margin-top: 16px;
		font-size: 12px;
	}

	/* tablet: case + text stacked only when the row gets tight */
	@container (max-width: 980px) {
		.themed .text {
			flex: 1 1 auto;
		}
	}

	/* phone: mobile design */
	@container (max-width: 760px) {
		.layer {
			background: var(--bm);
		}
		/* room for the wallpaper credit is always reserved, with or without one */
		.hero,
		.hero.has-credit {
			padding-bottom: 40px;
		}
		.dh,
		.credit .cd,
		.facts,
		.browse {
			display: none;
		}
		.credit .cm {
			display: inline;
		}
		.credit {
			bottom: 8px;
		}
		.sub {
			font-size: 12px;
		}
		.area,
		.themed .area {
			margin-top: 16px;
			display: block;
			min-height: 0;
		}
		/* scaled, not zoomed: under `zoom` Safari bumps the slip's 10px print up to its 9px minimum font
		   size, the lines wrap and the slip grows down over the game title. The negative margins give
		   back the room the unscaled 450 × 380 box would take */
		.stage {
			transform: scale(0.61);
			transform-origin: 0 0;
			margin-right: calc(450px * -0.39);
			margin-bottom: calc(380px * -0.39);
		}
		.text {
			margin-top: 14px;
		}
		/* phones: only the current text takes space, the strip below is kept in place by keepStrip() */
		.text > .v {
			display: none;
		}
		.text > .v.cur {
			display: block;
		}
		.big,
		.themed .big {
			margin-top: 6px;
			font-size: 40px;
			line-height: 0.95;
		}
		.themed .big {
			font-size: 34px;
		}
		.themed .big.longm,
		.themed .big.long.longm {
			font-size: 26px;
		}
		.lead {
			margin-top: 14px;
			padding-left: 12px;
			border-left-width: 4px;
			font-size: 15px;
		}
		.factsm {
			display: block;
			margin-top: 12px;
		}
		.mhint {
			display: grid;
			margin-top: 18px;
		}
		.strip {
			margin: 0 calc(var(--pad-s) * -1);
			justify-content: flex-start;
			scroll-snap-type: x mandatory;
			padding: 22px 22px 10px;
			border-bottom: 0;
			border-top: 0;
			box-shadow: 0 4px 0.6px var(--gline);
		}
		.strip button {
			scroll-snap-align: center;
			width: 74px;
			height: 106px;
		}
		.credit-line {
			margin-top: 18px;
		}
	}
	/* tablets: the phone layout on a wide card (portrait) and the desktop layout on a short row
	   (landscape) get their own wallpaper framing where a theme sets one (tpos / lpos in data.js) */
	@container (min-width: 560px) and (max-width: 760px) {
		.layer {
			background: var(--bt, var(--bm));
		}
	}
	@container (min-width: 761px) and (max-width: 1180px) {
		.layer {
			background: var(--bl, var(--bd));
		}
	}
	/* Touch screens held sideways (tablet and phone landscape): the window is short, so the module
	   gets compact enough to fit on one screen. The stage is scaled (not zoomed, see the phone rule)
	   and the negative margins give back the room of the unscaled 450 × 380 box. Desktop stays as is. */
	@media (hover: none) and (orientation: landscape) and (max-height: 860px) {
		.games {
			--sz: 0.78;
		}
		@container (min-width: 761px) {
			.hero,
			.hero.has-credit {
				padding-bottom: 14px;
			}
			.area,
			.themed .area {
				margin-top: 10px;
				gap: 32px;
				min-height: calc(380px * var(--sz));
			}
			.stage {
				transform: scale(var(--sz));
				transform-origin: 0 0;
				margin-right: calc(450px * (var(--sz) - 1));
				margin-bottom: calc(380px * (var(--sz) - 1));
			}
			.big {
				font-size: 48px;
			}
			.themed .big {
				font-size: 44px;
			}
			.themed .big.long {
				font-size: 36px;
			}
			.lead {
				margin-top: 14px;
				font-size: 17px;
			}
			.browse,
			.facts {
				margin-top: 14px;
			}
			.strip {
				margin-top: 12px;
				padding-top: 16px;
			}
			.strip button {
				width: 64px;
				height: 91px;
			}
			.credit-line {
				margin-top: 10px;
			}
		}
	}
	/* phones sideways: even shorter. Case and text side by side instead of stacked, on the wide
	   wallpaper framing (dark on the right, where the text now sits) */
	@media (hover: none) and (orientation: landscape) and (max-height: 500px) {
		.games {
			--sz: 0.56;
		}
		.big,
		.themed .big {
			font-size: 32px;
		}
		.themed .big.long,
		.themed .big.longm,
		.themed .big.long.longm {
			font-size: 26px;
		}
		.lead {
			margin-top: 10px;
			font-size: 14px;
		}
		.mhint {
			display: none;
		}
		@container (max-width: 760px) {
			.layer {
				background: var(--bl, var(--bd));
			}
			/* the text starts further left than on desktop: one more layer of the theme's dark behind it */
			.layer::after {
				content: '';
				position: absolute;
				inset: 0;
				background: linear-gradient(90deg, transparent 28%, color-mix(in srgb, var(--gbg) 72%, transparent) 42%, color-mix(in srgb, var(--gbg) 72%, transparent) 100%);
			}
			.hero,
			.hero.has-credit {
				padding-bottom: 34px;
			}
			.area,
			.themed .area {
				margin-top: 8px;
				display: flex;
				align-items: center;
				gap: 20px;
			}
			.stage {
				flex: none;
				transform: scale(var(--sz));
				margin-right: calc(450px * (var(--sz) - 1));
				margin-bottom: calc(380px * (var(--sz) - 1));
			}
			.text {
				margin-top: 0;
			}
			.factsm {
				margin-top: 8px;
			}
			.strip {
				padding: 16px 22px 8px;
			}
			.strip button {
				width: 52px;
				height: 74px;
			}
			.credit-line {
				margin-top: 10px;
			}
		}
	}
	/* small phones: the theme fonts are wide, one step down keeps titles like "Cyberpunk" whole */
	/* Phones, like the bookshelf: no cover strip under the hero. The case is the carousel (swipe it, or
	   ← → in the row under it, eject on the left), the stage is smaller and centred. About 250px less. */
	@container (max-width: 559px) {
		.strip,
		.mhint,
		.ld {
			display: none;
		}
		.lp {
			display: inline;
		}
		.stage {
			--s: 0.54;
			touch-action: pan-y;
			transform: scale(var(--s));
			margin-left: calc((100% - 450px * var(--s)) / 2);
			margin-right: calc(450px * (var(--s) - 1));
			margin-bottom: calc(380px * (var(--s) - 1));
		}
		.pnav {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 12px;
			margin-top: 14px;
		}
		.pnav .btn-ghost {
			color: var(--gink);
			border-color: var(--gline);
			background: var(--gbg);
		}
		.pnav .btn-ghost:hover {
			background: var(--gacc);
			color: var(--black);
		}
		.eject {
			font-size: 12px;
		}
		.eject.off {
			visibility: hidden;
		}
		.pn-r {
			display: flex;
			align-items: center;
			gap: 10px;
		}
		/* the count lives in the row under the case now, not twice */
		.hob-head > span:last-child {
			display: none;
		}
		.count {
			min-width: 6ch;
			white-space: nowrap;
			text-align: center;
			font-size: 13px;
			font-weight: 700;
			color: var(--gink);
		}
		.text {
			margin-top: 16px;
		}
		.credit-line {
			margin-top: 14px;
		}
	}
	@container (max-width: 340px) {
		.themed .big {
			font-size: 28px;
		}
		.themed .big.longm,
		.themed .big.long.longm {
			font-size: 22px;
		}
	}
</style>
