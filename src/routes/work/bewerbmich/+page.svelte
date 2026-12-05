<script>
	import { tick } from 'svelte';
	import '$lib/components/case/case.css';
	import { base } from '$app/paths';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/case-bewerbmich.js';
	import CasePlateHead from '$lib/components/case/CasePlateHead.svelte';
	import CaseEnd from '$lib/components/case/CaseEnd.svelte';
	import { inView } from '$lib/components/case/inView.js';
	import Affinity from '$lib/components/case-bewerbmich/Affinity.svelte';
	import { openViewer } from '$lib/components/case/viewer.svelte.js';
	import { slideClick } from '$lib/sfx.js';
	import { reducedMotion } from '$lib/theme.svelte.js';

	const c = $derived(pick(copy));
	const img = (/** @type {string} */ f) => `${base}/img/case-bewerbmich/${f}`;
	/** @param {string} file @param {string} alt @param {string} cap @param {HTMLElement} from */
	const zoom = (file, alt, cap, from) => openViewer([{ src: img(file), alt, cap }], 0, from);

	/* the page reads like a deck: every section is a slide with a visible number out of the total */
	const SLIDES = 7;
	const pad2 = (/** @type {number} */ n) => String(n).padStart(2, '0');
	const slideName = (/** @type {string} */ label) => label.replace(/^\s*\d{2}\s*[-—–]\s*/, '');

	/* slide 04: the prototype, one screen at a time in a browser frame */
	let si = $state(0);
	const shot = $derived(c.shots[si]);
	const gallery = $derived(c.shots.map((s) => ({ src: img(s.img), alt: s.alt, cap: s.title })));
	/** @param {number} i */
	function pickShot(i) {
		const to = Math.max(0, Math.min(c.shots.length - 1, i));
		if (to === si) return;
		slideClick();
		si = to;
		// phones: the tab row scrolls sideways, keep the current screen in view (without moving the page)
		tick().then(() => {
			const el = document.getElementById(`shot-${to}`);
			const row = el?.closest('.stabs');
			if (!el || !(row instanceof HTMLElement)) return;
			const l = el.offsetLeft, rr = l + el.offsetWidth;
			if (l < row.scrollLeft || rr > row.scrollLeft + row.clientWidth) row.scrollTo({ left: l - 16, behavior: reducedMotion() ? 'auto' : 'smooth' });
		});
	}
	/** ← → between the screens, focus follows */
	function shotKeys(/** @type {KeyboardEvent} */ e) {
		const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		if (!d) return;
		e.preventDefault();
		pickShot(si + d);
		/** @type {HTMLElement | null} */ (document.getElementById(`shot-${si}`))?.focus();
	}
</script>

<svelte:head>
	<title>{c.meta} – Emir Ak</title>
	<meta property="og:title" content="{c.meta} – Emir Ak" />
	<link rel="preload" as="image" href={img('output.jpg')} />
</svelte:head>

