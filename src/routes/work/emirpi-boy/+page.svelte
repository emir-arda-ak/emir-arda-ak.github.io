<script>
	import '$lib/components/case/case.css';
	import { base } from '$app/paths';
	import { slideClick } from '$lib/sfx.js';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/case-emirpi-boy.js';
	import CasePlateHead from '$lib/components/case/CasePlateHead.svelte';
	import CaseEnd from '$lib/components/case/CaseEnd.svelte';
	import Device from '$lib/components/case-emirpi/Device.svelte';
	import { openViewer } from '$lib/components/case/viewer.svelte.js';

	const c = $derived(pick(copy));
	const img = (/** @type {string} */ f) => `${base}/img/case-emirpi-boy/${f}`;
	/** @param {string} file @param {string} alt @param {string} cap @param {HTMLElement} from */
	const zoom = (file, alt, cap, from) => openViewer([{ src: img(file), alt, cap }], 0, from);
	const arm = $derived(c.resultPics[0]);
	const wall = $derived(c.resultPics[1]);

	/* the page reads like a deck: every section is a slide with a visible number out of the total */
	const SLIDES = 5;
	const pad2 = (/** @type {number} */ n) => String(n).padStart(2, '0');
	const slideName = (/** @type {string} */ label) => label.replace(/^\s*\d{2}\s*[-—–]\s*/, '');
	/* the real screenshots as a contact sheet: one click opens all five in the viewer, at that one */
	const sheet = $derived(c.screens.map((s, i) => ({ src: img(c.shotImgs[i]), alt: s.alt, cap: `0${i + 1} ${c.tabs[i]} · ${s.name}` })));

	/* process: one build step at a time */
	let step = $state(0);
	const cur = $derived(c.steps[step]);
	/** @type {number | null} */
	let px = null;
	let swiped = false;
	/** @param {number} i */
	function goStep(i) {
		const to = Math.max(0, Math.min(c.steps.length - 1, i));
		if (to === step) return;
		slideClick();
		step = to;
	}
	/** @param {KeyboardEvent} e  arrow keys move along the steps, Home/End jump to the ends */
	function stepKeys(e) {
		const last = c.steps.length - 1;
		const to = e.key === 'ArrowRight' ? step + 1 : e.key === 'ArrowLeft' ? step - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? last : null;
		if (to === null) return;
		e.preventDefault();
		goStep(to);
		/** @type {HTMLElement | null} */ (document.getElementById(`step-tab-${step}`))?.focus();
	}
	/** @param {PointerEvent} e  a horizontal swipe on the panel turns the page; it must not also open the picture */
	function swipe(e) {
		if (px === null) return;
		const dx = e.clientX - px;
		px = null;
		if (Math.abs(dx) < 40) return;
		swiped = true;
		setTimeout(() => (swiped = false), 0);
		goStep(step + (dx < 0 ? 1 : -1));
	}
</script>

<svelte:head>
	<title>{c.meta} – Emir Ak</title>
	<meta property="og:title" content="{c.meta} – Emir Ak" />
	<link rel="preload" as="image" href={img(arm.img)} />
</svelte:head>

