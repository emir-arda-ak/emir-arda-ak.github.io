<script>
	import { onNavigate } from '$app/navigation';
	import { base } from '$app/paths';
	import { t, pick } from '$lib/i18n/index.svelte.js';
	import tldrCopy from '$lib/i18n/pages/tldr.js';
	import { navItems, projects } from '$lib/config.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import { shutterClack } from '$lib/sfx.js';
	import { takeSkip, takeMirror, setLangShutter, setSwapShutter } from '$lib/shutter.js';
	import { onMount } from 'svelte';
	import { fit } from '$lib/actions/fit.js';
	import Logo from './Logo.svelte';

	/**
	 * Page transition: a black shutter slams across the screen along the A diagonal (/), the AK
	 * monogram and the destination's name on it, then leaves along the K diagonal (\). A lime edge
	 * leads in and trails out. Back/forward in the browser runs it mirrored (from the right).
	 * Clicks are blocked while it covers. Skipped on the first load, for same-page hash/query changes,
	 * when leaving the site, under prefers-reduced-motion and after a poster tear (skipShutter() in
	 * lib/shutter.js: the tear is the transition there).
	 * The panel and its edge are skewed sheets that only slide, the content is turned back by the opposite
	 * transform: transforms run on the compositor, an animated clip-path repaints the screen on every frame
	 * (visibly rough in Firefox).
	 * The language toggle runs it too (runLang below): the new language's name on the panel.
	 * So does fun mode in the mode menu (runSwap); TL;DR there is a navigation, mirrored (from its side).
	 */

	const IN = 250; // ms, shutter in
	const HOLD = 110; // ms on screen (at least; it waits for the new page)
	const HOLD_LANG = 240; // ms on screen for a language switch (nothing to load, time to read it)
	const OUT = 250; // ms, shutter out
	const EDGE = 10; // px, the lime edge (horizontal)
	const SA = 0.7367; // the A diagonal: dx per dy
	const SK = 0.765; // the K diagonal
	const EASE = 'cubic-bezier(0.76, 0, 0.24, 1)';

	let on = $state(false);
	let mirrored = $state(false); // from the right
	let passThrough = $state(false); // language switch: clicks reach the toggle
	let label = $state({ n: '', kicker: '', name: '' });
	/** @type {HTMLDivElement | undefined} */
	let panel = $state();
	/** @type {HTMLDivElement | undefined} */
	let inner = $state();
	/** @type {HTMLDivElement | undefined} */
	let edge = $state();
	/** @type {HTMLDivElement | undefined} */
	let content = $state();
	/** @type {Animation[]} */
	let running = [];
	let seq = 0;

	/** the destination's name (and, on a case study, "Work" above it), from the nav and the project list */
	function labelFor(/** @type {string} */ path) {
		const p = path.startsWith(base) ? path.slice(base.length) || '/' : path;
		const parts = p.split('/').filter(Boolean);
		const nav = t().nav;
		const item = navItems.find((i) => i.path === `/${parts[0] ?? ''}${parts[0] ? '/' : ''}`);
		if (parts[0] === 'work' && parts[1]) {
			const proj = projects.find((x) => x.slug === parts[1]);
			if (proj) return { n: '', kicker: nav.work, name: proj.title };
		}
		if (parts[0] === 'tldr') return { n: '', kicker: '', name: pick(tldrCopy).toTldr }; // recruiter mode
		if (item) return { n: '', kicker: '', name: nav[/** @type {keyof typeof nav} */ (item.id)] };
		return { n: '', kicker: '', name: '' };
	}

	/** sets the sheets' width for this screen (enough for both diagonals), returns it */
	function size() {
		const view = panel?.parentElement?.clientWidth ?? innerWidth; // without the scrollbar
		const w = Math.ceil(innerWidth + innerHeight * Math.max(SA, SK) + 4 * EDGE);
		if (panel) panel.style.width = `${w}px`;
		if (edge) edge.style.width = `${w}px`;
		if (inner) inner.style.width = `${view}px`;
		return w;
	}
	/** slides a sheet with the slant `tan` (dx per dy); the panel's content stands still meanwhile
	 * @param {number} tan @param {number} from @param {number} to x of the top left corner @param {number} d lead of the lime edge @param {number} dur */
	function slide(tan, from, to, d, dur) {
		const deg = (Math.atan(tan) * 180) / Math.PI;
		const at = (/** @type {number} */ x) => ({ transform: `translateX(${x.toFixed(1)}px) skewX(${deg}deg)` });
		const un = (/** @type {number} */ x) => ({ transform: `skewX(${-deg}deg) translateX(${(-x).toFixed(1)}px)` });
		return [play(panel, [at(from), at(to)], dur), play(inner, [un(from), un(to)], dur), play(edge, [at(from + d), at(to + d)], dur)];
	}
	function stop() {
		running.forEach((a) => a.cancel());
		running = [];
	}
	/** @param {Element | undefined} el @param {Keyframe[]} k @param {number} dur */
	function play(el, k, dur) {
		if (!el) return Promise.resolve();
		const a = el.animate(k, { duration: dur, easing: EASE, fill: 'forwards' });
		running.push(a);
		return a.finished.catch(() => {});
	}

	/** the leading edge (/) sweeps from off-screen left to past the right edge */
	function cover(/** @type {boolean} */ back) {
		stop();
		on = true;
		mirrored = back;
		const w = size();
		const a = innerHeight * SA;
		const dir = back ? -1 : 1;
		return Promise.all([
			...slide(-SA, -w - EDGE, innerWidth + a - w, EDGE, IN),
			play(content, [{ translate: `${-6 * dir}% 0`, scale: '1.06' }, { translate: '0 0', scale: '1' }], IN)
		]).then(() => shutterClack());
	}
	/** the trailing edge (\) follows it out to the right */
	function uncover(/** @type {boolean} */ back) {
		stop();
		mirrored = back;
		const id = seq;
		size();
		const dir = back ? -1 : 1;
		return Promise.all([
			...slide(SK, -innerHeight * SK, innerWidth + EDGE, -EDGE, OUT),
			play(content, [{ translate: '0 0' }, { translate: `${6 * dir}% 0` }], OUT)
		]).then(() => {
			if (id !== seq) return; // a newer run took over (it cancelled this one)
			stop();
			on = false;
			passThrough = false;
		});
	}
	const wait = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));

	onNavigate((nav) => {
		const fromRight = takeMirror();
		if (takeSkip()) return; // e.g. a torn poster: the tear already was the transition
		if (!nav.from || !nav.to || nav.willUnload || reducedMotion()) return;
		if (nav.from.url.pathname === nav.to.url.pathname) return;
		const back = fromRight || (nav.type === 'popstate' && (nav.delta ?? 0) < 0);
		const id = ++seq;
		phase = 'idle';
		passThrough = false;
		pending?.(); // a language switch still on its way in: apply it now
		pending = null;
		label = labelFor(nav.to.url.pathname);
		return cover(back).then(() => {
			const shown = wait(HOLD);
			nav.complete
				.catch(() => {})
				.then(() => shown)
				.then(() => id === seq && uncover(back));
		});
	});

	/** language switch state: 'in' sweeping in, 'hold' covering, 'idle' otherwise (also while leaving) */
	let phase = 'idle';
	/** @type {(() => void) | null} */
	let pending = null;
	let holdUntil = 0;

	/** @param {{ n: string, kicker: string, name: string }} lbl @param {() => void} swap */
	function runLang(lbl, swap) {
		label = lbl;
		if (phase === 'in') {
			pending = swap; // swapped once covered
			return;
		}
		if (phase === 'hold') {
			swap();
			holdUntil = performance.now() + HOLD_LANG;
			return;
		}
		const id = ++seq;
		pending = swap;
		phase = 'in';
		passThrough = true;
		cover(false).then(async () => {
			if (id !== seq) return;
			phase = 'hold';
			pending?.();
			pending = null;
			holdUntil = performance.now() + HOLD_LANG;
			while (performance.now() < holdUntil) await wait(holdUntil - performance.now());
			if (id !== seq) return;
			phase = 'idle';
			uncover(false);
		});
	}

	/** covers, swaps underneath, leaves (swap runs in any case) @param {{ n: string, kicker: string, name: string }} lbl @param {() => void} swap */
	function runSwap(lbl, swap) {
		if (reducedMotion()) return swap();
		const id = ++seq;
		phase = 'idle';
		passThrough = false;
		pending?.();
		pending = null;
		label = lbl;
		cover(false).then(async () => {
			swap();
			await wait(HOLD_LANG);
			if (id === seq) uncover(false);
		});
	}
	onMount(() => {
		const off = [setLangShutter(runLang), setSwapShutter(runSwap)];
		return () => off.forEach((f) => f());
	});
