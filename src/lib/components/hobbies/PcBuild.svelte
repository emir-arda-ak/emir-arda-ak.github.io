<script>
	import { pick } from '$lib/i18n/index.svelte.js';
	import HobTitle from './HobTitle.svelte';
	import copy from '$lib/i18n/pages/hobbies.js';
	import { partHover, partInstall, priceNope, powerDead, powerSwitch } from './sound.js';

	const c = $derived(pick(copy).pc);

	let pc = $state({ cpu: false, gpu: false, psu: false, ram: false });
	let on = $state(false);
	let ramTries = $state(0);
	/** @type {keyof typeof c.msg} */
	let msg = $state('idle');
	let msgKey = $state(0); // restarts the shake animation

	const n = $derived(Object.values(pc).filter(Boolean).length);
	const ready = $derived(n === 4);
	const ramPrice = $derived(Math.round(149 * Math.pow(1.4, ramTries + 3)).toLocaleString('de-CH'));
	const MSGS = /** @type {const} */ (['idle', 'cpu', 'gpu', 'psu', 'ram1', 'ram2', 'ram', 'on', 'off']);

	const PARTS = /** @type {const} */ ([
		['cpu', 'CHF 289'],
		['gpu', 'CHF 649'],
		['psu', 'CHF 119'],
		['ram', '']
	]);

	/** @param {'cpu'|'gpu'|'psu'|'ram'} k */
	function install(k) {
		if (pc[k]) return;
		if (k === 'ram' && ramTries < 2) {
			msg = ramTries === 0 ? 'ram1' : 'ram2';
			ramTries += 1;
			msgKey += 1;
			priceNope();
			return;
		}
		pc = { ...pc, [k]: true };
		partInstall(k);
		msg = k;
	}
	function power() {
		if (!ready) return powerDead();
		powerSwitch(!on);
		msg = on ? 'off' : 'on';
		on = !on;
	}
	/** @param {string} k */
	const sub = (k, /** @type {string} */ price) => (pc[/** @type {'cpu'} */ (k)] ? c.installed : k === 'ram' ? `CHF ${ramPrice}${ramTries > 0 ? c.tryAgain : ''}` : price);
	const fill = (/** @type {string} */ s, /** @type {string} */ p) => s.replace('{p}', p);

	// fan blades: four 30° wedges like the design's conic gradient
	/** @param {number} cx @param {number} cy @param {number} r */
	function blades(cx, cy, r) {
		let d = '';
		for (const a0 of [0, 90, 180, 270]) {
			const a = ((a0 - 90) * Math.PI) / 180;
			const b = ((a0 - 60) * Math.PI) / 180;
			d += `M${cx} ${cy}L${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}A${r} ${r} 0 0 1 ${(cx + r * Math.cos(b)).toFixed(1)} ${(cy + r * Math.sin(b)).toFixed(1)}Z`;
		}
		return d;
	}
</script>