<article class="case editorial ep">
	<CasePlateHead title="EmirPi-Boy" intro={c.pitch} label={c.brief.label} contribution={c.brief.contribution} facts={c.facts} team={c.team} partners={c.partners} imgDir="case-emirpi-boy" heroRatio={16 / 9} specs={c.facts.slice(2)} partnerLabel={c.brief.partners} heroWidth="78%">
		{#snippet hero()}
			<figure class="product">
				<button class="photo image-open" type="button" aria-label="{c.design.zoom}: {c.design.heroCaption}" onclick={(e) => zoom(arm.img, arm.alt, c.design.heroCaption, e.currentTarget)}><img src={img(arm.img)} alt={arm.alt} width="1400" height="784" fetchpriority="high" /></button>
				<figcaption class="mono cs-cap">{c.design.heroCap}</figcaption>
			</figure>
		{/snippet}
	</CasePlateHead>

	<!-- Every section is a slide: a visible "01 / 05" kicker (case.css), one statement, one visual.
	     The sr-only label feeds the shared section index (CaseNav). -->
	{#snippet heading(label, title, id)}
		<p class="slide-no mono" aria-hidden="true"><span class="n">{label.slice(0, 2)}</span> / {pad2(SLIDES)}<span class="name">{slideName(label)}</span></p>
		<span class="cs-label sr-only">{label}</span>
		<h2 class="display t-h2" id={id}>{title}</h2>
	{/snippet}

	<!-- The playable device first: it explains the project faster than any paragraph. -->
	<section class="cs-sec" id="try" aria-labelledby="try-title">
		{@render heading(c.try.label, c.try.title, 'try-title')}
		<p class="lead">{c.try.text}</p>
		<p class="small-label note"><span class="n-keys">{c.try.note}</span><span class="n-touch">{c.try.noteTouch}</span></p>
		<div class="try">
			<div class="dev"><Device t={c.try} /></div>
		</div>
	</section>

	<!-- 02 · the real screenshots side by side, like a contact sheet; the device above is the place to play -->
	<section class="cs-sec" id="screens" aria-labelledby="screens-title">
		{@render heading(c.screensLabel, c.screensTitle, 'screens-title')}
		<p class="small-label note">{c.screensNote}</p>
		<ol class="sheet">
			{#each c.screens as s, i (s.cap)}
				<li>
					<button class="bezel image-open" type="button" aria-label="{c.design.zoom}: {s.name}" onclick={(e) => openViewer(sheet, i, e.currentTarget)}><img src={img(c.shotImgs[i])} alt={s.alt} width="960" height="640" loading="lazy" /></button>
					<p class="sn mono">0{i + 1} {c.tabs[i]}</p>
					<h3>{s.name}</h3>
					<p class="sb">{s.body}</p>
				</li>
			{/each}
		</ol>
		<p class="hint">{c.screensHint}</p>
	</section>

	<!-- 03 · why: one sentence carries the slide -->
	<section class="cs-sec why" id="why" aria-labelledby="why-title">
		<p class="slide-no mono" aria-hidden="true"><span class="n">{c.whyLabel.slice(0, 2)}</span> / {pad2(SLIDES)}<span class="name">{slideName(c.whyLabel)}</span></p>
		<span class="cs-label sr-only">{c.whyLabel}</span>
		<h2 class="cs-statement long" id="why-title">{c.why}</h2>
	</section>

	<!-- Why first, then the build in six steps: code, desk, sound, plate, knobs, straps. -->
	<section class="cs-sec" id="process" aria-labelledby="process-title">
		{@render heading(c.processLabel, c.processTitle, 'process-title')}
		<!-- build log: one step at a time. Tabs on top (← → between them), prev/next next to the text, swipe on the picture -->
		<div class="log">
			<div class="track" role="tablist" aria-label={c.processAria}>
				{#each c.steps as s, i (s.title)}
					<button data-sfx="off" type="button" role="tab" id="step-tab-{i}" class="seg" class:on={i === step} class:done={i < step} aria-selected={i === step} aria-controls="step-panel" tabindex={i === step ? 0 : -1} onclick={() => goStep(i)} onkeydown={stepKeys}>
						<span class="mono">0{i + 1}</span><span class="st">{s.title}</span>
					</button>
				{/each}
			</div>
			{#key step}
				<div class="panel" id="step-panel" role="tabpanel" tabindex="-1" aria-labelledby="step-tab-{step}" onpointerdown={(e) => (px = e.clientX)} onpointerup={swipe} onpointercancel={() => (px = null)}>
					<div class="media">
						{#if step === 0}
							<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
							<pre class="code" tabindex="0" aria-label={c.codeAria}>{c.code}</pre>
						{:else}
							<button class="frame image-open" type="button" aria-label="{c.design.zoom}: {cur.title}" onclick={(e) => !swiped && zoom(c.stepImgs[step], cur.alt ?? '', cur.title, e.currentTarget)}><img src={img(c.stepImgs[step])} alt={cur.alt} style="object-position:{c.stepPos[step]}" draggable="false" /></button>
						{/if}
					</div>
					<div class="text">
						<p class="small-label count">{c.stepWord} 0{step + 1} / 0{c.steps.length}</p>
						<h3 class="t-h3">{cur.title}</h3>
						<p>{cur.body}</p>
						<div class="nav">
							<button data-sfx="off" type="button" class="btn-ghost" aria-label={c.prevStep} disabled={step === 0} onclick={() => goStep(step - 1)}>←</button>
							<button data-sfx="off" type="button" class="btn-ghost" aria-label={c.nextStep} disabled={step === c.steps.length - 1} onclick={() => goStep(step + 1)}>→</button>
						</div>
					</div>
				</div>
			{/key}
		</div>
	</section>

	<!-- Out in the room, then an honest verdict: what works, what changes next time. -->
	<section class="cs-sec" id="result" aria-labelledby="result-title">
		<!-- photo left; title and verdict right, standing on the photo's bottom edge (phone: title, photo, verdict) -->
		<div class="event">
			<div class="event-head">
				{@render heading(c.resultLabel, c.design.resultTitle, 'result-title')}
			</div>
			<figure>
				<button class="frame image-open" type="button" aria-label="{c.design.zoom}: {c.design.resultCaption}" onclick={(e) => zoom(wall.img, wall.alt, c.design.resultCaption, e.currentTarget)}><img src={img(wall.img)} alt={wall.alt} loading="lazy" style="object-position:{wall.pos}" /></button>
				<figcaption>{c.design.resultCaption}</figcaption>
			</figure>
			<!-- the verdict as a test report (lamps in case.css): lit for what works, off for next time -->
			<ul class="status">
				{#each [[c.works, 'ok'], [c.next, 'open']] as [[label, description], state] (label)}
					<li class={state}>
						<span class="lamp" aria-hidden="true"></span>
						<h3>{label}</h3>
						<p>{description}</p>
					</li>
				{/each}
			</ul>
		</div>
	</section>

	<CaseEnd slug="emirpi-boy" />
</article>

<style>
	/* the poster art is drawn for black: its paper-coloured outlines follow the ink so it reads on white and in dark mode */
	.ep :global(.head .title-art svg [stroke='#F5F4EF']) { stroke: var(--ink); }
	.photo { aspect-ratio: 16 / 9; }
	.photo img { object-position: 50% 55%; }
	.note { margin: 16px 0 0; }
	/* touch screens: the note drops the keyboard instructions */
	.n-touch { display: none; }
	@media (hover: none) { .n-keys { display: none; } .n-touch { display: inline; } }

	/* try it: the device lives in a dark terminal panel in both modes */
	.try {
		margin-top: 40px;
		padding: clamp(22px, 3vw, 44px) clamp(16px, 3.9vw, 56px) clamp(28px, 3vw, 44px);
		border: 3px solid var(--ink);
		box-shadow: 6px 6px 0.6px var(--hard);
		--soft-ink: #cfcec8;
		--sig: var(--accent);
		color: #f5f4ef;
		background-color: #121410;
		background-image: repeating-linear-gradient(0deg, rgba(212, 255, 0, 0.05) 0 2px, transparent 2px 5px);
		overflow: hidden;
	}

	/* screens: a contact sheet of the five real screenshots, each in a small dark bezel */
	.sheet { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: clamp(16px, 2vw, 28px); margin-top: var(--gap-m); }
	.sheet li { min-width: 0; }
	.bezel { padding: clamp(6px, 0.7vw, 10px); background: #1b1b1b; border: 3px solid var(--ink); border-radius: 8px; box-shadow: 4px 4px 0.6px var(--hard); }
	.bezel img { display: block; width: 100%; height: auto; border-radius: 3px; }
	/* the zoom mark scaled to the thumbnail, so it does not cover the screen */
	.bezel::after { top: 8px; right: 8px; width: 24px; height: 24px; font-size: 18px; }
	.sn { margin: 16px 0 0; font-size: 12px; font-weight: 700; color: var(--muted); }
	.sheet h3 { margin-top: 8px; font-size: clamp(17px, 1.4vw, 20px); }
	.sb { margin-top: 6px; font-size: 14px; line-height: 1.45; color: var(--muted); }
	.hint { margin-top: var(--gap-m); font-size: 14px; color: var(--muted); }

	/* process: a build log. Six segments as a track (lime = now, ink rule = done), one panel below */
	.log { margin-top: 48px; border: 3px solid var(--ink); background: var(--card); box-shadow: 6px 6px 0.6px var(--hard); }
	.track { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); border-bottom: 3px solid var(--ink); }
	.seg {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 6px;
		min-width: 0;
		min-height: 64px;
		padding: 12px 14px 14px;
		border: 0;
		border-right: 1px solid var(--ink);
		background: transparent;
		color: var(--muted);
		text-align: left;
		font: inherit;
		cursor: var(--cur-pointer, pointer);
		box-shadow: inset 0 -5px 0.6px transparent;
		transition: background-color 0.15s, box-shadow 0.15s;
	}
	.seg:last-child { border-right: 0; }
	.seg .mono { font-size: 12px; font-weight: 700; }
	.st { font-size: 14px; font-weight: 700; line-height: 1.25; letter-spacing: -0.01em; }
	.seg:hover { color: var(--ink); box-shadow: inset 0 -5px 0.6px var(--muted-2); }
	.seg.done { color: var(--ink); box-shadow: inset 0 -5px 0.6px var(--ink); }
	.seg.on { background: var(--accent); color: var(--on-accent); box-shadow: none; }
	.seg:focus-visible { outline: 3px solid var(--ink); outline-offset: -6px; }
	.panel {
		display: grid;
		grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
		touch-action: pan-y;
		animation: step-in 0.24s cubic-bezier(0.16, 1, 0.3, 1);
	}
	@keyframes step-in { from { opacity: 0; transform: translateX(14px); } }
	.media { min-width: 0; border-right: 3px solid var(--ink); }
	.media .frame { display: block; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border: 0; }
	.media .frame img { display: block; width: 100%; height: 100%; object-fit: cover; user-select: none; }
	.text { display: flex; flex-direction: column; min-width: 0; padding: clamp(20px, 2.5vw, 36px); }
	.count { margin: 0 0 12px; }
	.text p:not(.count) { max-width: 52ch; margin-top: 12px; }
	.nav { display: flex; gap: 8px; margin-top: auto; padding-top: 24px; }
	.nav .btn-ghost:disabled { opacity: 0.35; cursor: var(--cur-no, not-allowed); background: transparent; color: var(--ink); }
	/* the arrows sit up top next to the step count on every screen (as on Chessica), so a long text or a
	   taller picture can't push them around */
	.text { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; align-content: start; column-gap: 12px; }
	.text > * { grid-column: 1 / -1; }
	.text > .count { grid-row: 1; grid-column: 1; margin: 0; }
	.text > .nav { grid-row: 1; grid-column: 2; margin: 0; padding: 0; }
	.text > .count + * { margin-top: 16px; }
	/* beside the text, the picture fills its whole cell instead of leaving a gap under it when the text is taller */
	.media { display: grid; }
	.media .frame { align-self: stretch; }
	.code {
		margin: 0;
		/* width set: the aspect-ratio on a full-height cell would otherwise make it wider than its column,
		   over the text next to it (tablets, where the text column is the taller one) */
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: 16 / 9;
		overflow: auto;
		padding: 14px 18px;
		border: 0;
		background: #0b0f06;
		color: var(--accent);
		font-family: var(--mono);
		font-size: clamp(10px, 0.8vw, 11.5px);
		line-height: 1.3;
	}
	.code:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }

	/* result */
	/* rows: 1 = free space + title (takes what the photo leaves), 2 = verdict, 3 = caption.
	   The photo spans rows 1–2 (subgrid), so title and verdict end exactly on its bottom edge. */
	.event { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 7fr); grid-template-rows: 1fr auto auto; column-gap: clamp(32px, 5vw, 72px); }
	.event figure { grid-column: 1; grid-row: 1 / 4; display: grid; grid-template-rows: subgrid; margin: 0; }
	.event .frame { grid-row: 1 / 3; align-self: stretch; aspect-ratio: 3 / 4; overflow: hidden; } /* 3:4 at least; taller if the text needs it (cropped, not stretched) */
	.event figcaption { grid-row: 3; }
	.event .frame img { display: block; width: 100%; height: 100%; object-fit: cover; }
	.event-head { grid-column: 2; grid-row: 1; align-self: end; padding-bottom: var(--gap-m, 40px); }
	.event :global(.status) { grid-column: 2; grid-row: 2; margin-top: 0; }
	@media (max-width: 1100px) {
		.sheet { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	@media (max-width: 767px) {
		.event { grid-template-columns: minmax(0, 1fr); grid-template-rows: none; }
		.event figure, .event-head, .event :global(.status) { grid-column: auto; grid-row: auto; }
		.event figure { display: block; }
		.event-head { padding-bottom: 0; }
		.sheet { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		/* phone: the track keeps only the numbers, the title is in the panel */
		.log { margin-top: 40px; }
		.seg { align-items: center; min-height: 48px; padding: 12px 4px; }
		.st { display: none; }
		.panel { grid-template-columns: minmax(0, 1fr); }
		.media { border-right: 0; border-bottom: 3px solid var(--ink); }
		.event { gap: 40px; }
	}
	/* tablets held upright: the picture across the whole width, the text under it (as on a phone), instead of
	   a narrow picture beside a tall text */
	@media (orientation: portrait) and (min-width: 768px) and (max-width: 1100px) {
		.panel { grid-template-columns: minmax(0, 1fr); }
		.media { border-right: 0; border-bottom: 3px solid var(--ink); }
	}
	/* tablets held sideways: the five screenshots in one row, as on the desktop, instead of three over two */
	@media (hover: none) and (orientation: landscape) and (min-width: 900px) and (max-height: 1050px) {
		.sheet { grid-template-columns: repeat(5, minmax(0, 1fr)); }
	}
	@media (prefers-reduced-motion: reduce) {
		.seg { transition: none; }
		.panel { animation: none; }
	}
</style>