</script>

<div class="shutter" class:on class:mirrored class:pass={passThrough} aria-hidden="true" data-sfx="off">
	<div class="edge" bind:this={edge}></div>
	<div class="panel" bind:this={panel}>
		<div class="inner" bind:this={inner}>
			<div class="flip">
				<div class="content" bind:this={content}>
					<Logo size={120} class="mark" />
					<!-- n: only the language code now ("DE / Sprache"); the nav pages no longer carry numbers -->
					{#if label.n || label.kicker}<p class="kicker">{label.n}{#if label.n && label.kicker}&nbsp;/&nbsp;{/if}{label.kicker}</p>{/if}
					{#if label.name}<p class="name" use:fit={{ min: 0.3 }}>{label.name}</p>{/if}
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	.shutter {
		position: fixed;
		inset: 0;
		z-index: 9000; /* above the header and the ticket; the EmirPoints rain stays on top */
		overflow: hidden;
		visibility: hidden;
		pointer-events: none;
	}
	.shutter.mirrored {
		transform: scaleX(-1);
	}
	/* while it covers, clicks land on the shutter, not on the page underneath */
	.shutter.on {
		visibility: visible;
		pointer-events: auto;
	}
	.shutter.on.pass {
		pointer-events: none;
	}
	.edge,
	.panel {
		position: absolute;
		inset: 0 auto 0 0;
		width: 200%;
		transform: translateX(-300%);
		transform-origin: 0 0;
	}
	.on .edge,
	.on .panel,
	.on .inner {
		will-change: transform;
	}
	.edge {
		background: var(--accent);
	}
	.panel {
		overflow: hidden;
		overflow: clip;
		background: var(--block);
		color: var(--on-block);
	}
	.inner {
		position: absolute;
		top: 0;
		left: 0;
		width: 100vw;
		height: 100%;
		transform-origin: 0 0;
	}
	.flip {
		display: grid;
		grid-template-columns: minmax(0, 1fr); /* a fixed track, so a long name shrinks (fit) instead of widening it */
		place-items: center;
		width: 100%;
		height: 100%;
	}
	.mirrored .flip {
		transform: scaleX(-1);
	}
	.content {
		display: grid;
		justify-items: center;
		width: min(100% - 48px, 1100px);
		min-width: 0;
		text-align: center;
	}
	.content :global(.mark) {
		width: clamp(64px, 9vw, 120px);
		height: auto;
		max-width: none;
	}
	.kicker {
		margin: 22px 0 6px;
		font-family: var(--mono);
		font-size: 13px;
		font-weight: 700;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--accent);
	}
	.name {
		width: 100%;
		margin: 0;
		font-size: clamp(56px, 11vw, 168px);
		font-weight: 900;
		font-stretch: 125%;
		line-height: 0.86;
		letter-spacing: -0.045em;
		text-transform: uppercase;
		white-space: nowrap;
		overflow: hidden; /* fit measures scrollWidth against this box */
	}
	/* no kicker in between (the modes): keep its air under the monogram */
	.content :global(.mark + .name) {
		margin-top: 28px;
	}
</style>
