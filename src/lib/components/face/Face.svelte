<script>
	import { onMount, untrack } from 'svelte';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import { STILL, MOVING } from './art.js';

	/**
	 * The portrait on the mode menu and on the start page's split. The eyes follow the pointer; the mood follows
	 * the distance to two labels: happy near `happy`, sad near `sad` (`moods` names other pairs, `tilt` leans the
	 * head by that many degrees with the mood). Drawn in VectorCraft (design/ak-face): every moving
	 * shape exists once per mood with the same points, so the moods blend by plain interpolation.
	 * `happy` and `sad` are the labels inside the two answer buttons; the disc behind it belongs to the menu.
	 * Four stacked layers: the bust, the head and the features only move by CSS transforms (compositor), and a
	 * path is only redrawn when its own shape changes. One big SVG repaints as a whole, which stutters in Firefox.
	 * Keyboard: focusing an answer counts as pointing at it. `hold` pins the mood (the answer is in). Touch (no pointer to follow): a tap counts,
	 * in between the face glances from one answer to the other; `idle` does that with a mouse too, while it is away.
	 * `onglance` hears which label it looks at (1 happy, -1 sad, 0 straight ahead). Off screen it rests.
	 * @type {{ happy?: HTMLElement, sad?: HTMLElement, label?: string, hold?: number | null, moods?: [string, string],
	 *   tilt?: number, idle?: boolean, onglance?: (side: 1 | 0 | -1) => void }}
	 */
	let { happy, sad, label = '', hold = null, moods = ['sad', 'happy'], tilt = 0, idle = false, onglance } = $props();
	const uid = $props.id();

	/** eye centres and iris radius in the artboard (see IRIS in design/ak-face/art.py) */
	const EYES = /** @type {const} */ ({ L: [416, 425], R: [610, 423] });
	const IRIS = 24.4;
	const MID = [513, 424];
	/** the disc (the only round element); the head breaks out of it */
	const DISC = { x: 450, y: 530, r: 400 };

	/** the artboard's visible part, and the eyes' box inside it: (300 396) to (700 516) */
	const BOX = '40 6 820 934';
	const EB = { x: 300, y: 396, w: 400, h: 120 };

	/** @type {SVGSVGElement | undefined} */
	let svg = $state();

	// current values; drawn by draw()
	let mood = $state(0); // -1 sad … 1 happy
	let blink = $state(0);
	let gaze = $state({ lx: 0, ly: 0, rx: 0, ry: 0, hx: 0, hy: 0 });

	const num = /-?\d+(?:\.\d+)?/g;
	/** @typedef {{ t: string[], neg: number[], neutral: number[], pos: number[], closed?: number[] }} Morph */
	const [NEG, POS] = untrack(() => moods); // fixed for the life of a portrait
	/** @type {Record<string, Morph>} */
	const morphs = {};
	for (const [n, v] of Object.entries(/** @type {Record<string, any>} */ (MOVING))) {
		const read = (/** @type {string} */ d) => (d.match(num) ?? []).map(Number);
		morphs[n] = { t: v.neutral.split(num), neg: read(v[NEG]), neutral: read(v.neutral), pos: read(v[POS]) };
		if (v.closed) morphs[n].closed = read(v.closed);
	}
	/** @param {string} n @param {number} m mood @param {number} b how far the lids are shut, 0 … 1 */
	function shape(n, m, b) {
		const { t, neutral, pos, neg, closed } = morphs[n];
		const to = m < 0 ? neg : pos;
		const k = Math.abs(m);
		let d = t[0];
		for (let i = 0; i < neutral.length; i++) {
			let v = neutral[i] + (to[i] - neutral[i]) * k;
			if (closed && b) v += (closed[i] - v) * b;
			d += Math.round(v * 10) / 10 + t[i + 1];
		}
		return d;
	}
	// shapes are redrawn in small steps, not every frame: 1/100 of a mood, 1/20 of a blink
	const moodStep = $derived(Math.round(mood * 100) / 100);
	// looking down lowers the lids a little
	const lids = $derived(Math.round(Math.min(1, Math.max(blink, gaze.ly > 0 ? gaze.ly * 0.22 : 0)) * 20) / 20);
	const names = Object.keys(morphs);
	const LIDS = names.filter((n) => morphs[n].closed);
	const REST = names.filter((n) => !morphs[n].closed);
	const FACE = REST.filter((n) => !n.startsWith('bag'));
	const lid = $derived(Object.fromEntries(LIDS.map((n) => [n, shape(n, moodStep, lids)])));
	const d = $derived(Object.fromEntries(REST.map((n) => [n, shape(n, moodStep, 0)])));

	let kick = () => {};
	$effect(() => {
		if (hold !== null) kick();
	});

	const clamp = (/** @type {number} */ v) => Math.max(-1, Math.min(1, v));

	onMount(() => {
		const still = reducedMotion();
		const touch = window.matchMedia('(hover: none)').matches;
		/** where the face looks, in client px (null = straight ahead) @type {{ x: number, y: number } | null} */
		let at = null;
		let goal = 0;
		let raf = 0;
		/** @type {ReturnType<typeof setTimeout>[]} */
		const timers = [];
		const later = (/** @type {() => void} */ fn, /** @type {number} */ ms) => void timers.push(setTimeout(fn, ms));

		/** distance from a point to a box, 0 inside */
		const dist = (/** @type {DOMRect} */ r, /** @type {number} */ x, /** @type {number} */ y) =>
			Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));

		/** @param {number} x @param {number} y */
		function look(x, y) {
			at = { x, y };
			if (happy && sad) {
				const a = dist(happy.getBoundingClientRect(), x, y);
				const b = dist(sad.getBoundingClientRect(), x, y);
				goal = a + b ? (b - a) / (a + b) : 0;
			}
			wake();
		}
		/** @param {HTMLElement} el */
		function lookAt(el) {
			const r = el.getBoundingClientRect();
			look(r.left + r.width / 2, r.top + r.height / 2);
		}

		function aim() {
			const g = { lx: 0, ly: 0, rx: 0, ry: 0, hx: 0, hy: 0 };
			const m = svg?.getScreenCTM();
			if (!at || !m) return g;
			const p = new DOMPoint(at.x, at.y).matrixTransform(m.inverse());
			/** direction from a point, full deflection from `reach` away @param {readonly number[]} o @param {number} reach */
			const dir = (o, reach) => {
				const x = p.x - o[0];
				const y = p.y - o[1];
				const l = Math.hypot(x, y) || 1;
				const k = Math.min(1, l / reach) / l;
				return [x * k, y * k];
			};
			// each eye aims on its own: hold the pointer on the nose and see
			[g.lx, g.ly] = dir(EYES.L, 240);
			[g.rx, g.ry] = dir(EYES.R, 240);
			[g.hx, g.hy] = dir(MID, 700);
			return g;
		}

		let last = 0;
		/** @param {number} now */
		function frame(now) {
			raf = 0;
			const dt = last ? Math.min(50, now - last) : 16;
			last = now;
			const to = aim();
			const fast = still ? 1 : 1 - Math.exp(-dt / 55);
			const slow = still ? 1 : 1 - Math.exp(-dt / 140);
			const want = hold ?? goal;
			let rest = Math.abs(want - mood);
			mood = clamp(mood + (want - mood) * slow);
			const g = { ...gaze };
			for (const k of /** @type {(keyof typeof g)[]} */ (Object.keys(g))) {
				rest = Math.max(rest, Math.abs(to[k] - g[k]));
				g[k] += (to[k] - g[k]) * (k[0] === 'h' ? slow : fast);
			}
			gaze = g;
			if (rest > 0.002) wake();
			else last = 0;
		}
		let seen = true;
		let glances = 0;
		function wake() {
			if (!raf && seen) raf = requestAnimationFrame(frame);
		}

		const io = new IntersectionObserver(([e]) => {
			if (e.isIntersecting && !seen) glances = 0; // in view again: one more round
			seen = e.isIntersecting;
			if (seen) wake();
		});
		if (svg) io.observe(svg);

		/** the answer an event belongs to @param {Event} e */
		const answer = (e) => [happy, sad].find((el) => (el?.closest('button') ?? el)?.contains(/** @type {Node} */ (e.target)));
		kick = wake;

		let moved = -1e9; // when the pointer was last active: the glancing waits for it
		const follow = (/** @type {PointerEvent} */ e) => {
			moved = performance.now();
			if (seen) look(e.clientX, e.clientY);
		};
		const onmove = (/** @type {PointerEvent} */ e) => e.pointerType !== 'touch' && follow(e);
		const ondown = follow;
		const onfocus = (/** @type {FocusEvent} */ e) => {
			const el = answer(e);
			if (el && /** @type {HTMLElement} */ (e.target).matches(':focus-visible')) lookAt(el);
		};
		const opts = { passive: true };
		// the eyes follow the pointer in every case. Reduced motion only drops the easing (fast = slow = 1 in
		// frame()), the blinking and the glancing by itself: nothing moves unless the visitor moves the pointer.
		// (It used to turn only to the answer under the pointer there, which looked like the eyes were broken.)
		window.addEventListener('pointermove', onmove, opts);
		window.addEventListener('pointerdown', ondown, opts);
		window.addEventListener('focusin', onfocus);

		if (!still) {
			const shut = () => {
				const t0 = performance.now();
				const step = (/** @type {number} */ t) => {
					const k = (t - t0) / 190;
					blink = k >= 1 ? 0 : Math.sin(Math.PI * Math.max(0, k));
					if (k < 1 && svg) requestAnimationFrame(step);
				};
				if (seen) requestAnimationFrame(step);
				later(shut, 2400 + Math.random() * 3600);
			};
			later(shut, 1600);
			if (touch || idle) {
				// `idle` looks at each label once per visit and rests again: nothing moves on its own for long
				const once = idle;
				const glance = () => {
					if (seen && (touch || idle) && performance.now() - moved > 2400 && (!once || glances < 3)) {
						const s = once && glances === 2 ? 0 : glances % 2 ? -1 : 1;
						glances++;
						const el = s > 0 ? happy : sad;
						if (s && el) lookAt(el);
						else if (!s) {
							at = null;
							goal = 0;
							wake();
						}
						onglance?.(s);
					}
					later(glance, once ? 1900 : 2600);
				};
				later(glance, 900);
			}
		}
		return () => {
			cancelAnimationFrame(raf);
			io.disconnect();
			timers.forEach(clearTimeout);
			window.removeEventListener('pointermove', onmove);
			window.removeEventListener('pointerdown', ondown);
			window.removeEventListener('focusin', onfocus);
		};
	});

	// the head hangs a little when sad, lifts when happy, and leans towards the pointer (in % of the box, see viewBox)
	const head = $derived(`translateY(${((-6 * mood + 4 * Math.max(0, -mood)) / 9.34).toFixed(3)}%) rotate(${(gaze.hx * 2.6 + mood * tilt).toFixed(2)}deg)`);
	const face = $derived(`translate(${((gaze.hx * 7) / 8.2).toFixed(3)}%, ${((gaze.hy * 5) / 9.34).toFixed(3)}%)`);
