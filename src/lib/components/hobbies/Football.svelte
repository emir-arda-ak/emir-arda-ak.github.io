<script>
	import { fit } from '$lib/actions/fit.js';
	import HobTitle from './HobTitle.svelte';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/hobbies.js';
	import { ballSet, penalty } from './sound.js';
	import { tick } from 'svelte';
	import { base } from '$app/paths';

	const c = $derived(pick(copy).football);

	// The keeper is not random. He has a plan, and the plan repeats.
	const ORDER = ['R', 'L', 'M', 'L', 'R'];
	const POS = { L: '17%', M: '50%', R: '83%' };

	/**
	 * Photo keeper. All poses share one unit system (photo pixels after scaling every shot to the
	 * same head size); GOAL is the crossbar height in those units (2.44 m against a 1.80 m keeper).
	 * foot = x of the standing foot (pivot of the dive), grip = the point that meets the ball,
	 * gloves = [x, y, angle, mirrored] per hand, angle 0 = fingers up.
	 */
	const GOAL = 842;
	/** @typedef {{ src:string, w:number, h:number, foot:number, rot:number, grip:[number,number], gloves:[number,number,number,boolean][] }} Pose */
	/** @type {Record<'I'|'L'|'M'|'R', Pose>} */
	const POSES = {
		I: { src: 'idle', w: 214, h: 504, foot: 107, rot: 0, grip: [107, 504], gloves: [[50, 322, 182, false], [180, 322, 178, true]] },
		M: { src: 'mid', w: 228, h: 546, foot: 114, rot: 0, grip: [116, 182], gloves: [[80, 180, 22, false], [153, 181, -18, true]] },
		L: { src: 'left', w: 401, h: 741, foot: 200, rot: -22, grip: [30, 36], gloves: [[30, 36, -12, false], [341, 452, 170, true]] },
		R: { src: 'right', w: 401, h: 741, foot: 201, rot: 22, grip: [371, 36], gloves: [[371, 36, 12, true], [60, 452, 190, false]] }
	};
	/** where the grip lands relative to the pivot once the pose is rotated */
	function reach(/** @type {Pose} */ p) {
		const a = (p.rot * Math.PI) / 180;
		const dx = p.grip[0] - p.foot;
		const dy = p.grip[1] - p.h;
		return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) };
	}
	const LAYOUT = Object.fromEntries(
		Object.entries(POSES).map(([k, p]) => {
			const r = reach(p);
			return [
				k,
				{
					h: (p.h / GOAL) * 100,
					w: (p.w / GOAL) * 100,
					tx: (-(p.foot + r.x) / p.w) * 100,
					ox: (p.foot / p.w) * 100,
					ball: (-r.y / GOAL) * 100
				}
			];
		})
	);
	/** the ball goes where the keeper would reach for that side */
	const BALL_Y = { L: LAYOUT.L.ball, M: LAYOUT.M.ball, R: LAYOUT.R.ball };
	/** @type {Record<string, SVGSVGElement>} */
	const els = {};

	let shots = $state(0);
	let goals = $state(0);
	let saves = $state(0);
	/** @type {{dir: 'L'|'M'|'R', keeper: 'L'|'M'|'R', goal: boolean} | null} */
	let last = $state(null);

	/** @param {'L'|'M'|'R'} dir */
	function shoot(dir) {
		const keeper = /** @type {'L'|'M'|'R'} */ (ORDER[shots % ORDER.length]);
		const goal = keeper !== dir;
		shots += 1;
		if (goal) goals += 1;
		else saves += 1;
		last = { dir, keeper, goal };
		penalty(goal, dir);
		dive(keeper);
	}
	/** replay the dive even when he picks the same side twice; reduced motion: he just is there */
	async function dive(/** @type {'L'|'M'|'R'} */ k) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		await tick();
		const el = els[k];
		const rot = POSES[k].rot;
		el?.animate(
			rot
				? [{ rotate: '0deg', scale: '1 0.9' }, { rotate: `${rot * 1.15}deg`, scale: '1 1', offset: 0.7 }, { rotate: `${rot}deg` }]
				: [{ scale: '1.04 0.86' }, { scale: '0.98 1.03', offset: 0.6 }, { scale: '1 1' }],
			{ duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' }
		);
	}
	const hoverSet = (/** @type {PointerEvent} */ e) => e.pointerType === 'mouse' && ballSet();
	const pose = $derived(last ? last.keeper : 'I');
