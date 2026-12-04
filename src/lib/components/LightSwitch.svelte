<script>
	import { theme, setTheme, reducedMotion } from '$lib/theme.svelte.js';
	import { bulbSound } from '$lib/sfx.js';
	import { t } from '$lib/i18n/index.svelte.js';

	let { size = 44 } = $props();

	let cls = $state('');
	let curtain = $state('');
	let busy = false;
	/** @type {ReturnType<typeof setTimeout>[]} */
	let timers = [];

	const dark = $derived(theme.mode === 'dark');
	const label = $derived(dark ? t().light.on : t().light.off);

	/** @param {[number, string, string?][]} steps @param {() => void} done */
	function run(steps, done) {
		let end = 0;
		for (const [ms, c, sfx] of steps) {
			end = ms;
			timers.push(
				setTimeout(() => {
					cls = c;
					curtain = c;
					if (sfx) bulbSound(sfx);
				}, ms)
			);
		}
		timers.push(setTimeout(done, end + 380));
	}

	function toggle() {
		if (busy) return;
		const next = dark ? 'light' : 'dark';
		if (reducedMotion()) {
			setTheme(next);
			return;
		}
		busy = true;
		const finish = () => {
			setTheme(next);
			cls = '';
			timers.push(
				setTimeout(() => {
					curtain = '';
					busy = false;
				}, 60)
			);
		};
		if (!dark) run([[0, 'flick', 'flicker'], [470, 'pop', 'pop'], [760, 'out']], finish);
		else run([[0, 'drop'], [330, 'screw', 'screw'], [720, 'glow', 'on'], [930, 'outl']], finish);
	}

	$effect(() => () => timers.forEach(clearTimeout));
</script>

<button
	type="button"
	class="bulb {cls}"
	class:is-dark={dark}
	style="width:{size}px;height:{size}px"
	aria-label={label}
	title={label}
	aria-pressed={dark}
	onclick={toggle}>
	<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square" aria-hidden="true">
		<path class="glass" d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" />
		<path d="M9 18h6M10 21h4" />
		<path class="stump" class:keep={dark} d="M9.5 16 V13.6 L10.6 12.2 L11.4 13.8 L12.3 11.6 L13.3 13.6 L14.5 12.4 V16" stroke-linejoin="round" />
		<path class="new" d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" />
		<polygon class="s" points="6.9,2.9 10.3,0.4 9.4,6.3" style="--dx:-14px;--dy:-10px;--r:-120deg" />
		<polygon class="s" points="13.7,0.4 17.9,2.9 14.6,6.3" style="--dx:12px;--dy:-14px;--r:140deg" />
		<polygon class="s" points="3.5,8.0 6.0,6.3 6.0,12.2" style="--dx:-18px;--dy:6px;--r:-200deg" />
		<polygon class="s" points="18.8,7.2 20.5,10.6 17.1,11.4" style="--dx:17px;--dy:4px;--r:180deg" />
		<polygon class="s" points="8.6,11.4 12.0,9.7 11.2,14.8" style="--dx:-6px;--dy:22px;--r:260deg" />
		<polygon class="s" points="12.8,9.7 16.2,12.2 13.7,14.8" style="--dx:8px;--dy:26px;--r:-240deg" />
		<g class="spark" stroke-width="1.6"><path d="M12 0 V3 M5 2.5 L7 4.8 M19 2.5 L17 4.8 M2.5 9 H5.5 M18.5 9 H21.5" /></g>
	</svg>
</button>

<div class="curtain {curtain}" class:to-light={dark} aria-hidden="true">
	{curtain === 'out' ? t().light.curtainOff : curtain === 'outl' ? t().light.curtainOn : ''}
</div>

