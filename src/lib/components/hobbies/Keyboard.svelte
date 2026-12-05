<script>
	import { fit } from '$lib/actions/fit.js';
	import HobTitle from './HobTitle.svelte';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/hobbies.js';
	import { hoverTick, kbCase, kbSwitches, kbBrush, kbLubeDone, kbCaps, keyClick, kaChing } from './sound.js';

	const c = $derived(pick(copy).kb);

	const STEPS = /** @type {const} */ (['case', 'sw', 'lube', 'caps', 'type']);
	// Swiss layout (QWERTZ): physical keys map by letter, so Z and Y sit where a CH keyboard has them
	const ROWS = ['QWERTZUIOP', 'ASDFGHJKL', 'YXCVBNM'].map((r) => r.split(''));
	const SND = { linear: 'thock', tactile: 'tock', clicky: 'CLICK!' };

	/** @type {'case'|'sw'|'lube'|'caps'|'type'} */
	let step = $state('case');
	/** @type {'black'|'white'|'lime'|null} */
	let kcase = $state(null);
	/** @type {'linear'|'tactile'|'clicky'|null} */
	let sw = $state(null);
	let lube = $state(0);
	let lubing = $state(false);
	/** @type {'paper'|'black'|'lime'} */
	let capSet = $state('paper');
	let typed = $state('');
	let hits = $state(0);
	/** @type {string|null} */
	let press = $state(null);
	let build = $state(1);
	let mute = $state(false);
	/** @type {HTMLDivElement | undefined} */
	let kbdEl = $state();
	/** keyboard focus on the board, so the real keyboard types right away (the button that had focus is gone) */
	const focusBoard = () => kbdEl?.focus({ preventScroll: true });

	const idx = $derived(STEPS.indexOf(step));
	const capsOn = $derived(step === 'type');
	const lubedN = $derived(Math.floor(lube * 27));
	const screen = $derived(capsOn ? typed + '▌' : step === 'lube' ? c.screen.lube + lubedN + '/27' : c.screen[step]);
	const sound = $derived(capsOn && press && sw ? SND[sw] : capsOn && !typed ? c.typeHint : '');
	const heading = $derived(step === 'type' ? c.heads.type + build : c.heads[step]);
	const lubeMsg = $derived(lubedN === 0 ? c.lube0 : lubedN < 27 ? c.lubeN.replace('{n}', String(lubedN)) : c.lubeAll);

	// ── sound: shared hobbies kit; the ♪ toggle mutes everything in this module ──
	/** @param {() => void} f */
	const sfx = (f) => !mute && f();
	/** @param {boolean} space */
	const click = (space) => sw && sfx(() => keyClick(/** @type {'linear'} */ (sw), space));
	const hover = (/** @type {PointerEvent} */ e) => e.pointerType === 'mouse' && sfx(hoverTick);

	/** @type {ReturnType<typeof setTimeout>|undefined} */
	let pt;
	/** @param {string} ch */
	function type(ch) {
		if (step !== 'type') return;
		typed = ch === '⌫' ? typed.slice(0, -1) : (typed + ch).slice(-28);
		click(ch === ' ');
		press = ch;
		hits += 1;
		clearTimeout(pt);
		pt = setTimeout(() => (press = null), 140);
	}
	/** @param {KeyboardEvent} e */
	function keydown(e) {
		if (!capsOn || e.metaKey || e.ctrlKey || e.altKey) return;
		const onButton = e.target instanceof HTMLButtonElement;
		const onCap = onButton && /** @type {HTMLElement} */ (e.target).classList.contains('cap');
		// the mute button handles its own activation; on a focused cap only Enter presses that cap, Space is still the space bar
		if (onButton && (e.key === 'Enter' || (e.key === ' ' && !onCap))) return;
		if (e.key === 'Backspace') {
			e.preventDefault();
			type('⌫');
		} else if (e.key === ' ') {
			e.preventDefault();
			type(' ');
		} else if (/^[a-zA-Z]$/.test(e.key)) type(e.key.toUpperCase());
	}

	// ── lube: hold to brush all 27 switches ──
	let lubeHold = false;
	/** @type {ReturnType<typeof setInterval>|null} */
	let liv = null;
	function lubeStart() {
		if (lubeHold) return;
		lubeHold = true;
		lubing = true;
		liv ??= setInterval(() => {
			if (!lubeHold) return lubeClear();
			const v = Math.min(1, lube + 0.011);
			if (Math.floor(v * 27) > Math.floor(lube * 27)) sfx(v >= 1 ? kbLubeDone : kbBrush);
			if (v >= 1) {
				lube = 1;
				step = 'caps';
				lubeHold = false;
				lubing = false;
				return lubeClear();
			}
			lube = v;
		}, 30);
	}
	function lubeClear() {
		if (liv) clearInterval(liv);
		liv = null;
	}
	function lubeStop() {
		lubeHold = false;
		lubing = false;
	}
	/** @param {KeyboardEvent} e */
	const lubeKey = (e) => {
		if (e.key === ' ' || e.key === 'Enter') {
			e.preventDefault();
			if (e.type === 'keydown') lubeStart();
			else lubeStop();
		}
	};
	$effect(() => () => {
		lubeClear();
		clearTimeout(pt);
	});

	function buyAgain() {
		sfx(kaChing);
		build += 1;
		step = 'sw';
		sw = null;
		lube = 0;
		typed = '';
		hits = 0;
		press = null;
	}

	const caseCls = $derived(kcase ? 'case-' + kcase : 'case-none');
	/** @param {string} ch */
	const accentKey = (ch) => 'EMIR'.includes(ch);
	/** @param {number} i */
	const brushAt = (i) => step === 'lube' && i === Math.min(lubedN, 26);
	const offset = (/** @type {number} */ r) => (r === 0 ? 0 : r === 1 ? 10 : 19);