</script>

<section id="football" class="hob-mod g-football football" style="--rot:0.4deg;--rot-m:-0.8deg">
	<div class="hob-head"><HobTitle head={c.head} /></div>
	<div class="wrap">
		<div class="pitch">
			<div class="goal" role="img" aria-label={c.goalAria}>
				{#if last}<div class="ball akOnAcc" style="left:{POS[last.dir]};bottom:{BALL_Y[last.dir]}%"></div>{/if}
				<!-- all four poses stay mounted (images preloaded); only the current one is visible -->
				<div class="keeper" style="left:{last ? POS[last.keeper] : '50%'}">
					{#each Object.entries(POSES) as [k, p] (k)}
						{@const L = LAYOUT[k]}
						<svg
							bind:this={els[k]}
							class="kp"
							class:on={pose === k}
							viewBox="0 0 {p.w} {p.h}"
							style="height:{L.h}cqh;width:{L.w}cqh;translate:{L.tx}% 0;transform-origin:{L.ox}% 100%;rotate:{p.rot}deg"
						>
							{#snippet glove(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ a, /** @type {boolean} */ flip)}
								<g transform="translate({x} {y}) rotate({a}) scale({flip ? -1 : 1} 1)">
									<path class="gl-c" d="M-15 12 H15 V30 H-15 Z" />
									<path class="gl-s" d="M-15 18 H15 V23 H-15 Z" />
									<path class="gl-b" d="M18 8 L29 -7 L36 -2 L24 15 Z" />
									<path class="gl-b" d="M-18 13 H18 L21 -9 H-21 Z" />
									<path class="gl-b" d="M-21 -9 V-27 H-11 V-9 M-11 -9 V-34 H-1 V-9 M-1 -9 V-33 H9 V-9 M9 -9 V-26 H18 L21 -9" />
								</g>
							{/snippet}
							<defs>
								<!-- same white outline as the gym sprite, plus a thin black keyline so it reads on the light goal -->
								<filter id="kOut-{k}" x="-15%" y="-10%" width="130%" height="120%">
									<feMorphology in="SourceAlpha" operator="dilate" radius="11" result="w" />
									<feMorphology in="SourceAlpha" operator="dilate" radius="16" result="k" />
									<feFlood flood-color="#0A0A0A" />
									<feComposite in2="k" operator="in" result="kl" />
									<feFlood flood-color="#FFFFFF" />
									<feComposite in2="w" operator="in" result="wl" />
									<feMerge><feMergeNode in="kl" /><feMergeNode in="wl" /><feMergeNode in="SourceGraphic" /></feMerge>
								</filter>
							</defs>
							<g filter="url(#kOut-{k})">
								<image href="{base}/img/hobbies/keeper-{p.src}.webp" width={p.w} height={p.h} />
								{#each p.gloves as [gx, gy, ga, gf], i (i)}
									<g class="gl-sh" transform="translate(5 5)">{@render glove(gx, gy, ga, gf)}</g>
									{@render glove(gx, gy, ga, gf)}
								{/each}
							</g>
						</svg>
					{/each}
				</div>
			</div>
			<div class="line"></div>
			<!-- the ball waits on the penalty spot, on the visitor's side of the line: you are the shooter -->
			<div class="spot" aria-hidden="true">
				<!-- static label over the buttons: says who shoots; hatched, not a hard shadow, since it is not clickable -->
				<span class="shoot-tag hatch akHd">{c.shoot} ↓</span>
				<div class="spot-ball akOnAcc" class:gone={last}></div>
			</div>
			<div class="shots" role="group" aria-label={c.shotAria}>
				<button type="button" class="hob-btn shot" onclick={() => shoot('L')} data-sfx="own" onpointerenter={hoverSet}>{c.left}</button>
				<button type="button" class="hob-btn shot" onclick={() => shoot('M')} data-sfx="own" onpointerenter={hoverSet}>{c.mid}</button>
				<button type="button" class="hob-btn shot" onclick={() => shoot('R')} data-sfx="own" onpointerenter={hoverSet}>{c.right}</button>
			</div>
		</div>
		<div class="out">
			<!-- the three possible texts are stacked, so the box keeps the height of the longest -->
			<div class="result akHd" use:fit={{ min: 0.6 }} class:is-goal={last?.goal} class:is-saved={last && !last.goal} class:akOnAcc={last?.goal}>
				<span class:cur={!last} aria-hidden={!!last}>{c.pick}</span>
				<span class:cur={last?.goal} aria-hidden={!last?.goal}>{c.goal}</span>
				<span class:cur={last && !last.goal} aria-hidden={!(last && !last.goal)}>{c.saved}</span>
			</div>
			<span class="sr-only" aria-live="polite">{last ? (last.goal ? c.goal : c.saved) : ''}</span>
			<div class="right">
				<div class="score hob-mono akBlack"><span>{c.goals} {goals}</span><span aria-hidden="true">:</span><span>{saves} {c.saves}</span></div>
				<dl class="facts hob-mono">
					{#each c.facts as [k, v] (k)}<dt>{k}</dt><dd><strong>{v}</strong></dd>{/each}
				</dl>
			</div>
		</div>
	</div>
</section>

<style>
	.wrap {
		margin-top: 22px;
		display: flex;
		flex-direction: column;
		gap: 22px;
	}
	/* goal, line, spot and buttons share one 620px column; on a wide card (tablet portrait) it sits
	   in the middle instead of leaving the gap on the right */
	.pitch {
		width: 100%;
		max-width: 620px;
		margin-inline: auto;
	}
	.goal {
		position: relative;
		width: 100%;
		max-width: 620px;
		aspect-ratio: 620 / 240;
		box-sizing: border-box;
		border: 8px solid var(--ink);
		border-bottom: 0;
		overflow: hidden;
		/* the keeper is sized in cqh, so he scales with the goal, not the viewport */
		container-type: size;
		background-color: #f5f4ef;
		background-image: linear-gradient(rgba(10, 10, 10, 0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(10, 10, 10, 0.18) 1px, transparent 1px);
		background-size: 18px 18px;
	}
	/* zero-width anchor at the ball spot; poses hang off it, sized in % of the goal height */
	.keeper {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 0;
		transition: left 0.22s ease-out;
	}
	.kp {
		position: absolute;
		left: 0;
		bottom: 0;
		max-width: none;
		overflow: visible;
		visibility: hidden;
	}
	.kp.on {
		visibility: visible;
	}
	.gl-b,
	.gl-c {
		stroke: #0a0a0a;
		stroke-width: 4.5;
		stroke-linejoin: miter;
	}
	.gl-b {
		fill: var(--accent);
	}
	.gl-c {
		fill: #0a0a0a;
	}
	.gl-s {
		fill: #f5f4ef;
	}
	.gl-sh .gl-b,
	.gl-sh .gl-c,
	.gl-sh .gl-s {
		fill: #0a0a0a;
		stroke: #0a0a0a;
	}
	/* sized like the keeper: 22 cm ball against a 2.44 m crossbar */
	.ball {
		position: absolute;
		width: 9.5cqh;
		height: 9.5cqh;
		translate: -50% 50%;
		/* the ball always flies in front of the keeper */
		z-index: 1;
		box-sizing: border-box;
		border-radius: 50%;
		background: var(--accent);
		border: clamp(2px, 1.2cqh, 3px) solid #0a0a0a;
	}
	.line {
		height: 4px;
		background: var(--ink);
		/* the ground runs from frame to frame of the card (100cqw = the card's content box), whatever
		   the width of the centred pitch column */
		margin-inline: calc((100% - 100cqw) / 2 - var(--hob-pad));
	}
	/* penalty spot: the ball sits here until the first shot, then only the chalk dot stays */
	.spot {
		position: relative;
		max-width: 620px;
		height: 34px;
		margin-top: 14px;
	}
	.shoot-tag {
		--hatch-o: 4px;
		position: absolute;
		left: 0;
		top: 50%;
		translate: 0 -50%;
		rotate: -2deg;
		padding: 5px 10px;
		border: 3px solid var(--ink);
		background: var(--block);
		color: var(--on-block);
		font-size: 16px;
		line-height: 1;
		font-weight: 900;
		font-stretch: 125%;
		white-space: nowrap;
	}
	.spot::before {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		width: 8px;
		height: 8px;
		translate: -50% -50%;
		border-radius: 50%;
		background: var(--ink);
	}
	.spot-ball {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 26px;
		height: 26px;
		translate: -50% -50%;
		box-sizing: border-box;
		border-radius: 50%;
		background: var(--accent);
		border: 3px solid #0a0a0a;
		transition:
			opacity 0.15s ease-out,
			scale 0.15s ease-out;
	}
	.spot-ball.gone {
		opacity: 0;
		scale: 0.4;
	}
	.shots {
		margin-top: 12px;
		display: flex;
		gap: 10px;
		max-width: 620px;
	}
	.shot {
		flex: 1 1 0;
		min-width: 0;
		height: 48px;
		box-shadow: 3px 3px 0.6px var(--hard) !important;
		background: var(--paper) !important;
		font-weight: 900;
		font-size: 16px;
		white-space: nowrap;
	}
	.out {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 20px;
		align-items: start;
	}
	.result {
		display: grid;
		padding: 18px;
		background: var(--paper);
		color: var(--ink);
		border: 3px solid var(--ink);
		box-shadow: 5px 5px 0.6px var(--hard);
		transform: rotate(-2deg);
		font-size: 40px;
		line-height: 0.95;
		font-weight: 900;
		font-stretch: 125%;
	}
	.result.is-goal {
		background: var(--accent);
		color: #0a0a0a;
		border-color: var(--black);
	}
	.result.is-saved {
		background: var(--red);
		color: #ffffff;
		border-color: var(--black);
	}
	.right {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.score {
		display: flex;
		justify-content: space-between;
		gap: 8px;
		padding: 12px 14px;
		background: var(--block);
		color: var(--on-block);
		font-size: 14px;
		font-weight: 700;
	}
	.facts {
		margin: 0;
		display: grid;
		grid-template-columns: 150px 1fr;
		row-gap: 8px;
		font-size: 13px;
	}
	.facts dd {
		margin: 0;
	}

	@media (prefers-reduced-motion: reduce) {
		.keeper,
		.spot-ball {
			transition: none;
		}
	}
	.result > span {
		grid-area: 1 / 1;
		visibility: hidden;
	}
	.result > span.cur {
		visibility: visible;
	}
	@container (max-width: 440px) {
		.wrap {
			margin-top: 16px;
			gap: 16px;
		}
		.goal {
			aspect-ratio: 316 / 140;
			border-width: 5px;
			background-size: 12px 12px;
		}
		.line {
			margin: 0;
		}
		.shot {
			font-size: 13px;
		}
		/* keep clear of the ball on the centred spot */
		.shoot-tag {
			padding: 4px 8px;
			font-size: 13px;
		}
		.out {
			grid-template-columns: minmax(0, 1fr);
			gap: 14px;
		}
		.result {
			padding: 12px;
			font-size: 30px;
		}
		.score,
		.facts {
			font-size: 12px;
		}
		.facts {
			grid-template-columns: 140px 1fr;
		}
	}
</style>
