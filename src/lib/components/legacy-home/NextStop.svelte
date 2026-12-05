<script>
	import { onMount } from 'svelte';
	import { fit } from '$lib/actions/fit.js';
	import { t } from './t.svelte.js';
	import { contact } from '$lib/config.js';
	import { openTicket } from '$lib/ui.svelte.js';

	/**
	 * "Next stop: you?" as a platform display. Platform 6, the destination is the visitor,
	 * and the train that pulls in is made of contact channels: every car is a real link.
	 * The quiet car (phone) is the joke and deliberately not a link. No e-mail on purpose.
	 */
	const n = $derived(t().nextStop);
	const cars = $derived([
		{ key: 'linkedin', ...n.cars.linkedin, href: contact.linkedin.url, value: contact.linkedin.label, ext: true },
		{ key: 'github', ...n.cars.github, href: contact.github.url, value: contact.github.label, ext: true }
	]);

	/** the train waits off-platform until the section scrolls in, then pulls in once */
	let train = $state(/** @type {HTMLElement | undefined} */ (undefined));
	let pending = $state(false);
	onMount(() => {
		if (!train || !('IntersectionObserver' in window)) return;
		pending = true;
		const io = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					pending = false;
					io.disconnect();
				}
			},
			{ threshold: 0.35 }
		);
		io.observe(train);
		return () => io.disconnect();
	});
</script>

