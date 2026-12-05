<script>
	import { pick } from '$lib/i18n/index.svelte.js';
	import HobTitle from './HobTitle.svelte';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import copy from '$lib/i18n/pages/hobbies.js';
	import { puzzle } from './data.js';
	import { fromFen, legal, play, isMate, moveName, sqName, isWhite, fileOf, rowOf } from './chess-rules.js';
	import { chessMove, chessLift, chessNope, chessMate } from './sound.js';

	/**
	 * Mate-in-2 puzzle. White plays, black answers by itself (random defence, promotions preferred:
	 * more drama), then any mating move counts. A wrong first move is shown, then taken back.
	 * Mouse: click-click or drag. Touch: tap-tap or drag (pieces you can move do not scroll the page).
	 * Keyboard: arrows move the cursor, Enter/Space pick up and put down, Escape lets go.
	 * Reduced motion: pieces jump instead of sliding, the mated king falls without animation.
	 */
	const c = $derived(pick(copy).chess);

	const sqIdx = (/** @type {string} */ n) => (8 - +n[1]) * 8 + 'abcdefgh'.indexOf(n[0]);
	const START = fromFen(puzzle.fen);
	const KEYS = puzzle.keys.map(([f, t]) => [sqIdx(f), sqIdx(t)]);

	let nextId = 0;
	/** @typedef {{ id:number, p:string, sq:number }} Piece */
	const lineup = (/** @type {string[]} */ b) => /** @type {Piece[]} */ (b.map((p, sq) => (p ? { id: nextId++, p, sq } : null)).filter(Boolean));

	let board = $state(START.slice());
	let pieces = $state(lineup(START));
	/** w1 = find the key · w2 = find the mate · busy = black / take-back · done */
	let phase = $state('w1');
	let sel = $state(-1);
	let cursor = $state(36);
	/** @type {number[]} */
	let last = $state([]);
	let tries = $state(1);
	let hintSq = $state(-1);
	let hintLvl = 0;
	let solved = $state(false);
	let mateSq = $state(-1);
	/** status line as a function, so it follows the language toggle */
	let say = $state(() => c.start);
	const text = $derived(say());

	/** @type {null | { board:string[], pieces:Piece[], last:number[] }} */
	let afterBlack = null;
	/** @type {ReturnType<typeof setTimeout>[]} */
	let timers = [];
	const later = (/** @type {number} */ ms, /** @type {() => void} */ fn) => timers.push(setTimeout(fn, reducedMotion() ? Math.min(ms, 350) : ms));

	const live = $derived(phase === 'w1' || phase === 'w2');
	const targets = $derived(sel >= 0 ? legal(board, true, sel).map((m) => m.to) : []);
	const movable = $derived(new Set(live ? legal(board, true).map((m) => m.from) : []));

	/** play a move on the board (either side), returns its name */
	function apply(/** @type {import('./chess-rules.js').Move} */ m) {
		const cap = board[m.to] !== '';
		const name = moveName(board, m);
		pieces = pieces.filter((p) => p.sq !== m.to).map((p) => (p.sq === m.from ? { ...p, sq: m.to, p: m.promo ?? p.p } : p));
		board = play(board, m);
		last = [m.from, m.to];
		chessMove(cap);
		return name;
	}

	function userMove(/** @type {number} */ from, /** @type {number} */ to) {
		const m = legal(board, true, from).find((x) => x.to === to);
		sel = -1;
		if (!m) return;
		hintSq = -1;
		if (phase === 'w1') {
			const back = { board, pieces, last };
			const isKey = KEYS.some(([f, t]) => f === from && t === to);
			apply(m);
			phase = 'busy';
			if (!isKey) {
				say = () => c.wrong;
				chessNope();
				later(1000, () => {
					({ board, pieces, last } = back);
					tries += 1;
					phase = 'w1';
				});
				return;
			}
			say = () => c.key;
			later(700, blackReply);
		} else if (phase === 'w2') {
			apply(m);
			if (isMate(board, false)) {
				phase = 'done';
				solved = true;
				const n = tries;
				say = () => c.solved(n);
				mateSq = board.indexOf('k');
				chessMate();
				return;
			}
			phase = 'busy';
			say = () => c.notMate;
			chessNope();
			later(1000, () => {
				if (!afterBlack) return;
				({ board, pieces, last } = afterBlack);
				tries += 1;
				phase = 'w2';
			});
		}
	}

	/** black defends: a promotion if there is one (half the time), otherwise any legal move */
	function pickDefence() {
		const all = legal(board, false);
		const promos = all.filter((m) => m.promo);
		return promos.length && Math.random() < 0.5 ? promos[0] : all[Math.floor(Math.random() * all.length)];
	}
	function blackReply() {
		const m = pickDefence();
		if (!m) return;
		const name = apply(m);
		afterBlack = { board, pieces, last };
		say = m.promo ? () => c.promo(name) : () => c.black(name);
		phase = 'w2';
	}

	function reset() {
		timers.forEach(clearTimeout);
		timers = [];
		board = START.slice();
		pieces = lineup(START);
		phase = 'w1';
		sel = -1;
		last = [];
		tries = 1;
		hintSq = -1;
		hintLvl = 0;
		solved = false;
		mateSq = -1;
		afterBlack = null;
		say = () => c.start;
	}

	/** plays the whole line: key, a defence, the mate */
	function showSolution() {
		reset();
		phase = 'busy';
		later(250, () => {
			const [f, t] = KEYS[0];
			const m = legal(board, true, f).find((x) => x.to === t);
			if (!m) return;
			const a = apply(m);
			later(700, () => {
				const d = pickDefence();
				const b = apply(d);
				later(700, () => {
					const mate = legal(board, true).find((x) => isMate(play(board, x), false));
					if (!mate) return;
					const cName = apply(mate);
					mateSq = board.indexOf('k');
					phase = 'done';
					say = () => c.shown(a, b, cName);
					chessMate();
				});
			});
		});
	}

	function hint() {
		if (!live) return;
		hintLvl += 1;
		if (phase === 'w1' && hintLvl === 1) {
			say = () => c.hint1;
			return;
		}
		const from = phase === 'w1' ? KEYS[0][0] : (legal(board, true).find((x) => isMate(play(board, x), false))?.from ?? -1);
		hintSq = from;
		say = () => c.hint2;
	}

	/* ── input ── */
	function tap(/** @type {number} */ sq) {
		if (suppress) return;
		cursor = sq;
		if (!live) return;
		if (sel >= 0 && targets.includes(sq)) return userMove(sel, sq);
		if (movable.has(sq)) {
			sel = sel === sq ? -1 : sq;
			if (sel >= 0) chessLift();
			return;
		}
		sel = -1;
	}

	/** @type {HTMLElement|undefined} */
	let boardEl = $state();
	/** @type {null | { from:number, id:number, sx:number, sy:number, dx:number, dy:number, moved:boolean }} */
	let drag = $state(null);
	// while a piece is held (mouse or finger down on it) the cursor is a fist, wherever it goes
	$effect(() => {
		document.documentElement.classList.toggle('cur-fist', !!drag);
		return () => document.documentElement.classList.remove('cur-fist');
	});
	let suppress = false;

	/** @param {PointerEvent} e @param {number} sq */
	function pdown(e, sq) {
		if (!live || e.button !== 0 || !movable.has(sq)) return;
		const pc = pieces.find((p) => p.sq === sq);
		if (!pc) return;
		drag = { from: sq, id: pc.id, sx: e.clientX, sy: e.clientY, dx: 0, dy: 0, moved: false };
		addEventListener('pointermove', pmove);
		addEventListener('pointerup', pup);
		addEventListener('pointercancel', pcancel);
	}
	/** @param {PointerEvent} e */
	function pmove(e) {
		if (!drag) return;
		const dx = e.clientX - drag.sx,
			dy = e.clientY - drag.sy;
		if (!drag.moved && Math.hypot(dx, dy) < 5) return;
		if (!drag.moved) {
			sel = drag.from;
			chessLift();
		}
		drag = { ...drag, dx, dy, moved: true };
	}
	/** @param {PointerEvent} e */
	function pup(e) {
		const d = drag;
		stopDrag();
		if (!d?.moved || !boardEl) return;
		// a drag ends in a click on some square: that click must not count
		suppress = true;
		setTimeout(() => (suppress = false), 0);
		const r = boardEl.getBoundingClientRect();
		const f = Math.floor(((e.clientX - r.left) / r.width) * 8);
		const row = Math.floor(((e.clientY - r.top) / r.height) * 8);
		const to = f >= 0 && f < 8 && row >= 0 && row < 8 ? row * 8 + f : -1;
		if (to >= 0 && targets.includes(to)) {
			// no slide: the piece is already where it was dropped
			dropped = d.id;
			userMove(d.from, to);
			requestAnimationFrame(() => requestAnimationFrame(() => (dropped = -1)));
		} else {
			sel = -1;
		}
	}
	function pcancel() {
		stopDrag();
		sel = -1;
	}
	function stopDrag() {
		drag = null;
		removeEventListener('pointermove', pmove);
		removeEventListener('pointerup', pup);
		removeEventListener('pointercancel', pcancel);
	}
	let dropped = $state(-1);

	/** @type {HTMLButtonElement[]} */
	const sqEls = [];
	/** @param {KeyboardEvent} e */
	function keys(e) {
		const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 };
		const k = /** @type {keyof typeof moves} */ (e.key);
		if (k in moves) {
			e.preventDefault();
			const f = fileOf(cursor) + (k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : 0);
			const r = rowOf(cursor) + (k === 'ArrowUp' ? -1 : k === 'ArrowDown' ? 1 : 0);
			if (f < 0 || f > 7 || r < 0 || r > 7) return;
			cursor = r * 8 + f;
			sqEls[cursor]?.focus();
		} else if (e.key === 'Escape') {
			sel = -1;
		}
	}

	$effect(() => () => {
		timers.forEach(clearTimeout);
		stopDrag();
	});

	/** accessible name of a square */
	function label(/** @type {number} */ sq) {
		const p = board[sq];
		const what = p ? `${isWhite(p) ? c.white : c.black_} ${c.pieces[/** @type {'K'} */ (p.toUpperCase())]}` : c.empty;
		return `${sqName(sq)}, ${what}`;
	}

	const pos = (/** @type {Piece} */ pc) => {
		const x = fileOf(pc.sq) * 100,
			y = rowOf(pc.sq) * 100;
		if (drag?.moved && drag.id === pc.id) return `translate(calc(${x}% + ${drag.dx}px), calc(${y}% + ${drag.dy}px))`;
		return `translate(${x}%, ${y}%)`;
	};