<article class="case editorial bm">
	<CasePlateHead title="Master Research Thesis" intro={c.intro} label={c.brief.label} contribution={c.brief.contribution} facts={c.facts} team={c.team} partners={c.partners} imgDir="case-bewerbmich" specs={c.facts.slice(2)} partnerLabel={c.brief.programme} heroWidth="56%" wrapMobile>
		{#snippet hero()}
			<figure>
				<button class="photo image-open" type="button" aria-label="{c.design.zoom}: {c.design.outputCaption}" onclick={(e) => zoom('output.jpg', c.output.alt, c.design.outputCaption, e.currentTarget)}><img src={img('output.jpg')} alt={c.output.alt} width="1570" height="1344" fetchpriority="high" /></button>
				<figcaption class="mono cs-cap">{c.output.cap}</figcaption>
			</figure>
		{/snippet}
	</CasePlateHead>

	<!-- Every section is a slide: a visible "01 / 06" kicker (case.css), one statement, one visual.
	     The sr-only label feeds the shared section index (CaseNav). -->
	{#snippet slideNo(label)}
		<p class="slide-no mono" aria-hidden="true"><span class="n">{label.slice(0, 2)}</span> / {pad2(SLIDES)}<span class="name">{slideName(label)}</span></p>
		<span class="cs-label sr-only">{label}</span>
	{/snippet}
	{#snippet heading(label, title, id)}
		{@render slideNo(label)}
		<h2 class="display t-h2" id={id}>{title}</h2>
	{/snippet}

	<!-- 01 · research: the hypothesis as the statement, then the fieldwork in order -->
	<section class="cs-sec" id="research" aria-labelledby="research-title">
		{@render heading(c.researchLabel, c.researchTitle, 'research-title')}
		<p class="lead">{c.researchText}</p>
		<figure class="hypo">
			<p class="small-label">{c.hypoLabel}</p>
			<blockquote><p class="cs-statement long">{c.hypo}</p></blockquote>
		</figure>
		<ol class="timeline">
			{#each c.timeline as [d, t, x], i (d)}
				<li class:last={i === c.timeline.length - 1}>
					<time class="small-label">{d}</time>
					<div><h3>{t}</h3><p>{x}</p></div>
				</li>
			{/each}
		</ol>
	</section>

	<!-- 02 · the finding: where it breaks, large; then the notes behind it in the affinity diagram -->
	<section class="cs-sec" id="finding" aria-labelledby="finding-title">
		{@render slideNo(c.findingSlide)}
		<p class="small-label">{c.findingLabel}</p>
		<h2 class="cs-statement long" id="finding-title">{c.finding}</h2>
		<div class="finding">
			<p class="first">{c.findingText}</p>
			<div>
				<p class="small-label field-label">{c.fieldLabel}</p>
				<p class="field">{c.field}</p>
			</div>
		</div>
		<!-- the affinity diagram, readable: pick a group, read its notes -->
		<div class="aff">
			<h3>{c.affinity.title}</h3>
			<p class="lead">{c.affinity.intro}</p>
			<div class="aff-box">
				<Affinity t={{ ...c.affinity, fullHref: img('affinity.jpg') }} crit={c.crit} />
			</div>
		</div>
	</section>

	<!-- 03 · the five rules as a reference list: code, plain rule, the thesis term -->
	<section class="cs-sec" id="rules" aria-labelledby="rules-title">
		{@render heading(c.critLabel, c.critTitle, 'rules-title')}
		<dl class="crit">
			{#each c.crit as [n, t, d, term] (n)}
				<div>
					<dt><code>{n}</code><span class="small-label">{c.termLabel} {term}</span></dt>
					<dd><h3>{t}</h3><p>{d}</p></dd>
				</div>
			{/each}
		</dl>
		<div class="boundary">
			<p class="small-label">{c.boundaryLabel}</p>
			<p>{c.boundary}</p>
		</div>
	</section>

	<!-- 04 · the prototype: pick a screen, it fills a browser frame, the rule it carries beside it -->
	<section class="cs-sec" id="prototype" aria-labelledby="proto-title">
		{@render heading(c.protoLabel, c.protoTitle, 'proto-title')}
		<p class="lead">{c.protoText}</p>
		<div class="viewer" role="group" aria-label={c.design.screens}>
			<ol class="stabs">
				{#each c.shots as s, i (s.img)}
					<li><button data-sfx="off" type="button" id="shot-{i}" class="stab" class:on={i === si} aria-pressed={i === si} onclick={() => pickShot(i)} onkeydown={shotKeys}><span class="k mono">{pad2(i + 1)}</span><span class="tt">{s.title}</span></button></li>
				{/each}
			</ol>
			<div class="sstage">
				<figure class="win">
					<div class="bar mono" aria-hidden="true"><i></i><i></i><i class="on"></i><span>BewerbMich</span></div>
					<button class="image-open" type="button" aria-label="{c.design.zoom}: {shot.title}" onclick={(e) => openViewer(gallery, si, e.currentTarget)}><img src={img(shot.img)} alt={shot.alt} /></button>
				</figure>
				<div class="stext" aria-live="polite">
					<p class="small-label">{pad2(si + 1)} / {pad2(c.shots.length)}</p>
					<p class="tag mono">{shot.tag}</p>
					<h3>{shot.title}</h3>
					<p>{shot.text}</p>
					<div class="snav">
						<button data-sfx="off" type="button" class="btn-ghost" aria-label={c.design.screenPrev} disabled={si === 0} onclick={() => pickShot(si - 1)}>←</button>
						<button data-sfx="off" type="button" class="btn-ghost" aria-label={c.design.screenNext} disabled={si === c.shots.length - 1} onclick={() => pickShot(si + 1)}>→</button>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- 05 · the result: the numbers, what held and what broke as a test report, what it means as the statement -->
	<section class="cs-sec" id="result" aria-labelledby="result-title">
		{@render heading(c.resultLabel, c.resultTitle, 'result-title')}
		<p class="lead">{c.resultText}</p>
		<div class="numbers">
			<!-- the outcome per person, not as a fraction: three squares, one per participant, lit for each who did it -->
			{#each c.numbers as [k, label, head, detail] (label)}
				<div>
					<p class="tally"><span class="pips" aria-hidden="true">{#each { length: 3 } as _, j (j)}<span class="pip" class:on={j < Number(k)}></span>{/each}</span><span class="who mono">{label}</span></p>
					<h3 class="t-h3">{head}</h3>
					{#if detail}<p>{detail}</p>{/if}
				</div>
			{/each}
		</div>
		<ul class="status">
			{#each c.cols.slice(0, 2) as [label, description], i (label)}
				<li class={i === 0 ? 'ok' : 'part'}>
					<span class="lamp" aria-hidden="true"></span>
					<h3>{label}</h3>
					<p>{description}</p>
				</li>
			{/each}
		</ul>
		<figure class="cs-band" use:inView>
			<div class="band">
				<p class="tag">{c.cols[2][0]}</p>
				<blockquote><p>{c.cols[2][1]}</p></blockquote>
			</div>
		</figure>
	</section>

	<!-- 06 · the assessment: the grade stamps down beside four verbatim quotes (one per criterion),
	     then what the readers still miss, as a test report with the lamps off -->
	<section class="cs-sec" id="verdict" aria-labelledby="verdict-title">
		{@render heading(c.verdictSlide, c.verdictTitle, 'verdict-title')}
		<div class="verdict">
			<div class="grade hatch" use:inView>
				<p class="small-label">{c.grade.label}</p>
				<p class="mark">{c.grade.mark}</p>
				<p class="small-label">{c.grade.scale}</p>
				<p class="letter"><span class="b">{c.grade.letter}</span><span class="mono" lang="en">{c.grade.letterNote}</span></p>
			</div>
			<ul class="quotes">
				{#each c.quotes as [k, q] (k)}
					<li>
						<p class="small-label">{k}</p>
						<blockquote lang="en"><p>“{q}”</p></blockquote>
					</li>
				{/each}
			</ul>
		</div>
		<p class="small-label open-label">{c.openLabel}</p>
		<ul class="status open-list">
			{#each c.open as [label, description] (label)}
				<li class="open">
					<span class="lamp" aria-hidden="true"></span>
					<h3>{label}</h3>
					<p>{description}</p>
				</li>
			{/each}
		</ul>
		<p class="small-label source">{c.source}</p>
	</section>

	<!-- 07 · part 2: the thesis as a document card, then what the design thesis does next -->
	<section class="cs-sec" id="next" aria-labelledby="next-title">
		{@render heading(c.nextSlide, c.nextTitle, 'next-title')}
		<div class="next-part">
			<div class="thesis hatch">
				<p class="small-label"><span>{c.thesis.k}</span><span>{c.thesis.part}</span></p>
				<p class="th-title" lang="en">{c.thesis.title}</p>
				<dl>
					{#each c.thesis.rows as [k, v] (k)}<div><dt class="small-label">{k}</dt><dd>{v}</dd></div>{/each}
				</dl>
			</div>
			<div>
				<p class="small-label">{c.nextLabel}</p>
				<ul>
					{#each c.nextList as t (t)}<li>{t}</li>{/each}
				</ul>
			</div>
		</div>
	</section>

	<CaseEnd slug="bewerbmich" />
</article>

<style>
	.photo { aspect-ratio: 4 / 3; }
	.photo img { object-position: top; }
	dl, dd { margin: 0; padding: 0; }

	/* 01 research: the hypothesis as the big sentence, then the timeline */
	.hypo { margin: var(--gap-m) 0 0; }
	.hypo .small-label { margin: 0; }
	.hypo blockquote { margin: 18px 0 0; }
	.timeline { margin-top: var(--gap-l); border-top: 3px solid var(--ink); }
	.timeline li { display: grid; grid-template-columns: minmax(140px, 0.45fr) minmax(0, 1.55fr); gap: 32px; padding: 20px 0; border-bottom: 1px solid var(--ink); }
	.timeline time { margin: 4px 0 0; }
	.timeline p { margin-top: 6px; max-width: 62ch; }
	.timeline .last h3 { display: inline; background: var(--accent); color: var(--on-accent); padding-inline: 4px; }
	/* 02 finding: the sentence is the slide title; text and fieldwork beside each other under it */
	#finding .cs-statement { margin-top: 16px; }
	.finding { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(40px, 6vw, 88px); margin-top: var(--gap-m); padding-top: 28px; border-top: 3px solid var(--ink); }
	.first { margin-top: 0; max-width: 55ch; font-size: clamp(18px, 1.5vw, 21px); }
	.field-label { margin: 0; }
	.field { margin-top: 8px; max-width: 55ch; font-size: 15px; color: var(--muted); }
	.aff { margin-top: var(--gap-l); }
	.aff-box { margin-top: 40px; }

	/* the five rules */
	.crit { margin-top: 40px; border-top: 3px solid var(--ink); }
	.crit > div { display: grid; grid-template-columns: minmax(180px, 0.45fr) minmax(0, 1.55fr); gap: 32px; padding: 24px 0; border-bottom: 1px solid var(--ink); }
	.crit dt { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }
	.crit code { padding: 4px 8px; background: var(--accent); color: var(--on-accent); font: 600 15px / 1.2 var(--mono); }
	.crit dt .small-label { margin: 0; }
	.crit p { margin-top: 8px; max-width: 62ch; }
	.boundary { margin-top: 40px; padding: 24px 28px; background: var(--paper); border-left: 5px solid var(--ink); }
	.boundary .small-label { margin: 0; }
	.boundary p:not(.small-label) { margin-top: 8px; max-width: 70ch; }

	/* 04 prototype: six tabs, one screen in a browser frame (whole screen, never cropped), the rule beside it */
	.viewer { margin-top: var(--gap-m); }
	.stabs { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); border: 3px solid var(--ink); border-bottom: 0; }
	.stabs li + li { border-left: 1px solid var(--ink); }
	.stab { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; width: 100%; height: 100%; min-height: 72px; padding: 14px 16px; border: 0; background: transparent; color: var(--ink); text-align: left; cursor: var(--cur-pointer, pointer); transition: background-color 0.15s, color 0.15s; }
	.stab .k { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: var(--muted); }
	.stab .tt { font-size: 15px; font-weight: 750; line-height: 1.25; }
	.stab:hover { background: var(--paper); }
	.stab.on { background: var(--accent); color: var(--on-accent); }
	.stab.on .k { color: inherit; }
	.stab:focus-visible { outline: 3px solid var(--ink); outline-offset: -6px; }
	.sstage { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); border: 3px solid var(--ink); }
	.win { margin: 0; border-right: 3px solid var(--ink); background: #fff; }
	.bar { height: 32px; padding: 0 14px; display: flex; align-items: center; gap: 8px; border-bottom: 1px solid var(--ink); background: var(--card); font-size: 11px; white-space: nowrap; overflow: hidden; }
	.bar i { flex: none; width: 10px; height: 10px; border: 1px solid var(--ink); }
	.bar i.on { background: var(--accent); }
	.bar span { margin-left: 12px; color: var(--muted); }
	.win .image-open { aspect-ratio: 16 / 11; background: #fff; }
	.win .image-open img { display: block; width: 100%; height: 100%; object-fit: contain; }
	.stext { display: flex; flex-direction: column; min-width: 0; padding: clamp(22px, 2.6vw, 40px); }
	.stext .small-label { margin: 0; }
	.tag { margin: 14px 0 0; display: inline-block; align-self: flex-start; padding: 3px 7px 2px; background: var(--ink); color: var(--paper); font-size: 11px; font-weight: 700; letter-spacing: 0.06em; }
	.stext h3 { margin-top: 14px; font-size: clamp(24px, 2.4vw, 34px); }
	.stext p:not(.small-label, .tag) { max-width: 44ch; }
	.snav { display: flex; gap: 8px; margin-top: auto; padding-top: 24px; }
	/* the arrows sit up top next to the count on every screen (as on Chessica), so a long text can't push them around */
	.stext { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; align-content: start; column-gap: 12px; }
	.stext > * { grid-column: 1 / -1; }
	.stext > .small-label { grid-row: 1; grid-column: 1; }
	.stext > .snav { grid-row: 1; grid-column: 2; margin: 0; padding: 0; }
	.stext > .tag { justify-self: start; margin-top: 16px; }

	/* result */
	/* 05 result */
	.numbers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: var(--gap-m); border-top: 3px solid var(--ink); }
	.numbers > div { padding: 24px 32px 28px; }
	.numbers > div:first-child { padding-left: 0; }
	.numbers > div:last-child { padding-right: 0; }
	.numbers > div + div { border-left: 1px solid var(--ink); }
	/* one square per participant (the lamps of the test report below, a size up): lime = did it */
	.tally { display: flex; align-items: center; gap: 14px; margin: 0; }
	.pips { display: flex; gap: 6px; }
	.pip { width: 26px; height: 26px; border: 3px solid var(--ink); background: var(--card); }
	.pip.on { background: var(--accent); }
	.who { font-size: 12px; font-weight: 700; letter-spacing: 0.08em; }
	.numbers h3 { margin: 20px 0 0; max-width: 24ch; }
	.numbers h3 + p { margin-top: 8px; max-width: 32ch; color: var(--muted); }
	/* 06 verdict: the grade card (static emphasis: hatch, no hard shadow) stamps down beside the quotes */
	.verdict { display: grid; grid-template-columns: minmax(0, 320px) minmax(0, 1fr); gap: clamp(40px, 6vw, 96px); align-items: start; margin-top: var(--gap-m); }
	.grade { padding: clamp(20px, 2vw, 28px); border: 3px solid var(--ink); background: var(--accent); color: var(--on-accent); --hatch-o: 6px; transform: rotate(-2deg); position: sticky; top: 120px; }
	/* the card stays beside the quotes while they scroll past (desktop only, see the 1000px query) */
	.grade .small-label { margin: 0; color: var(--on-accent); }
	.mark { margin: 4px 0 6px; font-size: clamp(112px, 11vw, 168px); font-weight: 850; line-height: 0.9; letter-spacing: -0.05em; font-variant-numeric: tabular-nums; }
	.letter { display: flex; align-items: flex-start; gap: 12px; margin: 18px 0 0; padding-top: 14px; border-top: 1px solid currentColor; }
	.letter .b { flex: none; display: grid; place-items: center; width: 34px; height: 34px; border: 3px solid currentColor; font-size: 20px; font-weight: 800; line-height: 1; }
	.letter .mono { font-size: 12px; line-height: 1.45; }
	/* .armed / .in are set at runtime by the in-view action: :global keeps Svelte from dropping them */
	.grade:global(.armed) { opacity: 0; }
	.grade:global(.armed.in) { opacity: 1; animation: stamp 0.45s cubic-bezier(0.2, 1.5, 0.5, 1) both; }
	@keyframes stamp {
		from { opacity: 0; transform: rotate(-10deg) scale(1.5); }
		40% { opacity: 1; }
		to { transform: rotate(-2deg); }
	}
	.quotes { border-top: 3px solid var(--ink); }
	.quotes li { padding: 20px 0 24px; border-bottom: 1px solid var(--ink); }
	.quotes .small-label { margin: 0; }
	.quotes blockquote { margin: 10px 0 0; }
	.quotes blockquote p { max-width: 34ch; font-size: clamp(21px, 2vw, 30px); font-weight: 650; line-height: 1.22; letter-spacing: -0.015em; text-wrap: balance; }
	.open-label { margin: var(--gap-l) 0 0; }
	.open-list { margin-top: 12px; }
	.source { margin: 32px 0 0; padding-top: 16px; border-top: 1px solid var(--ink); }
	/* 07 part 2: the thesis as a document card beside the list of what comes next */
	.next-part { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(40px, 6vw, 88px); margin-top: var(--gap-m); }
	.thesis { padding: clamp(24px, 3vw, 40px); border: 3px solid var(--ink); --hatch-o: 6px; }
	.thesis .small-label { display: flex; justify-content: space-between; gap: 16px; }
	.th-title { margin: 0; font-size: clamp(22px, 2.2vw, 30px); font-weight: 700; letter-spacing: -0.02em; line-height: 1.25; }
	.thesis dl { margin-top: 24px; border-top: 1px solid var(--ink); }
	.thesis dl > div { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); gap: 16px; padding: 10px 0; border-bottom: 1px solid var(--ink); }
	.thesis dt { margin: 0; }
	.thesis dd { font: 500 13px / 1.5 var(--mono); }
	.next-part ul { margin-top: 16px; }
	.next-part li { padding: 12px 0 12px 18px; border-top: 1px solid var(--ink); font-size: 16px; line-height: 1.5; position: relative; }
	.next-part li::before { content: '→'; position: absolute; left: 0; }

	@media (max-width: 1000px) {
		.numbers > div { padding-inline: 20px; }
		.next-part, .verdict { grid-template-columns: minmax(0, 1fr); }
		.grade { max-width: 320px; position: static; }
		.stabs { grid-template-columns: repeat(6, minmax(150px, 1fr)); overflow-x: auto; scrollbar-width: none; }
		.sstage { grid-template-columns: minmax(0, 1fr); }
		.win { border-right: 0; border-bottom: 3px solid var(--ink); }
	}
	@media (max-width: 767px) {
		.timeline li, .crit > div { grid-template-columns: minmax(0, 1fr); gap: 8px; }
		.crit dt { flex-direction: row; align-items: center; flex-wrap: wrap; }
		.finding, .numbers { grid-template-columns: minmax(0, 1fr); }
		.finding { gap: 24px; }
		.stab { min-height: 64px; padding: 12px 14px; }
		.numbers > div, .numbers > div:first-child, .numbers > div:last-child { padding: 20px 0; }
		.numbers > div + div { border-left: 0; border-top: 1px solid var(--ink); }
		.aff { margin-top: 64px; }
		/* phones: the grade is simply there, no stamp-in */
		.grade:global(.armed), .grade:global(.armed.in) { opacity: 1; animation: none; }
	}
</style>