<section id="ticket" class="next">
	<div class="display-board">
		<div class="platform" aria-hidden="true">
			<span class="mono">{n.platform}</span>
			<b>6</b>
		</div>
		<div class="info">
			<div class="dep mono"><span>{n.departs}</span><b>{n.when}</b></div>
			<h2 class="display t-h2" use:fit={{ min: 0.6 }}>{@html n.title}</h2>
			<p class="t-lead text">{n.text}</p>
		</div>
		<!-- the platform's ticket machine: a small twin of the one in the overlay, and it opens it -->
		<button type="button" class="tvm" onclick={openTicket} aria-label="{t().ticketCta}: {t().receipt.dialog}">
			<span class="tvm-head mono" aria-hidden="true"><i class="lamp"></i>{t().receipt.machine}</span>
			<span class="tvm-screen mono" aria-hidden="true"><span>{t().receipt.screenTop}</span><b>CHF 0.00</b></span>
			<span class="tvm-cta">{t().ticketCta} →</span>
			<span class="tvm-slot" aria-hidden="true"><i class="stub"></i></span>
		</button>
		<p class="strip mono">{n.strip}</p>
	</div>

	<div class="rail" bind:this={train}>
		<ol class="sectors mono" aria-hidden="true"><li>A</li><li>B</li><li>C</li><li>D</li></ol>
		<ul class="train" class:pending aria-label={n.trainLabel}>
			<li class="car lead" aria-hidden="true">
				<span class="ak">AK</span>
				<span class="mono route">{n.lead}</span>
			</li>
			{#each cars as c (c.key)}
				{#if c.quiet}
					<li class="car quiet">
						<span class="top mono"><span class="cls" aria-hidden="true">{c.cls}</span>{c.name}</span>
						<span class="val"><s>{c.value}</s></span>
						<span class="note">{c.note}</span>
					</li>
				{:else}
					<li class="car">
						<a href={c.href} target={c.ext ? '_blank' : undefined} rel={c.ext ? 'noopener' : undefined}>
							<span class="top mono"><span class="cls" aria-hidden="true">{c.cls}</span>{c.name}</span>
							<span class="val">{c.value}{#if c.ext}<span aria-hidden="true"> ↗</span>{/if}</span>
							<span class="note">{c.note}</span>
						</a>
					</li>
				{/if}
			{/each}
			<li class="car quiet">
				<span class="top mono">{n.cars.quiet.name}</span>
				<span class="val"><s>{t().ticket.phone}</s></span>
				<span class="note">{n.cars.quiet.note}</span>
			</li>
		</ul>
		<div class="track" aria-hidden="true"></div>
	</div>
</section>

<style>
	.next {
		--hard: var(--paper-c);
		/* act break before the finale */
		margin-top: var(--sec-gap);
		padding: clamp(96px, 9vw, 130px) var(--pad) clamp(56px, 6vw, 88px);
		background: var(--block);
		color: var(--on-block);
		clip-path: polygon(0 60px, 100% 0, 100% 100%, 0 100%);
		overflow-x: clip;
	}

	/* ── the platform display ── */
	.display-board {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: 20px clamp(24px, 3vw, 48px);
		align-items: start;
	}
	.platform {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 6px;
		padding: 12px 18px 4px;
		background: var(--accent);
		color: var(--black);
		border: 3px solid var(--paper-c);
		/* a platform sign, not a button: flat (the ticket machine next to it is the thing to press) */
	}
	.platform span {
		font-size: 12px;
		font-weight: 700;
	}
	.platform b {
		font-size: clamp(88px, 10vw, 150px);
		line-height: 0.8;
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: -0.05em;
	}
	.dep {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 14px;
		font-size: 13px;
		color: var(--muted-2);
	}
	.dep b {
		color: var(--accent);
	}
	h2 {
		margin-top: 10px;
	}
	.text {
		margin: 22px 0 0;
		max-width: 46ch;
		color: #cfcec8;
	}
	/* ── ticket machine ── */
	.tvm {
		grid-column: 3;
		grid-row: 1;
		align-self: end;
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 10px;
		width: 220px;
		margin-bottom: 8px; /* stands clear of the info strip, with room for its hard shadow */
		padding: 12px 12px 18px;
		background: #2a2a28;
		color: var(--paper-c);
		border: 3px solid var(--paper-c);
		box-shadow: 6px 6px 0.6px var(--paper-c);
		text-align: left;
		transform: rotate(-1.5deg);
		transition: transform 0.2s, box-shadow 0.2s;
		z-index: 1;
	}
	.tvm:hover,
	.tvm:focus-visible {
		transform: rotate(0deg) translate(-2px, -2px);
		box-shadow: 8px 8px 0.6px var(--paper-c);
	}
	.tvm:active {
		transform: translate(4px, 4px);
		box-shadow: 0 0 0 var(--paper-c);
	}
	.tvm-head {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 11px;
		color: var(--muted-2);
	}
	.lamp {
		width: 8px;
		height: 8px;
		background: var(--accent);
		animation: lamp 1.6s steps(2, jump-none) infinite; /* "ready": the machine is live */
	}
	@keyframes lamp {
		50% { opacity: 0.25; }
	}
	.tvm-screen {
		display: grid;
		gap: 4px;
		padding: 10px;
		background: #141413;
		border: 1px solid #3a3a38;
		color: var(--accent);
		font-size: 11px;
	}
	.tvm-screen b {
		font-size: 22px;
		letter-spacing: 0.02em;
	}
	.tvm-cta {
		display: block;
		padding: 10px 12px;
		background: var(--accent);
		color: var(--black);
		border: 3px solid var(--black);
		font-weight: 800;
		font-size: 14px;
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}
	.tvm-slot {
		position: relative;
		height: 8px;
		margin: 2px 16px 0;
		background: #0a0a0a;
		overflow: visible;
	}
	/* a ticket waiting in the slot; it slides out a bit on hover */
	.stub {
		position: absolute;
		left: 10px;
		right: 10px;
		top: 4px;
		height: 22px;
		background: var(--paper-c);
		background-image: repeating-linear-gradient(90deg, var(--black) 0 2px, transparent 2px 5px);
		background-size: 60% 6px;
		background-position: 8px 8px;
		background-repeat: no-repeat;
		transform: translateY(-14px);
		clip-path: inset(14px 0 0 0);
		transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), clip-path 0.35s cubic-bezier(0.16, 1, 0.3, 1);
	}
	.tvm:hover .stub,
	.tvm:focus-visible .stub {
		transform: translateY(0);
		clip-path: inset(0 0 0 0);
	}

	/* the info line every station display has: neon, one line on wide screens */
	.strip {
		grid-column: 1 / -1;
		margin: 8px 0 0;
		padding: 10px 14px;
		background: var(--accent);
		color: var(--black);
		font-size: 13px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}

	/* ── the train ── */
	.rail {
		margin-top: clamp(48px, 5vw, 72px);
	}
	/* sectors and cars share one grid, so A to D sit right above their car */
	.sectors,
	.train {
		display: grid;
		grid-template-columns: 0.8fr repeat(3, minmax(0, 1fr));
	}
	.sectors {
		margin: 0 0 10px;
		padding: 0;
		list-style: none;
		font-size: 12px;
		color: var(--muted-2);
	}
	.sectors li {
		padding-left: 8px;
		border-left: 2px solid #3a3a38;
	}
	.train,
	.sectors {
		gap: 8px;
	}
	.train {
		margin: 0;
		padding: 0;
		list-style: none;
		transition: transform 1.2s cubic-bezier(0.16, 1, 0.3, 1);
	}
	.train.pending {
		transform: translateX(110vw);
	}
	.car {
		position: relative;
		display: flex;
		min-width: 0;
		min-height: 150px;
		margin-bottom: 14px;
	}
	/* wheels */
	.car::before,
	.car::after {
		content: '';
		position: absolute;
		bottom: -12px;
		width: 18px;
		height: 18px;
		border-radius: 50%;
		background: var(--block);
		border: 3px solid var(--paper-c);
	}
	.car::before {
		left: 14%;
	}
	.car::after {
		right: 14%;
	}
	.car a {
		flex: 1;
	}
	.car a,
	.quiet {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 34px 14px 16px;
		background: var(--paper-c);
		color: var(--black);
		border: 3px solid var(--paper-c);
		text-decoration: none;
		/* the window band along the top of every car */
		background-image: repeating-linear-gradient(90deg, var(--black) 0 22px, transparent 22px 30px);
		background-size: calc(100% - 28px) 12px;
		background-position: 14px 12px;
		background-repeat: no-repeat;
		transition: transform 0.2s, background-color 0.2s, box-shadow 0.2s;
	}
	.car a:hover,
	.car a:focus-visible {
		background-color: var(--accent);
		transform: translateY(-4px);
		box-shadow: 0 4px 0.6px var(--paper-c);
	}
	.car a:active {
		transform: translateY(0);
		box-shadow: none;
	}
	/* the platform is the headline of the car, the handle is the small print under it */
	.top {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: clamp(17px, 1.5vw, 21px);
		font-weight: 800;
		line-height: 1.1;
	}
	.cls {
		display: grid;
		place-items: center;
		width: 20px;
		height: 20px;
		background: var(--black);
		color: var(--accent);
	}
	.val {
		font-family: var(--mono);
		font-weight: 700;
		font-size: 13px;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}
	.note {
		margin-top: auto;
		font-size: 14px;
		line-height: 1.35;
	}
	/* the locomotive: neon, slanted nose, it carries the route */
	.lead {
		flex-direction: column;
		justify-content: space-between;
		padding: 16px 16px 16px 30px;
		background: var(--accent);
		color: var(--black);
		clip-path: polygon(26px 0, 100% 0, 100% 100%, 0 100%, 0 38%);
	}
	.ak {
		font-size: clamp(34px, 3vw, 46px);
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: -0.04em;
		line-height: 0.9;
	}
	.route {
		font-size: 12px;
		font-weight: 700;
	}
	.lead::before,
	.lead::after {
		display: none;
	}
	/* quiet car: drawn in outline only, not a link */
	.quiet {
		flex-direction: column;
		background-color: transparent;
		background-image: repeating-linear-gradient(90deg, #3a3a38 0 22px, transparent 22px 30px);
		color: var(--on-block);
		border-style: dashed;
	}
	.quiet s {
		text-decoration-thickness: 3px;
		text-decoration-color: var(--red);
	}
	.track {
		height: 4px;
		background: var(--paper-c);
		box-shadow: 0 8px 0 -2px #3a3a38;
	}

	@media (max-width: 1000px) {
		.display-board {
			grid-template-columns: minmax(0, 1fr);
		}
		/* on narrow screens the machine stands below the text, before the strip */
		.tvm {
			grid-column: 1;
			grid-row: auto;
			justify-self: start;
			margin: 12px 0 8px 6px;
		}
		.platform {
			justify-self: start;
			grid-auto-flow: column;
			align-items: end;
			gap: 12px;
			padding: 8px 14px;
		}
		.platform b {
			font-size: 64px;
		}
		.strip {
			font-size: 12px;
		}
		/* the train runs off the edge: swipe along it */
		.rail {
			margin-inline: calc(var(--pad) * -1);
			padding-inline: var(--pad);
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			scroll-padding-inline: var(--pad);
			scrollbar-width: none;
		}
		.rail::-webkit-scrollbar {
			display: none;
		}
		.sectors,
		.train,
		.track {
			width: max(100%, 860px);
		}
		.car {
			scroll-snap-align: start;
		}
		.next {
			clip-path: polygon(0 36px, 100% 0, 100% 100%, 0 100%);
		}
	}
	/* phones: heading, line, ticket machine and the train. The platform sign, the strip (the quiet car
	   says it already) and the sector letters stay on wider screens */
	@media (max-width: 640px) {
		.platform,
		.strip,
		.sectors {
			display: none;
		}
		/* a short train that fits the screen: a narrow nose and the two cars you can board side by
		   side, no swiping. The quiet car (the joke) stays on wider screens. The rail only clips
		   sideways, so the train can still pull in from off-screen without widening the page. */
		.rail {
			margin-inline: 0;
			padding-inline: 0;
			overflow-x: clip;
			overflow-y: visible;
			scroll-snap-type: none;
		}
		.sectors,
		.train,
		.track {
			width: auto;
		}
		.train {
			grid-template-columns: 60px repeat(2, minmax(0, 1fr));
			gap: 6px;
		}
		.train > li.quiet {
			display: none;
		}
		.car {
			min-height: 128px;
		}
		.lead {
			justify-content: flex-start;
			padding: 14px 6px 12px 16px;
			clip-path: polygon(16px 0, 100% 0, 100% 100%, 0 100%, 0 30%);
		}
		.ak {
			font-size: 22px;
			font-stretch: 100%;
			white-space: nowrap;
		}
		.route {
			display: none;
		}
		.car a {
			gap: 4px;
			padding: 28px 10px 12px;
			background-size: calc(100% - 20px) 10px;
			background-position: 10px 10px;
		}
		.top {
			font-size: 15px;
			gap: 6px;
		}
		.cls {
			width: 18px;
			height: 18px;
		}
		.note {
			font-size: 13px;
		}
	}
	/* the smallest phones: the class badge goes, the platform name keeps its line */
	@media (max-width: 380px) {
		.train {
			grid-template-columns: 50px repeat(2, minmax(0, 1fr));
		}
		.ak {
			font-size: 18px;
		}
		.cls {
			display: none;
		}
	}
</style>
