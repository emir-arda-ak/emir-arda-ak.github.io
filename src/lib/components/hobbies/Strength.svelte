<script>
	import { fit } from '$lib/actions/fit.js';
	import HobTitle from './HobTitle.svelte';
	import { base } from '$app/paths';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/hobbies.js';
	import { gymGrip, gymHoldStart, gymHoldSet, gymHoldStop, gymRep, gymFail, plateSwap } from './sound.js';

	const c = $derived(pick(copy).strength);

	/** @type {'bench'|'lat'|'dead'} */
	let lift = $state('bench');
	let lt = $state(0); // 0..1 bar travel
	let done = $state(false);
	let shake = $state(false);
	/** @type {Record<string, number>} */
	let reps = $state({});
	/** @type {string|null} */
	let msg = $state(null); // 'FAIL' | 'OKn'
	let okN = 0;
	let hold = false;
	/** @type {ReturnType<typeof setInterval>|null} */
	let iv = null;
	/** @type {ReturnType<typeof setTimeout>|undefined} */
	let to;

	function tick() {
		if (done) return;
		if (hold) {
			const t = Math.min(1, lt + 0.022);
			if (t >= 1) {
				gymHoldStop();
				gymRep(lift);
				reps = { ...reps, [lift]: (reps[lift] || 0) + 1 };
				lt = 1;
				done = true;
				shake = true;
				msg = 'OK' + okN++;
				try {
					navigator.vibrate?.(80);
				} catch {}
				to = setTimeout(() => {
					done = false;
					shake = false;
					lt = 0;
					// still holding: straight into the next rep
					if (hold) {
						gymGrip(lift);
						gymHoldStart(lift);
					}
				}, 650);
				return;
			}
			lt = t;
			gymHoldSet(t);
		} else {
			lt = Math.max(0, lt - 0.07);
			if (lt === 0 && iv) {
				clearInterval(iv);
				iv = null;
			}
		}
	}
	function start() {
		if (hold) return;
		hold = true;
		if (!done) {
			gymGrip(lift);
			gymHoldStart(lift);
		}
		iv ??= setInterval(tick, 30);
	}
	function stop() {
		if (!hold) return;
		hold = false;
		gymHoldStop();
		if (lt > 0.08 && lt < 1 && !done) {
			msg = 'FAIL';
			gymFail(lift);
		}
	}
	/** @param {KeyboardEvent} e */
	function keydown(e) {
		if (e.key === ' ' || e.key === 'Enter') {
			e.preventDefault();
			start();
		}
	}
	/** @param {KeyboardEvent} e */
	function keyup(e) {
		if (e.key === ' ' || e.key === 'Enter') stop();
	}
	/** @param {'bench'|'lat'|'dead'} k */
	function choose(k) {
		if (k !== lift) plateSwap();
		lift = k;
		lt = 0;
		msg = null;
	}
	$effect(() => () => {
		gymHoldStop();
		if (iv) clearInterval(iv);
		clearTimeout(to);
	});

	const text = $derived(msg === 'FAIL' ? c.fail : msg ? c.ok[parseInt(msg.slice(2), 10) % 4] : c.idle);
	/** every line the message can show: stacked in one cell, so the box is always as tall as the
	    longest one and nothing below jumps when the text changes (the German idle line wraps) */
	const lines = $derived([c.idle, c.fail, ...c.ok]);

	// Photo sprite: five cut-out parts chained from the ankle (ported from the design).
	const PART = { shin: [7.98, 35.7, -84.3, 28.14], thigh: [13.72, 40.46, -86.1, 30.87], torso: [21.98, 107.38, -95.4, 59.07], ua: [13.86, 13.86, 8.0, 35.34], fa: [7.28, 8.96, 5.7, 35.17] };
	/** @type {Record<string, any[]>} */
	const PZ = {
		bench: [
			{ A: [190, 186], shin: -95, thigh: -159, torso: 180, ua: 90, uaV: [3, 13], fa: -90 },
			{ A: [190, 186], shin: -95, thigh: -159, torso: 180, ua: -90, uaV: [0, -35.3], fa: -90 }
		],
		dead: [
			{ A: [112, 186], shin: -70, thigh: -150, torso: -35, ua: 92, fa: 90 },
			{ A: [112, 186], shin: -88, thigh: -90, torso: -92, ua: 88, fa: 90 }
		]
	};
	const IMG = { shin: [20, 41.5], thigh: [29.25, 48.25], torso: [38.75, 107], ua: [52.75, 29], fa: [53, 20.25] };
	const ORDER = /** @type {const} */ (['shin', 'thigh', 'torso', 'ua', 'fa']);

	const ease = $derived(lt < 0.5 ? 2 * lt * lt : 1 - Math.pow(-2 * lt + 2, 2) / 2);
	const pose = $derived.by(() => {
		if (!PZ[lift]) return null;
		const [za, zb] = PZ[lift];
		const rad = Math.PI / 180;
		const zl = (/** @type {string} */ k) => za[k] + (zb[k] - za[k]) * ease;
		let jx = za.A[0] + (zb.A[0] - za.A[0]) * ease;
		let jy = za.A[1] + (zb.A[1] - za.A[1]) * ease;
		/** @type {Record<string, string>} */
		const tf = {};
		/** @type {Record<string, number[]>} */
		const jt = {};
		for (const n of ORDER) {
			const q = PART[n];
			let ang = zl(n),
				len = q[3],
				sx = 1;
			if (n === 'ua' && za.uaV) {
				const vx = za.uaV[0] + (zb.uaV[0] - za.uaV[0]) * ease;
				const vy = za.uaV[1] + (zb.uaV[1] - za.uaV[1]) * ease;
				len = Math.max(0.5, Math.hypot(vx, vy));
				ang = Math.atan2(vy, vx) / rad;
				sx = len / q[3];
			}
			jt[n] = [jx, jy];
			tf[n] = `translate(${jx.toFixed(2)} ${jy.toFixed(2)}) rotate(${ang.toFixed(2)}) scale(${sx.toFixed(3)} 1) rotate(${-q[2]}) translate(${-q[0]} ${-q[1]})`;
			jx += len * Math.cos(ang * rad);
			jy += len * Math.sin(ang * rad);
		}
		const wr = [jx, jy];
		const sh = jt.ua;
		const plate = lift === 'dead' ? [wr[0], Math.min(wr[1], 168)] : wr;
		return { tf, px: plate[0].toFixed(1), py: plate[1].toFixed(1) };
	});

	const LIFTS = /** @type {const} */ (['bench', 'lat', 'dead']);

	/**
	 * Lat pulldown: a flipbook of seven back-view photos (arms up → bar at the chin), all aligned on
	 * feet and body centre. Frame canvas 140×180 units sits at (LX, LY) in the sprite.
	 * FIST = left/right fist centre per frame in canvas units; the bar runs behind the head between them.
	 */
	const LX = 10;
	const LY = 10;
	const FIST = [
		[[33.4, 19.5], [105.9, 19.8]],
		[[30.7, 29.5], [107, 28.8]],
		[[28.6, 40.8], [111.4, 39.8]],
		[[31.4, 47.8], [112.9, 45.5]],
		[[29.7, 58.5], [114.9, 54.5]],
		[[31.3, 69.5], [114.4, 67.8]],
		[[32.9, 73.8], [113.5, 72.5]]
	];
	const LAT_TOP = 2; // pulley height
	const STACK_X = 182;
	const latFrame = $derived(Math.round(ease * (FIST.length - 1)));
	const lat = $derived.by(() => {
		const [[lx, ly], [rx, ry]] = FIST[latFrame];
		// bar = the line through both fists, 9 units longer on each side
		const len = Math.hypot(rx - lx, ry - ly);
		const ux = (rx - lx) / len;
		const uy = (ry - ly) / len;
		const l = [LX + lx - 9 * ux, LY + ly - 9 * uy];
		const r = [LX + rx + 9 * ux, LY + ry + 9 * uy];
		const cx = LX + 70;
		const cy = LY + (ly + ry) / 2;
		// the cable is one length: whatever the bar comes down, the stack goes up
		const lift = cy - (LY + (FIST[0][0][1] + FIST[0][1][1]) / 2);
		return { l, r, cx, cy, lift };
	});