</script>

{#snippet glyph(/** @type {string} */ t)}
	<svg viewBox="17 3 66 92" aria-hidden="true">
		{#if t === 'P'}
			<path d="M38 82 L43 50 Q50 44 57 50 L62 82 Z" /><circle cx="50" cy="31" r="13" />
		{:else if t === 'R'}
			<path d="M30 18 H39 V27 H45.5 V18 H54.5 V27 H61 V18 H70 V40 L64 45 L66 82 H34 L36 45 L30 40 Z" />
		{:else if t === 'B'}
			<path d="M37 82 L42 56 H58 L63 82 Z" /><path d="M50 18 C64 28 66 45 56 56 H44 C34 45 36 28 50 18 Z" /><path class="cut" d="M49 32 L59 42" /><circle cx="50" cy="13" r="5" />
		{:else if t === 'N'}
			<path d="M33 82 C33 68 41 61 47 53 C40 55 33 60 28 64 L21 55 C24 43 32 29 45 21 L49 11 L56 20 C69 26 75 43 72 60 L70 82 Z" /><circle class="eye" cx="43" cy="33" r="3.5" />
		{:else if t === 'Q'}
			<path d="M24 26 L34 52 L37 19 L46 47 L50 14 L54 47 L63 19 L66 52 L76 26 L68 61 H32 Z" /><path d="M35 82 L39 61 H61 L65 82 Z" />
		{:else}
			<path d="M46 5 H54 V13 H62 V21 H54 V29 H46 V21 H38 V13 H46 Z" /><path d="M30 33 H70 L64 60 H36 Z" /><path d="M36 82 L40 60 H60 L64 82 Z" />
		{/if}
		<path d="M24 93 V82 H76 V93 Z" />
	</svg>
{/snippet}

<section id="chess" class="hob-mod paper g-chess chess" style="--rot:1deg">
	<div class="hob-head"><HobTitle head={c.head} /></div>
	<div class="panel">
		<div class="mate akOnAcc" class:won={solved}>
			<strong class="akHd">{(solved ? c.mateDone : c.mate)[0]}</strong>
			<span class="hob-mono">{(solved ? c.mateDone : c.mate)[1]}</span>
		</div>
		<div class="play">
			<!-- svelte-ignore a11y_interactive_supports_focus -->
			<div class="board" class:busy={!live} bind:this={boardEl} role="grid" aria-label={c.board} tabindex="-1" onkeydown={keys}>
				{#each Array(8) as _, r (r)}
					<div role="row" class="rank">
						{#each Array(8) as _, f (f)}
							{@const sq = r * 8 + f}
							<button
								type="button"
								role="gridcell"
								class="sq"
								class:b={(r + f) % 2 === 1}
								class:sel={sel === sq}
								class:tgt={targets.includes(sq)}
								class:cap={targets.includes(sq) && board[sq] !== ''}
								class:last={last.includes(sq)}
								class:hint={hintSq === sq}
								class:grab={movable.has(sq)}
								tabindex={cursor === sq ? 0 : -1}
								aria-label={label(sq)}
								aria-selected={sel === sq}
								data-sfx="off"
								bind:this={sqEls[sq]}
								onfocus={() => (cursor = sq)}
								onpointerdown={(e) => pdown(e, sq)}
								onclick={() => tap(sq)}
							>
								{#if f === 0}<span class="co rk">{8 - r}</span>{/if}
								{#if r === 7}<span class="co fl">{'abcdefgh'[f]}</span>{/if}
							</button>
						{/each}
					</div>
				{/each}
				<div class="pieces" aria-hidden="true">
					{#each pieces as pc (pc.id)}
						<span
							class="pc {isWhite(pc.p) ? 'w' : 'k'}"
							class:lift={drag?.moved && drag.id === pc.id}
							class:still={dropped === pc.id}
							class:down={mateSq === pc.sq && pc.p === 'k'}
							style:transform={pos(pc)}
						>
							<span class="in"><span class="sh">{@render glyph(pc.p.toUpperCase())}</span>{@render glyph(pc.p.toUpperCase())}</span>
						</span>
					{/each}
				</div>
			</div>
			<div class="interaction">
				<p class="status hob-mono" aria-live="polite">{text}</p>
				<div class="ctrl">
					<button type="button" class="hob-btn hob-mono" onclick={hint} disabled={!live}>{c.btnHint}</button>
					<button type="button" class="hob-btn hob-mono" onclick={showSolution}>{c.btnSolve}</button>
					<button type="button" class="hob-btn hob-mono" class:hob-acc={phase === 'done'} onclick={reset}>{c.btnReset}</button>
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	.chess {
		align-self: start;
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.panel {
		width: 100%;
		max-width: 480px;
		align-self: center;
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.play {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	/* ── board ── */
	.board {
		position: relative;
		width: 100%;
		aspect-ratio: 1;
		box-sizing: border-box;
		border: 4px solid var(--ink);
		display: grid;
		grid-template-rows: repeat(8, minmax(0, 1fr));
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
	}
	.rank {
		display: grid;
		grid-template-columns: repeat(8, minmax(0, 1fr));
	}
	.sq {
		--sq: #f5f4ef;
		--co: #0a0a0a;
		position: relative;
		min-width: 0;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: var(--sq);
		cursor: var(--cur-default, default);
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
	}
	/* dark squares are hatched, like a print: black and white pieces read on both */
	.sq.b {
		background-color: #f5f4ef;
		background-image: repeating-linear-gradient(-45deg, rgba(10, 10, 10, 0.55) 0 0.5px, transparent 1.5px 3.5px, rgba(10, 10, 10, 0.55) 4px);
	}
	.sq.b.sel {
		background-image: none;
	}
	.sq.grab {
		cursor: var(--cur-hand, grab);
		/* pieces you can move can be dragged with a finger without scrolling the page */
		touch-action: none;
	}
	.sq.tgt {
		cursor: var(--cur-pointer, pointer);
	}
	.sq.sel {
		--sq: var(--accent);
		--co: #0a0a0a;
	}
	.sq.last::after {
		content: '';
		position: absolute;
		inset: 0;
		box-shadow: inset 0 0 0 3px var(--accent);
		pointer-events: none;
	}
	/* target: a small square dot, not a circle (the circle belongs to the logo) */
	.sq.tgt::before {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		width: 24%;
		height: 24%;
		translate: -50% -50%;
		rotate: 45deg;
		background: var(--accent);
		border: 2px solid #0a0a0a;
		z-index: 2;
		pointer-events: none;
	}
	.sq.tgt.cap::before {
		width: 100%;
		height: 100%;
		rotate: 0deg;
		background: none;
		border: 0;
		box-shadow: inset 0 0 0 4px var(--accent), inset 0 0 0 6px #0a0a0a;
	}
	.sq.hint::after {
		content: '';
		position: absolute;
		inset: 0;
		box-shadow: inset 0 0 0 4px var(--accent);
		animation: hintPulse 0.9s ease-in-out infinite alternate;
		pointer-events: none;
		z-index: 2;
	}
	@keyframes hintPulse {
		to { box-shadow: inset 0 0 0 8px var(--accent); }
	}
	.sq:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: -3px;
		box-shadow: inset 0 0 0 6px #0a0a0a;
		z-index: 3;
	}
	.co {
		position: absolute;
		padding: 1px 2px;
		background: #f5f4ef;
		font-family: var(--mono);
		font-size: 9px;
		line-height: 1;
		color: #0a0a0a;
		pointer-events: none;
		text-transform: none;
	}
	.rk {
		left: 0;
		top: 0;
	}
	.fl {
		right: 0;
		bottom: 0;
	}

	/* ── pieces ── */
	.pieces {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.pc {
		position: absolute;
		left: 0;
		top: 0;
		width: 12.5%;
		height: 12.5%;
		z-index: 4;
		transition: transform 0.22s cubic-bezier(0.3, 0.7, 0.3, 1);
	}
	.pc.lift,
	.pc.still {
		transition: none;
		z-index: 6;
	}
	/* Safari: the dragged piece paints past its box (round strokes, the lift scale, the shadow), and
	   inside the tilted card it only repainted the box as it moved, leaving a trail. Its own layer
	   moves as one picture instead. */
	.pc.lift {
		will-change: transform;
	}
	.pc .in {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		transform-origin: 50% 50%;
		transition: transform 0.15s;
	}
	.pc.lift .in {
		transform: scale(1.18);
	}
	/* the hard shadow of a lifted piece: a dark copy of the glyph, offset (no filter: Safari smeared
	   a moving drop-shadow) */
	.pc .sh {
		position: absolute;
		inset: 0;
		translate: 3px 4px;
		opacity: 0;
		transition: opacity 0.15s;
	}
	.pc.lift .sh {
		opacity: 0.55;
	}
	/* mate: the king tips over */
	.pc.down .in {
		animation: tip 0.6s cubic-bezier(0.5, 0, 0.6, 1.4) 0.15s both;
	}
	@keyframes tip {
		to { transform: translateY(10%) rotate(-90deg) scale(0.9); }
	}
	.pc svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
		stroke-width: 6;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.pc.w svg {
		fill: #f5f4ef;
		stroke: #0a0a0a;
	}
	.pc.k svg {
		fill: #0a0a0a;
		stroke: #0a0a0a;
	}
	.pc.k :global(.cut) {
		stroke: #f5f4ef;
		stroke-width: 4;
	}
	.pc :global(.cut) {
		fill: none;
	}
	.pc.w :global(.eye) {
		fill: #0a0a0a;
		stroke: none;
	}
	.pc.k :global(.eye) {
		fill: #f5f4ef;
		stroke: none;
	}
	/* the shadow copy is all ink, whatever the piece's colours */
	.pc.w .sh svg,
	.pc.k .sh svg,
	.pc.w .sh :global(.eye),
	.pc.k .sh :global(.eye),
	.pc.k .sh :global(.cut) {
		fill: #0a0a0a;
		stroke: #0a0a0a;
	}

	.interaction {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.status {
		margin: 0;
		min-height: 3em;
		font-size: 12px;
		line-height: 1.5;
	}
	.ctrl {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
	}
	.ctrl .hob-btn {
		min-height: 44px;
		min-width: 0;
		padding: 8px;
		font-size: 12px;
		font-weight: 700;
		text-transform: uppercase;
		box-shadow: 3px 3px 0.6px var(--hard);
	}
	.ctrl .hob-btn:disabled {
		opacity: 0.45;
		cursor: var(--cur-default, default);
		box-shadow: none;
	}

	.mate {
		display: flex;
		justify-content: space-between;
		align-items: center;
		flex-wrap: wrap;
		gap: 8px 16px;
		padding: 16px;
		background: var(--accent);
		color: #0a0a0a;
		border: 3px solid var(--black);
	}
	.mate strong {
		font-size: 24px;
		line-height: 1;
		font-weight: 900;
		font-stretch: 125%;
	}
	.mate span {
		font-size: 11px;
		line-height: 1.5;
		font-weight: 700;
	}
	.mate.won {
		box-shadow: 4px 4px 0.6px var(--hard);
	}
	@container (max-width: 340px) {
		.mate {
			padding: 16px 12px;
		}
		.mate strong {
			font-size: 20px;
		}
		.mate span {
			font-size: 10px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.pc,
		.pc .in,
		.pc .sh {
			transition: none;
		}
		.sq.hint::after {
			animation: none;
			box-shadow: inset 0 0 0 6px var(--accent);
		}
	}
</style>
