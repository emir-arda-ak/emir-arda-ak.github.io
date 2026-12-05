<script>
	import { ui, closeTicket } from '$lib/ui.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { contact } from '$lib/config.js';
	import { printSound, knobClick } from '$lib/sfx.js';

	/**
	 * Contact CTA as a thermal ticket printer. Opening it "processes" for a beat, then the
	 * ticket feeds out of the slot line by line (stepped, with a printer chirp per line).
	 * The ticket holds the contact handles (no e-mail on purpose); opening LinkedIn stamps the ticket.
	 * Reduced motion: no processing pause, no feed animation, the ticket is simply there.
	 */
	const STEPS = 20;
	const FEED = 1.8; // seconds

	/** @type {HTMLDialogElement | undefined} */
	let dialog = $state();
	/** @type {'working' | 'printing' | 'done'} */
	let stage = $state('working');
	let run = $state(0); // restarts the feed animation
	let validated = $state(false);
	let stamp = $state({ date: '', time: '', no: '' });
	/** @type {ReturnType<typeof setTimeout>[]} */
	let timers = [];

	const r = $derived(t().receipt);

	function print() {
		timers.forEach(clearTimeout);
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const d = new Date();
		const p = (/** @type {number} */ n) => String(n).padStart(2, '0');
		stamp = {
			date: `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`,
			time: `${p(d.getHours())}:${p(d.getMinutes())}`,
			no: `AK-${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`
		};
		validated = false;
		run++;
		if (reduced) {
			stage = 'done';
			return;
		}
		stage = 'working';
		timers = [
			setTimeout(() => {
				stage = 'printing';
				printSound(STEPS, FEED);
			}, 650),
			setTimeout(() => (stage = 'done'), 650 + FEED * 1000 + 80)
		];
	}

	$effect(() => {
		if (!dialog) return;
		if (ui.ticketOpen && !dialog.open) {
			dialog.showModal();
			print();
		} else if (!ui.ticketOpen && dialog.open) {
			timers.forEach(clearTimeout);
			dialog.close();
		}
	});

	/** opening LinkedIn is what validates the ticket */
	function board() {
		knobClick();
		validated = true;
	}

	const status = $derived(stage === 'working' ? r.statusWorking : stage === 'printing' ? r.statusPrinting : r.statusDone);
</script>