</script>

<section id="strength" class="hob-mod akDarkSec g-strength strength" style="--rot:-1deg;--rot-m:0.8deg">
	<div class="hob-head"><HobTitle head={c.head} /><span class="keys-only">{c.side}</span></div>

	<div class="stage" class:shake>
		<div class="sprite">
			<svg viewBox="0 0 220 200" aria-hidden="true">
				<defs>
					<filter id="gymOutline" x="-20%" y="-20%" width="140%" height="140%">
						<feMorphology in="SourceAlpha" operator="dilate" radius="1.6" result="d" />
						<feFlood flood-color="#F5F4EF" />
						<feComposite in2="d" operator="in" result="o" />
						<feMerge><feMergeNode in="o" /><feMergeNode in="SourceGraphic" /></feMerge>
					</filter>
				</defs>
				<path d="M10 190 H210" stroke="#6b6a66" stroke-width="3" />
				{#if lift === 'bench'}
					<rect x="60" y="160" width="110" height="8" fill="#6b6a66" />
					<path d="M74 168 V190 M156 168 V190" stroke="#6b6a66" stroke-width="5" />
				{/if}
				{#if pose}
					<g filter="url(#gymOutline)">
						{#each ORDER as n (n)}
							<g transform={pose.tf[n]}>
								<image href="{base}/img/hobbies/gym-{n}.png" width={IMG[n][0]} height={IMG[n][1]} />
							</g>
						{/each}
					</g>
				{/if}
				<!-- lat pulldown: always mounted so the frames are preloaded; hidden unless picked -->
				<g class="lat" visibility={lift === 'lat' ? 'visible' : 'hidden'}>
					<!-- machine: stack guides, cable over two square pulleys, stool -->
					<path d="M{STACK_X - 4} 40 V190 M{STACK_X + 26} 40 V190" stroke="#6b6a66" stroke-width="2" />
					<path
						d="M{lat.cx} {lat.cy} V{LAT_TOP + 3} H{STACK_X + 11} V{142 - lat.lift}"
						fill="none"
						stroke="#9a9994"
						stroke-width="1.6"
					/>
					<rect x={lat.cx - 4} y={LAT_TOP - 1} width="8" height="8" fill="#6b6a66" />
					<rect x={STACK_X + 7} y={LAT_TOP - 1} width="8" height="8" fill="#6b6a66" />
					<rect x="56" y="153" width="48" height="6" fill="#6b6a66" />
					<path d="M70 159 V190 M90 159 V190" stroke="#6b6a66" stroke-width="4" />
					<!-- resting plates stay down, the pinned ones ride the cable -->
					{#each [0, 1] as k (k)}
						<rect x={STACK_X} y={190 - 8 * (k + 1)} width="22" height="7" fill="#6b6a66" />
					{/each}
					<g transform="translate(0 {(-lat.lift).toFixed(2)})">
						{#each [0, 1, 2, 3] as k (k)}
							<rect class="stackp" x={STACK_X} y={174 - 8 * (k + 1)} width="22" height="7" stroke="#0A0A0A" stroke-width="1" />
						{/each}
						<rect x={STACK_X + 8} y="153" width="6" height="3" fill="#0A0A0A" />
					</g>
					<!-- the bar sits behind him: the head hides the middle, the fists hold the ends -->
					<path
						d="M{lat.l[0].toFixed(2)} {lat.l[1].toFixed(2)} L{lat.r[0].toFixed(2)} {lat.r[1].toFixed(2)}"
						stroke="#F5F4EF"
						stroke-width="3.5"
						stroke-linecap="square"
					/>
					<path d="M{lat.l[0].toFixed(2)} {lat.l[1].toFixed(2)} l0 6 M{lat.r[0].toFixed(2)} {lat.r[1].toFixed(2)} l0 6" class="barend" stroke-width="4" />
					<g filter="url(#gymOutline)">
						{#each FIST as _, i (i)}
							<image
								href="{base}/img/hobbies/lat-{i}.webp"
								x={LX}
								y={LY}
								width="140"
								height="180"
								visibility={i === latFrame ? 'inherit' : 'hidden'}
							/>
						{/each}
					</g>
				</g>
				{#if pose}
				<circle class="plate akOnAcc" cx={pose.px} cy={pose.py} r="22" stroke="#F5F4EF" stroke-width="3" />
				<circle cx={pose.px} cy={pose.py} r="5" fill="#0A0A0A" />
				{/if}
			</svg>
		</div>
		<div class="info">
			<div>
				<div class="hob-mono acc">{c.now}</div>
				<div class="name akHd akHdS" use:fit>{c.names[lift]}</div>
			</div>
			<div>
				<div class="hob-mono dim">{c.reps}</div>
				<div class="reps">{reps[lift] || 0}</div>
			</div>
			<div class="hob-mono msg msg-in" aria-hidden="true">{#each lines as l, i (i)}<span class:on={l === text}>{l}</span>{/each}</div>
		</div>
	</div>
	<div class="hob-mono msg msg-out" aria-hidden="true">{#each lines as l, i (i)}<span class:on={l === text}>{l}</span>{/each}</div>
	<span class="sr-only" aria-live="polite">{text}</span>

	<button
		type="button"
		class="hold akOnAcc"
		style="--fill:{Math.round(lt * 100)}%"
		aria-label={c.holdAria}
		onpointerdown={(e) => {
			e.currentTarget.setPointerCapture?.(e.pointerId);
			start();
		}}
		onpointerup={stop}
		onpointercancel={stop}
		onlostpointercapture={stop}
		onkeydown={keydown}
		onkeyup={keyup}
		onblur={stop}
		oncontextmenu={(e) => e.preventDefault()}
	>
		{c.hold}
	</button>

	<div class="tabs">
		{#each LIFTS as k (k)}
			<button type="button" class:on={lift === k} class:akOnAcc={lift === k} aria-pressed={lift === k} onclick={() => choose(k)}>
				<span class="pr">{c.names[k]}</span>
			</button>
		{/each}
	</div>
</section>

<style>
	@keyframes lift-shake {
		0% { transform: translate(0, 0) }
		20% { transform: translate(-4px, 2px) }
		40% { transform: translate(4px, -2px) }
		60% { transform: translate(-3px, -1px) }
		80% { transform: translate(3px, 1px) }
		100% { transform: translate(0, 0) }
	}
	.strength {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	/* the stage takes the extra height of the row: the sprite grows with it instead of an empty foot */
	.stage {
		flex: 1;
		display: flex;
		gap: 18px;
		align-items: stretch;
	}
	.stage.shake {
		animation: lift-shake 320ms steps(6);
	}
	/* Width first, height from the aspect ratio. Safari does not derive a width from a stretched
	   height (width: auto + align-items: stretch), so the box fell back to its min-width there and
	   the lifter shrank to a thin, tall frame. A set width renders the same in every engine. */
	.sprite {
		position: relative;
		flex: none;
		align-self: flex-start;
		width: min(58%, 340px);
		min-width: 220px;
		aspect-ratio: 220 / 200;
		box-sizing: border-box;
		border: 2px dashed #6b6a66;
	}
	.sprite svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.plate,
	.stackp {
		fill: var(--accent);
	}
	.barend {
		stroke: var(--accent);
	}
	.info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 8px;
		overflow: hidden;
	}
	.acc {
		font-size: 12px;
		color: var(--accent);
	}
	.dim {
		font-size: 12px;
		color: #9a9994;
	}
	.name {
		margin-top: 4px;
		font-size: 30px;
		white-space: nowrap;
		line-height: 0.95;
		font-weight: 900;
		font-stretch: 125%;
	}
	.reps {
		font-size: 56px;
		line-height: 1;
		font-weight: 900;
		font-stretch: 125%;
	}
	.msg {
		display: grid;
		font-size: 13px;
		line-height: 1.4;
	}
	.msg > span {
		grid-area: 1 / 1;
		visibility: hidden;
	}
	.msg > span.on {
		visibility: visible;
	}
	.msg-out {
		display: none;
	}
	.hold {
		height: 64px;
		cursor: var(--cur-pointer, pointer);
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
		border: 3px solid var(--on-block);
		background-color: var(--accent);
		background-image: linear-gradient(90deg, rgba(10, 10, 10, 0.3) 0 var(--fill), transparent var(--fill));
		color: #0a0a0a;
		font-weight: 900;
		font-stretch: 125%;
		font-size: 26px;
		box-shadow: 6px 6px 0.6px var(--on-block);
	}
	.tabs {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		border: 3px solid var(--on-block);
	}
	.tabs button {
		min-width: 0;
		padding: 16px;
		text-align: left;
		cursor: var(--cur-pointer, pointer);
		border: none;
		border-right: 3px solid var(--on-block);
		background: transparent;
		color: var(--on-block);
		display: flex;
		flex-direction: column;
	}
	.tabs button:last-child {
		border-right: none;
	}
	.tabs .on {
		background: var(--accent);
		color: #0a0a0a;
	}
	/* one size for all three tabs; long names break at their soft hyphens, DEADLIFT (5.4em) is the widest unbreakable word */
	.pr {
		font-size: min(26px, calc((100cqi / 3 - 40px) / 5.7));
		line-height: 1;
		font-weight: 900;
		hyphens: manual;
		overflow-wrap: normal;
		word-break: normal;
	}
	.tabs button:focus-visible {
		outline-offset: -6px;
	}

	/* two-column grid (tablet / small laptop): the module sits next to the tall PC module, so the sprite
	   goes full width on top and the info row under it, instead of a tall empty foot */
	@media (min-width: 1000px) and (max-width: 1279.98px) {
		.stage {
			flex-direction: column;
		}
		.sprite {
			flex: none;
			width: 100%;
			min-width: 0;
			max-width: none;
		}
		.info {
			flex: none;
			display: grid;
			grid-template-columns: auto auto;
			justify-content: space-between;
			align-items: end;
		}
		.info .msg-in {
			grid-column: 1 / -1;
		}
	}
	@container (max-width: 440px) {
		.strength {
			gap: 14px;
		}
		.stage {
			gap: 12px;
		}
		.sprite {
			min-width: 150px;
		}
		.name {
			margin-top: 2px;
			font-size: 17px;
			font-stretch: 100%;
		}
		.reps {
			font-size: 34px;
		}
		.msg-in {
			display: none;
		}
		.msg-out {
			display: grid;
			font-size: 12px;
			margin-top: -4px;
		}
		.hold {
			height: 56px;
			font-size: 20px;
			box-shadow: 5px 5px 0.6px var(--on-block);
		}
		.tabs button {
			padding: 10px 6px;
		}
		.pr {
			font-size: min(18px, calc((100cqi / 3 - 18px) / 5.7));
		}
	}
	/* "Space works too" is for keyboards: touch screens drop it */
	@media (hover: none) {
		.keys-only {
			display: none;
		}
	}
</style>