<style>
	.bulb {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		flex: none;
		padding: 0;
		background: transparent;
		color: var(--ink);
		border: 2px solid var(--ink);
	}
	.bulb svg {
		overflow: visible;
	}
	.glass {
		transition: fill 0.15s;
	}
	.bulb:not(.is-dark):hover .glass,
	.bulb:not(.is-dark):focus-visible .glass {
		fill: var(--accent);
	}
	.bulb:hover svg,
	.bulb:focus-visible svg {
		animation: jig 0.35s ease-in-out;
	}
	@keyframes jig {
		0%, 100% { transform: rotate(0); }
		30% { transform: rotate(-12deg); }
		65% { transform: rotate(9deg); }
	}
	.s,
	.spark {
		opacity: 0;
		transform-box: fill-box;
		transform-origin: center;
	}
	.s {
		fill: var(--accent);
		stroke: var(--black);
		stroke-width: 1;
	}
	.stump {
		opacity: 0;
	}
	.stump.keep {
		opacity: 1;
	}
	.is-dark .glass {
		opacity: 0;
	}
	.new {
		opacity: 0;
		transform-box: view-box;
		transform-origin: 12px 17px;
	}

	/* lights off: flicker → pop → curtain */
	.flick .glass {
		animation: flk 460ms steps(1) both;
	}
	@keyframes flk {
		0% { fill: var(--accent); } 18% { fill: none; } 30% { fill: var(--accent); }
		48% { fill: none; } 62% { fill: var(--accent); } 78% { fill: none; } 88% { fill: var(--accent); }
	}
	.pop .glass,
	.out .glass {
		opacity: 0;
	}
	.pop .stump,
	.out .stump {
		opacity: 1;
	}
	.pop .s {
		animation: shard 650ms cubic-bezier(0.3, 0.6, 0.6, 1) forwards;
	}
	@keyframes shard {
		0% { opacity: 1; transform: translate(0, 0) rotate(0); }
		100% { opacity: 0; transform: translate(var(--dx), var(--dy)) rotate(var(--r)); }
	}
	.pop .spark {
		animation: spark 260ms ease-out forwards;
	}
	@keyframes spark {
		0% { opacity: 1; transform: scale(0.3); }
		100% { opacity: 0; transform: scale(1.8); }
	}

	/* lights on: new bulb drops in, screws, glows */
	.drop .new {
		animation: drop 320ms cubic-bezier(0.3, 1.4, 0.6, 1) forwards;
	}
	@keyframes drop {
		0% { opacity: 1; transform: translateY(-26px); }
		100% { opacity: 1; transform: translateY(0); }
	}
	.screw .new {
		opacity: 1;
		animation: screw 380ms ease-in-out both;
	}
	@keyframes screw {
		0%, 100% { transform: rotate(0); }
		20% { transform: rotate(-14deg); }
		45% { transform: rotate(12deg); }
		70% { transform: rotate(-8deg); }
	}
	.screw .stump,
	.glow .stump,
	.outl .stump {
		opacity: 0;
	}
	.glow .new,
	.outl .new {
		opacity: 1;
		fill: var(--black);
	}
	.glow,
	.outl {
		background: var(--accent) !important;
		box-shadow: 0 0 32px var(--accent) !important;
		color: var(--black) !important;
	}

	.curtain {
		position: fixed;
		inset: 0;
		z-index: 4;
		pointer-events: none;
		opacity: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--black);
		color: var(--accent);
		font-family: var(--mono);
		font-weight: 700;
		font-size: 18px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		transition: opacity 0.4s;
	}
	.curtain.to-light {
		background: var(--accent);
		color: var(--black);
	}
	.curtain.flick {
		animation: dim 460ms steps(1) both;
	}
	@keyframes dim {
		0% { opacity: 0; } 18% { opacity: 0.18; } 30% { opacity: 0; } 48% { opacity: 0.28; }
		62% { opacity: 0; } 78% { opacity: 0.35; } 88% { opacity: 0; }
	}
	.curtain.pop {
		opacity: 0.55;
		transition: opacity 200ms;
	}
	.curtain.out,
	.curtain.outl {
		opacity: 1;
		z-index: 300;
		transition: opacity 380ms;
	}
	.curtain.glow {
		opacity: 0.5;
		transition: opacity 220ms;
	}
</style>
