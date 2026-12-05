<script>
	import '$lib/components/case/case.css';
	import { base } from '$app/paths';
	import { knobClick } from '$lib/sfx.js';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/case-linkedindigestion.js';
	import CasePlateHead from '$lib/components/case/CasePlateHead.svelte';
	import CaseEnd from '$lib/components/case/CaseEnd.svelte';
	import { openViewer } from '$lib/components/case/viewer.svelte.js';

	const c = $derived(pick(copy));
	const ex = $derived(c.exhibit);
	const img = (/** @type {string} */ f) => `${base}/img/case-linkedindigestion/${f}`;

	/** buzzword decoder: one term open at a time (OUTPERFORM to start, like the app screenshot) */
	let open = $state(1);
	/** @param {number} i */
	function toggle(i) {
		knobClick();
		open = open === i ? -1 : i;
	}

	/** the score bar fills once it scrolls into view (reduced motion: the global rule makes it instant) */
	let filled = $state(false);
	/** @param {HTMLElement} node */
	function reveal(node) {
		const io = new IntersectionObserver(
			(es) => {
				if (es.some((e) => e.isIntersecting)) {
					filled = true;
					io.disconnect();
				}
			},
			{ threshold: 0.4 }
		);
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}

	/* the page reads like a deck: every section is a slide with a visible number out of the total */
	const SLIDES = 2;
	const pad2 = (/** @type {number} */ n) => String(n).padStart(2, '0');
	const slideName = (/** @type {string} */ label) => label.replace(/^\s*\d{2}\s*[-—–]\s*/, '');
</script>

<svelte:head>
	<title>{c.meta} – Emir Ak</title>
	<meta property="og:title" content="{c.meta} – Emir Ak" />
	<link rel="preload" as="image" href={img('app.jpg')} />
</svelte:head>