</script>

{#snippet parts(/** @type {any[]} */ list)}
	{#each list as p (p.n)}<path d={p.d} class="f-{p.fill}" class:line={p.stroke} class:s-skin={p.stroke === 'skin'} stroke-width={p.w} />{/each}
{/snippet}

{#snippet eye(/** @type {'L' | 'R'} */ s)}
	{@const [x, y] = EYES[s]}
	{@const gx = s === 'L' ? gaze.lx : gaze.rx}
	{@const gy = s === 'L' ? gaze.ly : gaze.ry}
	<path d={lid[`eye${s}`]} class="f-skin" />
	<g clip-path="url(#{uid}-eye-{s})">
		<g transform="translate({(gx * 24).toFixed(1)} {(gy * 10).toFixed(1)})">
			<circle cx={x} cy={y} r={IRIS} class="f-ink" />
			<rect x={x + 3} y={y - 13} width="9" height="9" class="f-skin" />
		</g>
	</g>
	<path d={d[`bag${s}`]} class="f-ink" />
	<path d={lid[`under${s}`]} class="f-ink" />
	<path d={lid[`lid${s}`]} class="f-ink" />
{/snippet}

<div class="face" role="img" aria-label={label}>
	<svg bind:this={svg} viewBox={BOX}>
		<defs><clipPath id="{uid}-disc"><circle cx={DISC.x} cy={DISC.y} r={DISC.r} /></clipPath></defs>
		<g clip-path="url(#{uid}-disc)">{@render parts(STILL.bust)}</g>
	</svg>
	<div class="layer head" style:transform={head}>
		<svg viewBox={BOX}>
			<!-- the cut-out edge: keeps the black hair off a black page -->
			<g class="edge">{#each STILL.head.filter((p) => ['skull', 'hair', 'ear', 'ear-r', 'beard'].includes(p.n)) as p (p.n)}<path d={p.d} />{/each}</g>
			{@render parts(STILL.head)}
		</svg>
		<div class="layer" style:transform={face}>
			<svg viewBox={BOX}>
				{@render parts(STILL.nose)}
				{#each FACE as n (n)}<path d={d[n]} class={n === 'teeth' ? 'f-skin' : 'f-ink'} />{/each}
			</svg>
			<!-- the eyes: a small picture of their own, redrawn while they move -->
			<svg class="eyes" viewBox="{EB.x} {EB.y} {EB.w} {EB.h}">
				<defs>
					<clipPath id="{uid}-eye-L"><path d={lid.eyeL} /></clipPath>
					<clipPath id="{uid}-eye-R"><path d={lid.eyeR} /></clipPath>
				</defs>
				{@render eye('L')}
				{@render eye('R')}
			</svg>
		</div>
	</div>
</div>

<style>
	.face {
		position: relative;
		width: 100%;
		aspect-ratio: 820 / 934;
		pointer-events: none;
	}
	.face svg {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		max-width: none;
		overflow: visible;
	}
	.layer {
		position: absolute;
		inset: 0;
		will-change: transform;
	}
	/* the neck, around which it leans: 450 / 800 in the artboard */
	.head {
		transform-origin: 50% 85.01%;
	}
	.face svg.eyes {
		inset: auto;
		left: 31.71%;
		top: 41.76%;
		width: 48.78%;
		height: 12.85%;
	}
	.f-ink {
		fill: var(--black);
	}
	.f-skin {
		fill: var(--paper-c);
	}
	.f-accent {
		fill: var(--accent);
	}
	.f-none {
		fill: none;
	}
	.line {
		stroke: var(--black);
		stroke-linejoin: miter;
	}
	.line.s-skin {
		stroke: var(--paper-c);
	}
	.edge path {
		fill: var(--ink);
		stroke: var(--ink);
		stroke-width: 10;
		stroke-linejoin: round;
	}
</style>