<section id="pc-building" class="hob-mod g-pc pc" style="--rot:0.5deg;--rot-m:-0.6deg">
	<div class="hob-head"><HobTitle head={c.head} /></div>
	<div class="row">
		<div class="case" class:on>
			<svg viewBox="0 0 394 314" role="img" aria-label={c.caseAria.replace('{n}', String(n))}>
				<rect x="10" y="10" width="374" height="294" rx="3" fill="#111110" stroke="#2b2b29" stroke-width="2" />
				<rect class="rgb" x="14" y="14" width="366" height="4" />
				{#each [83, 189] as cy (cy)}
					<circle cx="61" cy={cy} r="37.5" fill="#141413" stroke="#3a3a37" stroke-width="3" />
					<path class="spin" d={blades(61, cy, 30)} fill="#3a3a37" />
					<circle class="hub" cx="61" cy={cy} r="8" />
				{/each}
				<rect x="121" y="35" width="260" height="194" fill="#1f1f1d" stroke="#3a3a37" stroke-width="2" />
				<rect x="229" y="53" width="60" height="60" fill="none" stroke="#6b6a66" stroke-width="2" stroke-dasharray="6 4" />
				<rect x="307" y="47" width="10" height="78" fill="none" stroke="#6b6a66" stroke-width="2" stroke-dasharray="6 4" />
				<rect x="327" y="47" width="10" height="78" fill="none" stroke="#6b6a66" stroke-width="2" stroke-dasharray="6 4" />
				<rect x="137" y="155" width="230" height="10" fill="none" stroke="#6b6a66" stroke-width="2" stroke-dasharray="6 4" />
				<rect x="120" y="240" width="262" height="62" fill="#1a1a19" />
				<path d="M120 241.5 H382" stroke="#3a3a37" stroke-width="3" />
				<rect x="135" y="253" width="118" height="40" fill="none" stroke="#6b6a66" stroke-width="2" stroke-dasharray="6 4" />
				{#if pc.cpu}
					<g class="snap">
						<rect x="229.5" y="53.5" width="59" height="59" fill="#D9D6CC" stroke="#F5F4EF" stroke-width="3" />
						<text x="259" y="87" text-anchor="middle" class="t" fill="#0A0A0A">CPU</text>
					</g>
				{/if}
				{#if pc.ram}
					<g class="snap">
						<rect class="acc" x="307" y="47" width="10" height="78" stroke="#F5F4EF" stroke-width="2" />
						<rect class="acc" x="327" y="47" width="10" height="78" stroke="#F5F4EF" stroke-width="2" />
					</g>
				{/if}
				{#if pc.gpu}
					<g class="snap">
						<rect x="129.5" y="147.5" width="245" height="53" fill="#2b2b29" stroke="#F5F4EF" stroke-width="3" />
						{#each [174, 260] as cx (cx)}
							<circle cx={cx} cy="174" r="17.5" fill="none" stroke="#6b6a66" stroke-width="3" />
							<path class="spin" d={blades(cx, 174, 16)} fill="#6b6a66" />
						{/each}
						<text x="318" y="178" class="t acc-t">GPU</text>
					</g>
				{/if}
				{#if pc.psu}
					<g class="snap">
						<rect x="135.5" y="253.5" width="117" height="39" fill="#3a3a37" stroke="#F5F4EF" stroke-width="3" />
						<text x="194" y="277" text-anchor="middle" class="t" fill="#F5F4EF">PSU 750W</text>
					</g>
				{/if}
				<text x="268" y="270" class="t post" class:ok={on}>{on ? 'POST OK' : `POST: ${n}/4`}</text>
			</svg>
		</div>

		<div class="desk">
			<div class="parts">
				{#each PARTS as [k, price] (k)}
					<button
						type="button"
						class="part"
						class:done={pc[k]}
						aria-disabled={pc[k]}
						aria-label={fill(pc[k] ? c.isInstalled : c.install, c.parts[k])}
						onclick={() => install(k)}
						data-sfx="own" onpointerenter={(e) => e.pointerType === 'mouse' && !pc[k] && partHover()}
					>
						<span class="pn">{c.parts[k]}</span>
						<span class="hob-mono ps"
							><span class="cur">{sub(k, price)}</span><span aria-hidden="true">{price}</span><span aria-hidden="true">{c.installed}</span
							>{#if k === 'ram'}<span aria-hidden="true">CHF {ramPrice}{c.tryAgain}</span>{/if}</span
						>
					</button>
				{/each}
			</div>
			<button
				type="button"
				class="power"
				class:ready
				class:akOnAcc={ready}
				aria-disabled={!ready}
				aria-label="{c.powerAria}: {on ? c.off : ready ? c.on : c.notReady}"
				onclick={power}
			>
				<span class="pw">
					<span class:cur={!ready && !on} aria-hidden="true">{c.notReady}</span>
					<span class:cur={ready && !on} aria-hidden="true">{c.on}</span>
					<span class:cur={on} aria-hidden="true">{c.off}</span>
				</span>
			</button>
		</div>
	</div>
	<!-- all messages share one grid cell: the box keeps the height of the longest message -->
	<div class="msgs" aria-live="polite">
		{#each MSGS as k (k)}
			{@const w = k === 'ram1' || k === 'ram2'}
			{#if k === msg}
				{#key msgKey}
					<div class="hob-mono akPcMsg msg cur" class:idle={k === 'idle'} class:warn={w}>{w ? '⚠ ' : ''}{c.msg[k]}</div>
				{/key}
			{:else}
				<div class="hob-mono akPcMsg msg" class:idle={k === 'idle'} class:warn={w} aria-hidden="true">{w ? '⚠ ' : ''}{c.msg[k]}</div>
			{/if}
		{/each}
	</div>
</section>

<style>
	@keyframes pc-spin {
		to { transform: rotate(360deg) }
	}
	@keyframes pc-snap {
		0% { transform: translateY(-14px) scale(1.06); opacity: 0 }
		100% { transform: none; opacity: 1 }
	}
	@keyframes pc-shake {
		0% { transform: translate(0, 0) }
		20% { transform: translate(-4px, 2px) }
		40% { transform: translate(4px, -2px) }
		60% { transform: translate(-3px, -1px) }
		80% { transform: translate(3px, 1px) }
		100% { transform: translate(0, 0) }
	}
	.row {
		margin-top: 20px;
		display: flex;
		gap: 26px;
		align-items: flex-start;
	}
	.case {
		flex: 0 1 400px;
		min-width: 0;
		box-sizing: border-box;
		background: #0a0a0a;
		border: 3px solid #0a0a0a;
		border-radius: 6px;
		box-shadow: 8px 8px 0.6px var(--accent);
	}
	.case.on {
		box-shadow: 0 0 0 3px var(--accent), 8px 8px 0.6px var(--hard);
	}
	.case svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.rgb {
		fill: #2b2b29;
	}
	.on .rgb,
	.on .hub,
	.acc {
		fill: var(--accent);
	}
	.hub {
		fill: #3a3a37;
	}
	.spin {
		transform-box: fill-box;
		transform-origin: center;
	}
	.on .spin {
		animation: pc-spin 0.5s linear infinite;
	}
	.snap {
		transform-box: fill-box;
		transform-origin: center;
		animation: pc-snap 220ms ease-out;
	}
	.t {
		font-family: var(--mono);
		font-size: 12px;
		font-weight: 700;
	}
	.acc-t {
		fill: var(--accent);
	}
	.post {
		fill: #9a9994;
		font-weight: 400;
	}
	.post.ok {
		fill: var(--accent);
	}
	.desk {
		flex: 1 1 200px;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.parts {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.part {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		text-align: left;
		box-sizing: border-box;
		padding: 10px 12px;
		min-height: 58px;
		background: var(--card);
		color: var(--ink);
		border: 3px solid var(--ink);
		box-shadow: 4px 4px 0.6px var(--hard);
		cursor: var(--cur-pointer, pointer);
		transition: transform 0.12s, box-shadow 0.12s;
	}
	.part:not(.done):active {
		transform: translate(3px, 3px);
		box-shadow: 1px 1px 0.6px var(--hard);
	}
	.part.done {
		background: var(--paper);
		border-style: dashed;
		box-shadow: none;
		cursor: var(--cur-default, default);
	}
	.pn {
		font-size: 17px;
		font-weight: 900;
		font-stretch: 110%;
	}
	.ps {
		margin-top: 2px;
		font-size: 12px;
	}
	.power {
		margin-top: 4px;
		min-height: 52px;
		padding: 0 12px;
		background: var(--paper);
		color: var(--ink);
		border: 3px dashed var(--ink);
		font-weight: 900;
		font-size: 18px;
		text-transform: uppercase;
		cursor: var(--cur-no, not-allowed);
	}
	.power.ready {
		background: var(--accent);
		color: #0a0a0a;
		border: 3px solid var(--black);
		box-shadow: 5px 5px 0.6px var(--hard);
		cursor: var(--cur-pointer, pointer);
	}
	.msgs {
		display: grid;
		margin-top: 14px;
	}
	.msgs > .msg {
		grid-area: 1 / 1;
		visibility: hidden;
	}
	.msgs > .msg.cur {
		visibility: visible;
	}
	.pw,
	.ps {
		display: grid;
	}
	.pw > span,
	.ps > span {
		grid-area: 1 / 1;
		visibility: hidden;
	}
	/* the longest label sets the height; the shorter ones sit in its middle */
	.pw {
		align-items: center;
		justify-items: center;
	}
	.pw > span.cur,
	.ps > span.cur {
		visibility: visible;
	}
	.msg {
		min-height: 20px;
		box-sizing: border-box;
		padding: 10px 14px;
		background: var(--block);
		color: var(--on-block);
		font-size: 13px;
		line-height: 1.4;
	}
	.msg.idle {
		padding: 0;
		background: transparent;
		color: var(--ink);
	}
	.msg.warn {
		background: var(--red);
		color: #ffffff;
		border: 3px solid #0a0a0a;
		box-shadow: 5px 5px 0.6px var(--hard);
		font-size: 17px;
		font-weight: 700;
		animation: pc-shake 320ms;
	}

	@container (max-width: 620px) {
		.row {
			flex-direction: column;
			align-items: stretch;
			gap: 14px;
		}
		.case {
			flex: none;
			width: 100%;
			max-width: 400px;
			box-shadow: 6px 6px 0.6px var(--accent);
		}
		.parts {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.power {
			margin-top: 2px;
			font-size: 17px;
		}
		.msg {
			margin-top: 12px;
			min-height: 34px;
		}
	}
	/* small phones: two narrow columns, the names step down so "Netzteil" and "RAM 32 GB" fit one line */
	@container (max-width: 340px) {
		.part {
			padding: 10px;
		}
		.pn {
			font-size: 14px;
			font-stretch: 100%;
		}
	}
</style>