<article class="case editorial li">
	<CasePlateHead title="LinkedIndigestion" lines={['Linked', 'Indigestion']} intro={c.intro} label={c.brief.label} contribution={c.brief.contribution} facts={c.facts} team={c.team} partners={[c.partners[0]]} imgDir="case-linkedindigestion" heroRatio={2400 / 1500} specs={c.facts.slice(2)} partnerLabel={c.brief.workshop} heroWidth="78%">
		{#snippet hero()}
			<!-- the app, in a browser frame -->
			<figure>
				<div class="win">
					<div class="bar mono" aria-hidden="true"><i></i><i></i><i class="on"></i><span>{c.shot.bar}</span></div>
					<button class="image-open" type="button" aria-label="{c.design.zoom}: {c.design.shotCaption}" onclick={(e) => openViewer([{ src: img('app.jpg'), alt: c.shot.alt, cap: c.design.shotCaption }], 0, e.currentTarget)}><img src={img('app.jpg')} alt={c.shot.alt} width="2400" height="1428" fetchpriority="high" /></button>
				</div>
				<figcaption class="mono cs-cap">{c.shot.cap}</figcaption>
			</figure>
		{/snippet}
	</CasePlateHead>

	<!-- Every section is a slide: a visible "01 / 02" kicker (case.css), one statement, one visual.
	     The sr-only label feeds the shared section index (CaseNav). -->
	{#snippet heading(label, title, id)}
		<p class="slide-no mono" aria-hidden="true"><span class="n">{label.slice(0, 2)}</span> / {pad2(SLIDES)}<span class="name">{slideName(label)}</span></p>
		<span class="cs-label sr-only">{label}</span>
		<h2 class="display t-h2" id={id}>{title}</h2>
	{/snippet}
	<!-- what each part of the exhibit is: a numbered pin with the app feature behind it (shown, not listed) -->
	{#snippet pin(i)}
		<p class="pin"><span class="pn mono">{i + 1}</span><span class="pt"><strong>{c.does[i][0]}.</strong> {c.does[i][1]}</span></p>
	{/snippet}

	<!-- Exhibit A: one real post, with a working decoder -->
	<section class="cs-sec" id="exhibit" aria-labelledby="exhibit-title">
		{@render heading(c.exLabel, c.exTitle, 'exhibit-title')}
		<!-- one reading order: the post (a card stuck on the sheet), a block arrow, what it really says (the lime slab),
		     then score and decoder underneath. No platform branding: the post card is drawn from plain shapes. -->
		<div class="exhibit">
			<div class="main">
				<div class="post hatch">
					<div class="who" aria-hidden="true"><span class="ava"></span><span class="lines"><i></i><i></i></span></div>
					<div class="t-meta">{c.exIn}</div>
					<p class="quote" lang="en">{ex.quote}</p>
					<p class="rest">{c.exInRest}</p>
				</div>
				<svg class="arrow" viewBox="0 0 64 48" aria-hidden="true"><path d="M0 14H36V0L64 24L36 48V34H0Z" /></svg>
				<div class="slab hatch">
					<div class="t-meta">{c.exOut}</div>
					{@render pin(0)}
					<p class="trans" lang="en">{ex.out}</p>
					<div class="diag">
						<div class="t-meta">{c.exDiag}</div>
						{@render pin(2)}
						<p class="dtext" lang="en">{ex.diagnosis}</p>
					</div>
				</div>
			</div>
			<div class="details">
				<div class="score">
					<div class="t-meta">{c.exScore}</div>
					{@render pin(3)}
					<div class="pct"><data value={ex.score}>{ex.score}</data>%</div>
					<!-- ten blocks, filled one after another once they scroll into view -->
					<div class="segs" use:reveal role="img" aria-label="{c.exScore}: {ex.score}%">
						{#each { length: 10 } as _, k (k)}
							<span class="seg"><span class="f" style="width:{filled ? Math.max(0, Math.min(1, (ex.score - k * 10) / 10)) * 100 : 0}%; transition-delay:{k * 70}ms"></span></span>
						{/each}
					</div>
				</div>
				<div class="decoder">
					<div class="t-meta"><span class="h-mouse">{c.exBuzz}</span><span class="h-touch">{c.exBuzzTouch}</span></div>
					{@render pin(1)}
					<div class="terms" lang="en">
						{#each ex.buzz as [w], i (w)}
							<button type="button" class="term" class:on={open === i} aria-pressed={open === i} data-sfx="off" onclick={() => toggle(i)}>{w}</button>
						{/each}
					</div>
					<p class="def" lang="en" aria-live="polite">{open >= 0 ? ex.buzz[open][1] : ''}</p>
				</div>
			</div>
		</div>
		<p class="small-label note">{c.exNote}</p>
	</section>

	<!-- Where it was built, then my part. -->
	<section class="cs-sec" id="process" aria-labelledby="process-title">
		{@render heading(c.processLabel, c.processTitle, 'process-title')}
		<div class="phases">
			{#each c.processText as text, i (text)}
				<div class:mine={i === 1}><p>{text}</p></div>
			{/each}
		</div>
	</section>

	<CaseEnd slug="linkedindigestion" />
</article>

<style>

	/* app screenshot in a window frame */
	.win { border: 3px solid var(--ink); background: #fff; box-shadow: 6px 6px 0.6px var(--hard); }
	.bar { height: 32px; padding: 0 14px; display: flex; align-items: center; gap: 8px; border-bottom: 1px solid var(--ink); background: var(--card); font-size: 11px; white-space: nowrap; overflow: hidden; }
	.bar i { flex: none; width: 10px; height: 10px; border: 1px solid var(--ink); }
	.bar i.on { background: var(--accent); }
	.bar span { margin-left: 12px; color: var(--muted); }
	.win .image-open { border: 0; background: none; }
	.image-open img { display: block; width: 100%; height: auto; }

	/* pins: which app feature each part of the exhibit is, numbered in reading order of the app */
	.pin { display: flex; align-items: baseline; gap: 10px; margin: 10px 0 0; max-width: 46ch; font-size: 14px; line-height: 1.45; }
	/* feature pins are annotations, not section numbers: hollow square, single digit
	   (the section kicker is a filled box with "01", so the two never read alike) */
	.pn { flex: none; align-self: flex-start; display: inline-grid; place-items: center; width: 18px; height: 18px; margin-top: 1px; border: 1.5px solid currentColor; font-size: 11px; font-weight: 700; line-height: 1; }
	.pt strong { font-weight: 750; }

	/* exhibit: shapes carry it. A tilted post card, a block arrow, the lime slab as the one loud thing,
	   then a segment meter and the buzzword tags. Everything on tokens: light, dark and game themes follow. */
	.exhibit { margin-top: var(--head-gap); }
	.main { display: grid; grid-template-columns: minmax(0, 4.4fr) auto minmax(0, 7fr); align-items: center; column-gap: clamp(16px, 2vw, 32px); }

	/* the post: a card stuck on the sheet, slightly crooked */
	.post { position: relative; z-index: 1; padding: clamp(20px, 2vw, 28px); background: var(--card); border: 3px solid var(--ink); --hatch-o: 6px; transform: rotate(-2deg); }
	.who { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
	.ava { flex: none; width: 40px; height: 40px; background: var(--ink); }
	.lines { display: grid; gap: 6px; width: 50%; }
	.lines i { display: block; height: 8px; background: var(--muted-2); opacity: 0.5; }
	.lines i + i { width: 60%; }
	.quote { margin: 10px 0 0; font-size: clamp(22px, 1.9vw, 28px); line-height: 1.15; font-weight: 750; letter-spacing: -0.02em; text-wrap: balance; }
	.rest { margin: 12px 0 0; font-size: 14px; line-height: 1.5; color: var(--muted); }

	/* the block arrow, drawn like the logo's diagonals: solid ink */
	.arrow { width: clamp(44px, 4.4vw, 64px); max-width: none; height: auto; fill: var(--ink); }

	/* the slab: what the post really says, the focal point */
	.slab { padding: clamp(24px, 3vw, 44px); background: var(--accent); color: var(--on-accent); border: 3px solid var(--black); }
	.slab .t-meta { color: var(--on-accent); opacity: 0.75; }
	.trans { margin: 12px 0 0; max-width: 34ch; font-size: clamp(22px, 2.2vw, 32px); line-height: 1.3; font-weight: 650; letter-spacing: -0.015em; text-wrap: pretty; }
	.diag { margin-top: clamp(24px, 2.6vw, 36px); padding-top: 16px; border-top: 2px solid var(--black); }
	.dtext { margin: 6px 0 0; max-width: 56ch; font-size: clamp(15px, 1.15vw, 17px); line-height: 1.5; }

	/* details: score blocks left, buzzword tags right */
	.details { display: grid; grid-template-columns: minmax(0, 4.4fr) minmax(0, 7fr); column-gap: clamp(40px, 5vw, 96px); margin-top: clamp(56px, 6vw, 88px); }
	.pct { margin-top: 8px; font-size: clamp(56px, 5vw, 72px); line-height: 0.85; font-weight: 900; font-stretch: 125%; letter-spacing: -0.05em; font-variant-numeric: tabular-nums; }
	.segs { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 4px; margin-top: 16px; }
	.seg { height: 28px; border: 2px solid var(--ink); background: var(--card); }
	.f { display: block; height: 100%; background: var(--accent); transition: width 0.18s linear; }
	.terms { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 14px; }
	.term { min-height: 44px; padding: 0 14px; border: 2px solid var(--ink); background: var(--card); color: var(--ink); box-shadow: 3px 3px 0.6px var(--hard); font-family: var(--mono); font-size: 13px; font-weight: 700; letter-spacing: 0.06em; cursor: var(--cur-pointer, pointer); touch-action: manipulation; transition: transform 0.12s, box-shadow 0.12s; }
	.term:hover { transform: translate(-1px, -1px); box-shadow: 4px 4px 0.6px var(--hard); }
	.term:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0.6px var(--hard); }
	.term:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
	.term.on { background: var(--accent); color: var(--on-accent); border-color: var(--black); }
	.def { min-height: 3em; margin: 18px 0 0; max-width: 52ch; font-size: clamp(16px, 1.25vw, 18px); line-height: 1.5; }
	/* the note stays in the score column of .details (4.4 of 11.4 parts, minus the column gap) */
	.note { margin: 20px 0 0; max-width: calc((100% - clamp(40px, 5vw, 96px)) * 4.4 / 11.4); }
	.h-touch { display: none; }
	@media (hover: none) {
		.h-mouse { display: none; }
		.h-touch { display: inline; }
	}

	/* role & process: where it was built, then my part on a lime rule, both at lead size */
	.phases { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(32px, 5vw, 72px); margin-top: var(--gap-m); }
	.phases > div { padding-top: 24px; border-top: 3px solid var(--ink); }
	.phases .mine { border-top-color: var(--accent); box-shadow: 0 -3px 0.6px var(--accent); }
	.phases p { margin: 0; max-width: 46ch; font-size: clamp(18px, 1.5vw, 21px); line-height: 1.55; }

	/* tablets held sideways: the exhibit tighter (slab, translation, the gap to the details), so it fits the screen */
	@media (hover: none) and (orientation: landscape) and (min-width: 900px) and (max-height: 1050px) {
		.slab { padding: 24px 28px; }
		.main { grid-template-columns: minmax(0, 3.6fr) auto minmax(0, 8fr); }
		.trans { max-width: 46ch; font-size: 21px; }
		.diag { margin-top: 20px; }
		.details { margin-top: 36px; }
		.pct { font-size: 52px; }
	}
	@media (max-width: 1000px) {
		.phases { column-gap: 32px; }
	}
	@media (max-width: 767px) {
		.phases { grid-template-columns: minmax(0, 1fr); }
		.phases { gap: 24px; }
		/* stacked: card, arrow pointing down, slab */
		.main, .details { grid-template-columns: minmax(0, 1fr); row-gap: 20px; }
		.note { max-width: 90ch; }
		.details { row-gap: 48px; }
		.arrow { justify-self: center; rotate: 90deg; }
	}
</style>