<dialog
	bind:this={dialog}
	class="overlay"
	aria-label={r.dialog}
	onclose={() => ui.ticketOpen && closeTicket()}
	onclick={(e) => e.target === dialog && closeTicket()}>
	<div class="wrap" onclick={(e) => e.target === e.currentTarget && closeTicket()} role="presentation">
		<div class="unit">
			<!-- the printer -->
			<div class="machine">
				<div class="head mono">
					<span class="lamp" class:busy={stage !== 'done'} aria-hidden="true"></span>
					<span class="status" aria-live="polite">{status}</span>
				</div>
				<div class="screen mono" aria-hidden="true">
					<div class="s-top"><span>{r.machine}</span></div>
					<div class="s-amount">{stage === 'done' ? r.screenReady : r.screenPrinting}<i class="cursor" class:on={stage !== 'done'}></i></div>
					<div class="s-sub">{r.screenSub}</div>
				</div>
				<div class="slot" aria-hidden="true"></div>
			</div>

			<!-- the ticket, fed out of the slot -->
			<div class="out">
				{#key run}
					<div class="paper mono" class:feeding={stage === 'printing'} class:hidden={stage === 'working'} style="--steps:{STEPS};--feed:{FEED}s">
						<div class="p-head">
							<strong>{r.head}</strong>
							<span>{r.route}</span>
						</div>
						<div class="p-meta">
							<span>{stamp.date} · {stamp.time}</span>
							<span>{r.no} {stamp.no}</span>
						</div>
						<div class="rule"></div>
						{#each r.items as [k, v] (k)}
							<div class="line"><span>{k}</span><span>{v}</span></div>
						{/each}
						<div class="rule"></div>
						<div class="line total"><span>{r.total}</span><span>0.00</span></div>
						<div class="line"><span>{r.paid}</span><span>{r.paidWith}</span></div>
						<div class="rule dbl"></div>
						<div class="p-label"><mark class="marker" class:on={stage === 'done'}>{r.contact}</mark></div>
						<div class="contact">
							<span class="ck">LINKEDIN</span>
							<a href={contact.linkedin.url} class:done={validated} onclick={board} aria-describedby="rc-hint">{contact.linkedin.label} ↗</a>
							<span class="ck">GITHUB</span>
							<a href={contact.github.url} >{contact.github.label} ↗</a>
						</div>
						<div class="hint" id="rc-hint">{r.boardHint}</div>
						<div class="code" aria-hidden="true"></div>
						<div class="p-foot"><span>{r.valid}</span><span>{r.thanks}</span></div>
						{#if validated}
							<div class="stamp" role="status">{t().ticket.stamp}</div>
						{/if}
					</div>
				{/key}
			</div>

			{#if validated}
				<p class="note mono" role="status">{r.boarded}</p>
			{/if}

			<div class="actions">
				<button type="button" class="btn mono" onclick={print} disabled={stage !== 'done'}>{r.again}</button>
				<button type="button" class="btn mono" onclick={closeTicket}>{r.close}</button>
			</div>
		</div>
	</div>
</dialog>

<style>
	.overlay {
		padding: 0;
		border: 0;
		max-width: none;
		max-height: none;
		width: 100%;
		height: 100%;
		background: transparent;
		color: var(--paper-c);
		overflow: auto;
	}
	.overlay::backdrop {
		background: rgba(10, 10, 10, 0.84);
	}
	.overlay[open] .unit {
		animation: rise 0.4s cubic-bezier(0.2, 0.9, 0.2, 1);
	}
	@keyframes rise {
		from {
			transform: translateY(40px);
			opacity: 0;
		}
	}
	.wrap {
		min-height: 100%;
		padding: clamp(24px, 6vh, 64px) 16px 40px;
		display: flex;
		justify-content: center;
		align-items: flex-start;
	}
	.unit {
		width: min(440px, 100%);
	}

	/* ── printer ── */
	.machine {
		position: relative;
		z-index: 2;
		padding: 16px 18px 0;
		background: var(--black);
		border: 3px solid var(--paper-c);
		box-shadow: 8px 8px 0.6px var(--accent);
	}
	.head {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: 12px;
		letter-spacing: 0.08em;
	}
	.lamp {
		flex: none;
		width: 10px;
		height: 10px;
		background: var(--accent);
		box-shadow: 0 0 8px var(--accent);
	}
	.lamp.busy {
		background: var(--red);
		box-shadow: 0 0 8px var(--red);
		animation: blink 0.6s steps(1) infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0.25;
		}
	}
	.status {
		flex: 1;
		min-width: 0;
	}
	.screen {
		margin-top: 14px;
		padding: 12px 14px;
		background-color: color-mix(in srgb, var(--black) 80%, #000);
		background-image: repeating-linear-gradient(0deg, color-mix(in srgb, var(--accent) 7%, transparent) 0 2px, transparent 2px 4px);
		border: 2px solid #3a3a37;
		box-shadow: inset 0 0 22px rgba(0, 0, 0, 0.8);
		color: var(--accent);
	}
	.s-top {
		display: flex;
		justify-content: space-between;
		font-size: 11px;
		opacity: 0.8;
	}
	.s-amount {
		margin-top: 4px;
		font-size: clamp(30px, 9vw, 40px);
		font-weight: 700;
		line-height: 1.05;
		letter-spacing: 0.02em;
	}
	/* block cursor: blinks while the printer works, gone once the ticket is out */
	.cursor {
		display: inline-block;
		width: 0.55em;
		height: 0.8em;
		margin-left: 0.12em;
		vertical-align: -0.04em;
		background: currentColor;
		visibility: hidden;
	}
	.cursor.on {
		visibility: visible;
		animation: blink 0.6s steps(1) infinite;
	}
	.s-sub {
		margin-top: 2px;
		font-size: 11px;
		opacity: 0.8;
	}
	.slot {
		position: relative;
		margin: 16px -4px 0;
		height: 14px;
		background: #000;
		border-top: 3px solid #2b2b29;
	}

	/* ── ticket ── */
	.out {
		position: relative;
		z-index: 1;
		margin: 0 22px;
		overflow: hidden;
		/* room for the zigzag + shadow below the paper */
		padding-bottom: 14px;
	}
	.paper {
		position: relative;
		padding: 30px clamp(20px, 6vw, 30px) 40px;
		background: #f7f5ee;
		color: #0a0a0a;
		font-size: 12px;
		line-height: 1.6;
		letter-spacing: 0.02em;
		box-shadow: inset 0 14px 12px -10px rgba(0, 0, 0, 0.35);
		/* torn thermal-paper edge */
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), 97.5% 100%, 95% calc(100% - 8px), 92.5% 100%, 90% calc(100% - 8px), 87.5% 100%, 85% calc(100% - 8px), 82.5% 100%, 80% calc(100% - 8px), 77.5% 100%, 75% calc(100% - 8px), 72.5% 100%, 70% calc(100% - 8px), 67.5% 100%, 65% calc(100% - 8px), 62.5% 100%, 60% calc(100% - 8px), 57.5% 100%, 55% calc(100% - 8px), 52.5% 100%, 50% calc(100% - 8px), 47.5% 100%, 45% calc(100% - 8px), 42.5% 100%, 40% calc(100% - 8px), 37.5% 100%, 35% calc(100% - 8px), 32.5% 100%, 30% calc(100% - 8px), 27.5% 100%, 25% calc(100% - 8px), 22.5% 100%, 20% calc(100% - 8px), 17.5% 100%, 15% calc(100% - 8px), 12.5% 100%, 10% calc(100% - 8px), 7.5% 100%, 5% calc(100% - 8px), 2.5% 100%, 0 calc(100% - 8px));
	}
	.paper.hidden {
		transform: translateY(-101%);
	}
	/* one printed line at a time, like a thermal printer */
	.paper.feeding {
		animation: feed var(--feed) steps(var(--steps), end) both;
	}
	@keyframes feed {
		from {
			transform: translateY(-100%);
		}
		to {
			transform: translateY(0);
		}
	}
	.p-head {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 2px;
	}
	.p-head strong {
		font-family: var(--font);
		font-weight: 900;
		font-stretch: 125%;
		font-size: 24px;
		letter-spacing: -0.01em;
	}
	.p-meta {
		margin-top: 16px;
		display: flex;
		justify-content: space-between;
		gap: 8px;
		flex-wrap: wrap;
		font-size: 11px;
		color: #5a5a55;
	}
	.rule {
		margin: 18px 0;
		border-top: 2px dashed #0a0a0a;
	}
	.rule.dbl {
		border-top-style: double;
		border-top-width: 4px;
	}
	.line {
		display: flex;
		justify-content: space-between;
		gap: 12px;
	}
	.line + .line {
		margin-top: 6px;
	}
	.line span:last-child {
		text-align: right;
	}
	.total {
		font-size: 15px;
		font-weight: 700;
	}
	/* highlighter stroke: slightly uneven, ink fading at the ends, swiped on once the ticket is out */
	.marker {
		position: relative;
		padding: 1px 6px 2px;
		margin-left: -6px;
		color: inherit;
		background:
			linear-gradient(100deg, transparent 0 0.6%, color-mix(in srgb, var(--accent) 80%, transparent) 1.4%, var(--accent) 6%, var(--accent) 88%, color-mix(in srgb, var(--accent) 75%, transparent) 97%, transparent 99.4%) 0 60% / 0% 82% no-repeat;
		border-radius: 2px 5px 3px 6px / 6px 3px 5px 2px;
		transform: rotate(-1.2deg);
		display: inline-block;
		mix-blend-mode: multiply;
		transition: background-size 0.45s cubic-bezier(0.6, 0, 0.3, 1) 0.15s;
	}
	.marker.on {
		background-size: 100% 82%;
	}
	@media (prefers-reduced-motion: reduce) {
		.marker {
			transition: none;
		}
	}
	.p-label {
		font-weight: 700;
		letter-spacing: 0.08em;
	}
	.contact {
		margin-top: 14px;
		display: grid;
		grid-template-columns: 76px minmax(0, 1fr);
		gap: 8px 12px;
		align-items: center;
	}
	.ck {
		color: #5a5a55;
	}
	.contact a {
		justify-self: start;
		min-height: 32px;
		display: inline-flex;
		align-items: center;
		max-width: 100%;
		overflow-wrap: anywhere;
		color: #0a0a0a;
		font: inherit;
		font-weight: 700;
	}
	/* LinkedIn and GitHub: framed buttons */
	.contact a {
		padding: 2px 8px;
		border: 2px solid #0a0a0a;
	}
	.contact a:hover,
	.contact a:focus-visible,
	.contact a.done {
		background: var(--accent);
	}
	.hint {
		margin-top: 10px;
		font-size: 10px;
		color: #5a5a55;
	}
	.code {
		margin: 26px auto 0;
		width: 82%;
		height: 38px;
		background: repeating-linear-gradient(90deg, #0a0a0a 0 2px, transparent 2px 4px, #0a0a0a 4px 7px, transparent 7px 8px, #0a0a0a 8px 9px, transparent 9px 12px, #0a0a0a 12px 15px, transparent 15px 17px);
	}
	.p-foot {
		margin-top: 12px;
		display: flex;
		justify-content: space-between;
		gap: 8px;
		flex-wrap: wrap;
		font-size: 10px;
		color: #5a5a55;
	}
	.stamp {
		position: absolute;
		right: 14px;
		bottom: 80px;
		padding: 6px 12px;
		border: 4px solid var(--red);
		color: var(--red);
		background: rgba(247, 245, 238, 0.75);
		font-weight: 700;
		font-size: 22px;
		letter-spacing: 0.04em;
		transform: rotate(-12deg);
		pointer-events: none;
		animation: stamp 0.35s cubic-bezier(0.2, 1.6, 0.5, 1);
	}
	@keyframes stamp {
		from {
			transform: rotate(-12deg) scale(2.2);
			opacity: 0;
		}
	}

	.note {
		margin: 10px 22px 0;
		padding: 10px 14px;
		background: var(--accent);
		color: var(--black);
		border: 3px solid var(--paper-c);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.04em;
	}
	.actions {
		margin-top: 18px;
		display: flex;
		justify-content: center;
		gap: 10px;
	}
	.btn {
		min-height: 44px;
		padding: 0 16px;
		border: 2px solid var(--paper-c);
		background: var(--black);
		color: var(--paper-c);
		font-size: 13px;
		cursor: var(--cur-pointer, pointer);
	}
	.btn:hover:not(:disabled),
	.btn:focus-visible {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--black);
	}
	.btn:disabled {
		opacity: 0.35;
		cursor: var(--cur-default, default);
	}

	@media (prefers-reduced-motion: reduce) {
		.paper.feeding,
		.lamp.busy,
		.cursor.on,
		.stamp {
			animation: none;
		}
	}
</style>