</script>

<section id="keyboards" class="hob-mod paper g-kb kb" style="--rot:-0.8deg;--rot-m:0.8deg">
	<div class="hob-head"><HobTitle head={c.head} /></div>
	<div class="heading akHd">{heading}</div>
	<div class="hob-mono quote">{c.quote.replace('{n}', String(build))}</div>

	<!-- progress, not controls: one thin segmented bar, the names as plain labels under it -->
	<ol class="steps">
		{#each c.steps as s, i (i)}
			<li class="hob-mono akKbStep" class:now={i === idx} class:past={i < idx} class:todo={i > idx} aria-current={i === idx ? 'step' : undefined}>
				<span class="seg" aria-hidden="true"></span>
				<span class="nm">{#if i < idx}<span class="tick" aria-hidden="true">✓&nbsp;</span>{/if}{s}{#if i < idx}<span class="sr-only"> ({c.stepDone})</span>{/if}</span>
			</li>
		{/each}
	</ol>

	<!-- focusable on purpose: typing goes to the keyboard model (keydown) -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div class="kbd {caseCls} cap-{capSet}" class:sw-on={!!sw} tabindex="0" bind:this={kbdEl} role="group" aria-label={c.aria} onkeydown={keydown}>
		<div class="screen hob-mono">
			<span class="scr" use:fit={{ min: 0.75 }}>{screen}</span>
			<span class="scr-r">
				<span class="snd">{sound}</span>
				<button type="button" class="mute" aria-pressed={mute} aria-label={mute ? c.muteOff : c.muteOn} onclick={() => (mute = !mute)}>
					{mute ? '♪ OFF' : '♪ ON'}
				</button>
			</span>
		</div>
		<div class="plate sw-{sw ?? 'none'}" class:lubing data-sfx="off">
			{#each ROWS as row, r (r)}
				<div class="krow" style="--off:{offset(r)}">
					{#each row as ch, j (ch)}
						{@const i = ROWS.slice(0, r).reduce((n, x) => n + x.length, 0) + j}
						{#if capsOn}
							<button
								type="button"
								class="cap"
								class:acc={accentKey(ch)}
								class:down={press === ch}
								onclick={(e) => (type(ch), e.detail > 0 && focusBoard())}>{ch}</button
							>
						{:else}
							<span class="bare" class:lubed={i < lubedN} aria-hidden="true">
								{#if brushAt(i)}
									<span class="brush"><span class="bristle akOnAcc"></span><span class="ferrule"></span></span>
									<span class="drip"></span>
								{/if}
								<span class="stem"></span>
							</span>
						{/if}
					{/each}
				</div>
			{/each}
			<div class="krow space-row">
				{#if capsOn}
					<button type="button" class="cap space" class:down={press === ' '} aria-label={c.space} onclick={(e) => (type(' '), e.detail > 0 && focusBoard())}></button>
				{:else}
					<span class="bare space" class:lubed={lubedN >= 27} aria-hidden="true"><span class="stem"></span><span class="stem"></span></span>
				{/if}
			</div>
		</div>
	</div>

	<div class="ctrl">
		<div class="hob-mono lbl">{c.labels[step]}</div>
		{#if step === 'case'}
			<div class="opts">
				{#each /** @type {const} */ (['black', 'white', 'lime']) as k (k)}
					<button type="button" class="opt" data-sfx="own" onpointerenter={hover} onclick={() => ((kcase = k), (step = 'sw'), sfx(() => kbCase(k)))}>
						<span class="on1"><span class="sw sw-case-{k}"></span><span class="nm">{c.cases[k][0]}</span></span>
						<span class="hob-mono sub">{c.cases[k][1]}</span>
					</button>
				{/each}
			</div>
		{:else if step === 'sw'}
			<div class="opts">
				{#each /** @type {const} */ (['linear', 'tactile', 'clicky']) as k (k)}
					<button type="button" class="opt" data-sfx="own" onpointerenter={hover} onclick={() => ((sw = k), (step = 'lube'), sfx(() => kbSwitches(k)))}>
						<span class="on1"><span class="sw sw-sw-{k}"></span><span class="nm">{c.switches[k][0]}</span></span>
						<span class="hob-mono sub">{c.switches[k][1]}</span>
					</button>
				{/each}
			</div>
		{:else if step === 'lube'}
			<button
				type="button"
				class="holdlube akOnAcc"
				style="--fill:{Math.round(lube * 100)}%"
				onpointerdown={(e) => {
					e.currentTarget.setPointerCapture?.(e.pointerId);
					lubeStart();
				}}
				onpointerup={lubeStop}
				onpointercancel={lubeStop}
				onlostpointercapture={lubeStop}
				onkeydown={lubeKey}
				onkeyup={lubeKey}
				onblur={lubeStop}
				oncontextmenu={(e) => e.preventDefault()}>{c.lubeBtn}</button
			>
			<div class="hob-mono lubemsg" aria-live="polite">{lubeMsg}</div>
		{:else if step === 'caps'}
			<div class="opts">
				{#each /** @type {const} */ (['paper', 'black', 'lime']) as k (k)}
					<button type="button" class="opt" data-sfx="own" onpointerenter={hover} onclick={() => ((capSet = k), (step = 'type'), sfx(kbCaps), focusBoard())}>
						<span class="on1"><span class="sw sw-cap-{k}"></span><span class="nm">{c.capsets[k][0]}</span></span>
						<span class="hob-mono sub">{c.capsets[k][1]}</span>
					</button>
				{/each}
			</div>
		{:else if hits >= 10}
			<div class="line" aria-live="polite">{c.lines[(build - 1) % c.lines.length]}</div>
			<button type="button" class="buy akOnAcc" onclick={buyAgain}>{c.buy}</button>
		{/if}
	</div>
</section>

<style>
	@keyframes pc-snap {
		0% { transform: translateY(-14px) scale(1.06); opacity: 0 }
		100% { transform: none; opacity: 1 }
	}
	@keyframes lube-brush {
		0%, 100% { transform: rotate(38deg) translate(0, 0) }
		25% { transform: rotate(30deg) translate(3px, 2px) }
		50% { transform: rotate(42deg) translate(-3px, -1px) }
		75% { transform: rotate(34deg) translate(2px, 1px) }
	}
	@keyframes lube-drip {
		0% { opacity: 0; transform: rotate(-45deg) translateY(-4px) }
		40% { opacity: 1 }
		100% { opacity: 0; transform: rotate(-45deg) translateY(8px) }
	}
	.kb {
		display: flex;
		flex-direction: column;
	}
	.heading {
		margin-top: 18px;
		font-size: clamp(48px, 13cqw, 64px);
		line-height: 0.85;
		font-weight: 900;
		font-stretch: 62%;
		text-transform: uppercase;
	}
	.quote {
		margin-top: 8px;
		font-size: 13px;
		line-height: 1.4;
	}
	/* The steps are a progress gauge, not buttons (user testing: the old framed boxes read as a
	   button group). No frames, no fills behind text: an 8px segmented bar (done = ink, now = lime,
	   to do = a hatched empty track) and the names as plain mono labels under it. */
	.steps {
		margin: 14px 0 0;
		padding: 0;
		list-style: none;
		display: flex;
		gap: 3px;
	}
	.steps li {
		flex: 1;
		min-width: 0;
		display: grid;
		gap: 6px;
		color: var(--ink);
	}
	.seg {
		height: 8px;
		background: repeating-linear-gradient(-45deg, var(--muted-2) 0 0.5px, transparent 1.5px 4.5px, var(--muted-2) 5px);
	}
	.past .seg {
		background: var(--ink);
	}
	/* lime alone vanishes on paper: a black keyline keeps the current segment visible */
	.now .seg {
		background: var(--accent);
		box-shadow: inset 0 0 0 2px var(--black);
	}
	.nm {
		overflow: hidden;
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.06em;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	.todo .nm {
		color: var(--muted);
		font-weight: 500;
	}
	/* narrow module: the bar alone shows the progress, the label under the board names the step;
	   the step names stay for screen readers. The options stack as full-width rows, so long
	   (German) names stay whole instead of breaking inside a word. */
	@container (max-width: 420px) {
		.steps .nm {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		.ctrl .opts {
			flex-direction: column;
		}
		.opts .opt {
			flex: none;
			padding: 8px 12px;
		}
		.opt .nm {
			overflow: visible;
			white-space: normal;
			text-overflow: clip;
			overflow-wrap: normal;
		}
	}

	/* ── the board ── */
	.kbd {
		--g: 4px;
		margin-top: 14px;
		box-sizing: border-box;
		padding: 14px;
		border: 3px solid var(--black);
		border-radius: 10px;
		container-type: inline-size;
	}
	.kbd:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 3px;
	}
	.case-none {
		background: repeating-linear-gradient(45deg, #ffffff 0 8px, #e7e5dc 8px 16px);
		box-shadow: 6px 6px 0.6px transparent;
		--plate: rgba(10, 10, 10, 0.12);
	}
	.case-black {
		background: #0a0a0a;
		box-shadow: 6px 6px 0.6px var(--accent);
		--plate: #2b2b29;
	}
	.case-white {
		background: #f5f4ef;
		box-shadow: 6px 6px 0.6px var(--hard);
		--plate: #d9d6cc;
	}
	.case-lime {
		background: var(--accent);
		box-shadow: 6px 6px 0.6px var(--hard);
		--plate: rgba(10, 10, 10, 0.22);
	}
	.screen {
		height: 34px;
		box-sizing: border-box;
		padding: 0 10px;
		margin-bottom: 10px;
		background: #0b0f06;
		border: 2px solid #2b2b29;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 8px;
		font-size: 14px;
		color: var(--accent);
	}
	.scr {
		white-space: pre;
		overflow: hidden;
		text-overflow: ellipsis;
		min-width: 0;
	}
	.scr-r {
		display: flex;
		align-items: center;
		gap: 8px;
		flex: none;
	}
	.snd {
		font-size: 12px;
		opacity: 0.8;
		white-space: nowrap;
	}
	.mute {
		position: relative;
		height: 22px;
		padding: 0 6px;
		cursor: var(--cur-pointer, pointer);
		background: transparent;
		border: 1px solid var(--accent);
		color: var(--accent);
		font-family: var(--mono);
		font-size: 12px;
	}
	.mute::before {
		content: '';
		position: absolute;
		inset: -11px -4px;
	}
	.plate {
		--k: min(50px, calc((100cqw - 16px - 9 * var(--g)) / 10));
		box-sizing: border-box;
		padding: 8px;
		/* a wide board (tablet portrait): once the keys hit their cap, the rows sit in the middle of
		   the plate instead of bunching up on the left. The top row is the widest: 10 keys, 9 gaps */
		padding-inline: max(8px, calc((100cqw - 10 * var(--k) - 9 * var(--g)) / 2));
		background: var(--plate);
		border-radius: 6px;
		display: flex;
		flex-direction: column;
		gap: var(--g);
	}
	.krow {
		display: flex;
		gap: var(--g);
		padding-left: calc(var(--k) * var(--off) / 19);
	}
	.space-row {
		justify-content: center;
		padding-left: 0;
		padding-right: var(--k);
	}
	.cap,
	.bare {
		width: var(--k);
		height: var(--k);
		flex: none;
		box-sizing: border-box;
	}
	.space {
		width: calc(var(--k) * 7.76);
	}
	.cap {
		padding: 0;
		cursor: var(--cur-pointer, pointer);
		border: 2px solid #0a0a0a;
		border-radius: 4px;
		box-shadow: 0 3px 0.6px #0a0a0a;
		font-family: var(--mono);
		font-size: max(11px, calc(var(--k) * 0.38));
		font-weight: 700;
		animation: pc-snap 200ms ease-out;
		background: #e7e5dc;
		color: #0a0a0a;
	}
	.cap.acc {
		background: #ffffff;
	}
	.cap-black .cap {
		background: #2b2b29;
		color: #f5f4ef;
	}
	.cap-black .cap.acc {
		color: var(--accent);
	}
	.cap-lime .cap {
		background: #f5f4ef;
		color: #0a0a0a;
	}
	.cap-lime .cap.acc {
		background: var(--accent);
	}
	.cap.down {
		background: var(--accent);
		color: #0a0a0a;
		box-shadow: 0 1px 0.6px #0a0a0a;
		transform: translateY(2px);
	}
	.cap-lime .cap.down {
		background: #0a0a0a;
		color: var(--accent);
	}
	.cap:focus-visible {
		outline-offset: 1px;
		box-shadow: 0 0 0 3px var(--accent);
	}
	.bare {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-around;
		border: 2px solid #3a3a37;
		border-radius: 3px;
		background: #141413;
	}
	.bare.lubed {
		border-color: #f5f4ef;
	}
	.stem {
		width: calc(var(--k) * 0.486);
		height: calc(var(--k) * 0.486);
		background: #3a3a37;
		clip-path: polygon(38% 0, 62% 0, 62% 38%, 100% 38%, 100% 62%, 62% 62%, 62% 100%, 38% 100%, 38% 62%, 0 62%, 0 38%, 38% 38%);
	}
	.sw-linear .stem {
		background: var(--accent);
	}
	.sw-tactile .stem {
		background: #f5f4ef;
	}
	.sw-clicky .stem {
		background: #8a8984;
	}
	.lubed .stem {
		filter: drop-shadow(0 0 2px #ffffff) drop-shadow(0 0 1px #ffffff);
	}
	.brush {
		position: absolute;
		left: 40%;
		bottom: 42%;
		z-index: 3;
		width: calc(var(--k) * 0.19);
		height: calc(var(--k) * 1.24);
		transform-origin: 50% 100%;
		transform: rotate(38deg);
		pointer-events: none;
	}
	.bristle {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 30%;
		background: var(--accent);
		border: 2px solid #0a0a0a;
		border-radius: 2px;
	}
	.ferrule {
		position: absolute;
		left: -1px;
		right: -1px;
		bottom: 0;
		height: 30%;
		background: #f5f4ef;
		border: 2px solid #0a0a0a;
		border-radius: 1px 1px 7px 7px;
	}
	.drip {
		position: absolute;
		left: 44%;
		top: 44%;
		z-index: 2;
		width: calc(var(--k) * 0.22);
		height: calc(var(--k) * 0.22);
		border-radius: 50% 50% 50% 0;
		transform: rotate(-45deg);
		background: #f5f4ef;
		box-shadow: 0 0 6px #ffffff;
		opacity: 0;
		pointer-events: none;
	}
	.lubing .brush {
		animation: lube-brush 260ms ease-in-out infinite;
	}
	.lubing .drip {
		animation: lube-drip 520ms ease-in infinite;
	}

	/* ── controls under the board ── */
	.ctrl {
		margin-top: 16px;
		min-height: 100px;
	}
	.lbl {
		font-size: 12px;
		letter-spacing: 0.06em;
	}
	.opts {
		margin-top: 8px;
		display: flex;
		gap: 10px;
	}
	.opt {
		flex: 1;
		min-width: 0;
		min-height: 44px;
		padding: 10px 6px;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		text-align: left;
		cursor: var(--cur-pointer, pointer);
		background: var(--card);
		color: var(--ink);
		border: 3px solid var(--ink);
		box-shadow: 4px 4px 0.6px var(--hard);
	}
	.opt:active {
		transform: translate(3px, 3px);
		box-shadow: 1px 1px 0.6px var(--hard);
	}
	.on1 {
		display: flex;
		align-items: center;
		gap: 6px;
		min-width: 0;
		max-width: 100%;
	}
	.sw {
		width: 12px;
		height: 12px;
		flex: none;
		box-sizing: border-box;
		border: 2px solid #0a0a0a;
	}
	.sw-case-black { background: #0a0a0a; }
	.sw-case-white { background: #f5f4ef; }
	.sw-case-lime,
	.sw-sw-linear,
	.sw-cap-lime { background: var(--accent); }
	.sw-sw-tactile { background: #f5f4ef; }
	.sw-sw-clicky { background: #8a8984; }
	.sw-cap-paper { background: #e7e5dc; }
	.sw-cap-black { background: #2b2b29; }
	.nm {
		font-size: 14px;
		font-weight: 900;
		overflow-wrap: anywhere;
	}
	.sub {
		margin-top: 3px;
		font-size: 12px;
	}
	.holdlube {
		margin-top: 8px;
		width: 100%;
		min-height: 52px;
		cursor: var(--cur-pointer, pointer);
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
		border: 3px solid var(--black);
		background-color: var(--accent);
		background-image: linear-gradient(90deg, rgba(10, 10, 10, 0.3) 0 var(--fill), transparent var(--fill));
		box-shadow: 5px 5px 0.6px var(--hard);
		font-weight: 900;
		font-size: 18px;
		text-transform: uppercase;
		color: #0a0a0a;
	}
	.lubemsg {
		margin-top: 8px;
		font-size: 12px;
		line-height: 1.4;
	}
	.line {
		margin-top: 8px;
		font-size: 17px;
		line-height: 1.3;
		font-weight: 800;
	}
	.buy {
		margin-top: 10px;
		width: 100%;
		min-height: 48px;
		cursor: var(--cur-pointer, pointer);
		border: 3px solid var(--black);
		background: var(--accent);
		box-shadow: 5px 5px 0.6px var(--hard);
		font-weight: 900;
		font-size: 17px;
		text-transform: uppercase;
		color: #0a0a0a;
	}

	@container (max-width: 440px) {
		.heading {
			margin-top: 14px;
		}
		.quote {
			font-size: 12px;
		}
		.steps li {
			font-size: 10px;
			letter-spacing: -0.02em;
		}
		.kbd {
			--g: 3px;
			padding: 10px;
		}
		.screen {
			height: 28px;
			font-size: 12px;
		}
		.ctrl {
			min-height: 112px;
		}
		.opts {
			gap: 8px;
		}
		.opt {
			padding: 8px 4px;
		}
		.nm {
			font-size: 12px;
		}
		.holdlube {
			font-size: 16px;
		}
		.line,
		.buy {
			font-size: 15px;
		}
	}
</style>
