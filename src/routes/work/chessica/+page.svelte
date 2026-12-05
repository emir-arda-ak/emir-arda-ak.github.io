<script>
	import { tick } from 'svelte';
	import '$lib/components/case/case.css';
	import { base } from '$app/paths';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/case-chessica.js';
	import CasePlateHead from '$lib/components/case/CasePlateHead.svelte';
	import CaseEnd from '$lib/components/case/CaseEnd.svelte';
	import { inView } from '$lib/components/case/inView.js';
	import { openViewer } from '$lib/components/case/viewer.svelte.js';
	import { slideClick } from '$lib/sfx.js';
	import { reducedMotion } from '$lib/theme.svelte.js';

	const c = $derived(pick(copy));
	const img = (/** @type {string} */ file) => `${base}/img/case-chessica/${file}`;
	/** Start the demo video quiet; the viewer can still turn it up. */
	const quiet = (/** @type {HTMLVideoElement} */ video) => { video.volume = 0.15; };

	/* the page reads like a deck: every section is a slide with a visible number out of the total */
	const SLIDES = 5;
	const pad2 = (/** @type {number} */ n) => String(n).padStart(2, '0');
	const slideName = (/** @type {string} */ label) => label.replace(/^\s*\d{2}\s*[-—–]\s*/, '');

	/* slide 01: the lesson as a click-through demo, one step at a time */
	let si = $state(0);
	/** @param {number} i */
	function go(i) {
		const to = Math.max(0, Math.min(c.lesson.length - 1, i));
		if (to === si) return;
		slideClick();
		si = to;
		// phones: the tab row scrolls sideways, keep the current step in view (without moving the page)
		tick().then(() => {
			const el = document.getElementById(`step-${to}`);
			const row = el?.closest('.tabs');
			if (!el || !(row instanceof HTMLElement)) return;
			const l = el.offsetLeft, r = l + el.offsetWidth;
			if (l < row.scrollLeft || r > row.scrollLeft + row.clientWidth) row.scrollTo({ left: l - 16, behavior: reducedMotion() ? 'auto' : 'smooth' });
		});
	}
	/** ← → between the steps, focus follows */
	function stepKeys(/** @type {KeyboardEvent} */ e) {
		const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		if (!d) return;
		e.preventDefault();
		go(si + d);
		/** @type {HTMLElement | null} */ (document.getElementById(`step-${si}`))?.focus();
	}
	const step = $derived(c.lesson[si]);
	/** the branches carry their own kicker: what happens when a move is wrong, when you ask for help */
	const branch = $derived(step.wrong ? c.responseLabels[0] : step.hot ? c.responseLabels[1] : '');
</script>

<svelte:head>
	<title>{c.meta} – Emir Ak</title>
	<meta property="og:title" content="{c.meta} – Emir Ak" />
	<link rel="preload" as="image" href={img('demo-poster.jpg')} />
</svelte:head>

<article class="case editorial ch">
	<CasePlateHead title="Chessica" intro={c.intro} label={c.brief.label} contribution={c.brief.contribution} facts={c.facts} team={c.team} partners={c.partners} imgDir="case-chessica" heroRatio={16 / 9} heroWidth="78%">
		{#snippet hero()}
			<figure class="demo">
				<div class="video">
					<!-- svelte-ignore a11y_media_has_caption -->
					<video src={img('demo.mp4')} poster={img('demo-poster.jpg')} controls playsinline preload="metadata" use:quiet aria-label={c.video.aria}></video>
				</div>
				<figcaption class="mono cs-cap">{c.video.cap}</figcaption>
			</figure>
		{/snippet}
	</CasePlateHead>

	<!-- Every section is a slide: a visible "01 / 05" kicker, one statement, one visual. The sr-only label
	     feeds the shared section index (CaseNav). -->
	{#snippet heading(label, title, id)}
		<p class="slide-no mono" aria-hidden="true"><span class="n">{label.slice(0, 2)}</span> / {pad2(SLIDES)}<span class="name">{slideName(label)}</span></p>
		<span class="cs-label sr-only">{label}</span>
		<h2 class="display t-h2" id={id}>{title}</h2>
	{/snippet}

	<!-- 01 · the lesson as a demo: pick a step, the stage shows what Chessica does -->
	<section class="cs-sec slide" id="lesson" aria-labelledby="lesson-title">
		{@render heading(c.lessonLabel, c.lessonTitle, 'lesson-title')}
		<p class="lead">{c.lessonLead}</p>
		<div class="demo-steps" role="group" aria-label={c.design.steps}>
			<ol class="tabs">
				{#each c.lesson as s, i (s.k)}
					<li>
						<button data-sfx="off" type="button" id="step-{i}" class="tab" class:on={i === si} class:wrong={s.wrong} class:help={s.hot} aria-pressed={i === si} onclick={() => go(i)} onkeydown={stepKeys}>
							<span class="k mono">{s.k}</span><span class="tt">{s.t}</span>
						</button>
					</li>
				{/each}
			</ol>
			<div class="stage" class:wrong={step.wrong} class:help={step.hot} aria-live="polite">
				<p class="stage-k mono">{branch || step.k}</p>
				<h3 class="stage-t">{step.t}</h3>
				<p class="stage-d">{step.d}</p>
				<div class="stage-nav">
					<button data-sfx="off" type="button" class="btn-ghost" aria-label={c.design.stepPrev} disabled={si === 0} onclick={() => go(si - 1)}>←</button>
					<span class="mono count" aria-hidden="true">{pad2(si + 1)} / {pad2(c.lesson.length)}</span>
					<button data-sfx="off" type="button" class="btn-ghost" aria-label={c.design.stepNext} disabled={si === c.lesson.length - 1} onclick={() => go(si + 1)}>→</button>
				</div>
			</div>
		</div>
	</section>

	<!-- 02 · the character: the pose sketches are the visual, three short channels under them -->
	<section class="cs-sec slide" id="interaction" aria-labelledby="interaction-title">
		{@render heading(c.humanLabel, c.humanTitle, 'interaction-title')}
		<p class="lead">{c.humanText}</p>
		<figure class="sketch">
			<button class="frame image-open" type="button" aria-label="{c.design.zoom}: {c.design.sketchCaption}" onclick={(e) => openViewer([{ src: img(c.sketch.img), alt: c.sketch.alt, cap: c.design.sketchCaption }], 0, e.currentTarget)}><img src={img(c.sketch.img)} alt={c.sketch.alt} loading="lazy" width="1428" height="431" /></button>
			<figcaption>{c.design.sketchCaption}</figcaption>
		</figure>
		<dl class="trio">
			{#each c.human as [label, description] (label)}
				<div><dt class="mono">{label}</dt><dd>{description}</dd></div>
			{/each}
		</dl>
	</section>

	<!-- 03 · who built what: the chain from the board to the next move as one big diagram -->
	<section class="cs-sec slide" id="modules" aria-labelledby="modules-title">
		{@render heading(c.hoodLabel, c.hoodTitle, 'modules-title')}
		<p class="lead">{c.hoodText}</p>
		<ol class="chain" aria-label={c.design.architecture}>
			{#each [1, 0, 2] as index, i (index)}
				{@const module = c.modules[index]}
				<li class:logic={index === 0} class:hatch={index === 0}>
					<span class="owner mono">{module.who}</span>
					<h3>{module.t}</h3>
					<p>{c.design.moduleSummaries[index]}</p>
					{#if i < 2}<span class="link" aria-hidden="true">→</span>{/if}
				</li>
			{/each}
		</ol>
		<div class="evidence">
			{#each c.hoodPics as photo, i (photo.img)}
				<article class="evidence-item">
					<figure>
						<button class="frame image-open" type="button" aria-label="{c.design.zoom}: {c.design.evidenceTitles[i]}" onclick={(e) => openViewer([{ src: img(photo.img), alt: photo.alt, cap: c.design.evidenceCaptions[i] }], 0, e.currentTarget)}><img src={img(photo.img)} alt={photo.alt} loading="lazy" width={i === 0 ? 800 : 660} height={i === 0 ? 800 : 640} /></button>
						<figcaption>{c.design.evidenceCaptions[i]}</figcaption>
					</figure>
					<h3>{c.design.evidenceTitles[i]}</h3>
					<p>{c.modules[i + 1].pts[0]}</p>
					<details class="technical">
						<summary><span>{c.design.details}</span><span class="toggle" aria-hidden="true">+</span></summary>
						<p class="stack">{c.modules[i + 1].stack}</p>
						<ul class="points">{#each c.modules[i + 1].pts.slice(1) as point (point)}<li>{point}</li>{/each}</ul>
					</details>
				</article>
			{/each}
		</div>
	</section>

	<!-- 04 · my part: the two voice tricks as big before/after lines; the code names live in the details -->
	<section class="cs-sec slide" id="my-part" aria-labelledby="mine-title">
		{@render heading(c.mineLabel, c.mineTitle, 'mine-title')}
		<p class="lead">{c.mineText}</p>
		<div class="voice">
			{#each c.side as [fn, description], i (fn)}
				<article class="voice-card">
					<h3>{c.design.voiceTitles[i]}</h3>
					<p class="say"><code>{i === 0 ? 'Help' : 'Nf3'}</code><span class="arrow" aria-hidden="true">→</span><span class="out">{i === 0 ? c.design.hint : 'Knight F3'}</span></p>
					<p class="what">{description}</p>
				</article>
			{/each}
		</div>
		<details class="implementation">
			<summary><span>{c.design.implementation}</span><span class="toggle" aria-hidden="true">+</span></summary>
			<p class="stack">{c.modules[0].stack}</p>
			<ul class="points logic-points">{#each c.modules[0].pts as point (point)}<li>{point}</li>{/each}</ul>
			<ul class="fns">{#each c.side as [fn] (fn)}<li><code class="fn">{fn}</code></li>{/each}</ul>
			<h3 class="flow-heading">{c.flowLabel}</h3>
			<ol class="flow">
				{#each c.flow as [fn, description] (fn)}
					<li><code class="fn">{fn}</code><p>{description}</p></li>
				{/each}
			</ol>
		</details>
	</section>

	<!-- 05 · result as a test report (works / wobbles / next time), then the one thing learned, large -->
	<section class="cs-sec slide" id="result" aria-labelledby="result-title">
		{@render heading(c.resultLabel, c.resultTitle, 'result-title')}
		<ul class="status">
			{#each c.result as [label, description], i (label)}
				<li class={['ok', 'part', 'open'][i]}>
					<span class="lamp" aria-hidden="true"></span>
					<h3 class="mono">{label}</h3>
					<p>{description}</p>
				</li>
			{/each}
		</ul>
		<figure class="cs-band" use:inView>
			<div class="band">
				<p class="tag">{c.learnedLabel}</p>
				<blockquote><p>{c.learned}</p></blockquote>
				<p class="after">{c.learnedSub}</p>
			</div>
		</figure>
		<a class="repo" href={c.repo.url}><span><span class="small-label">{c.codeLabel}</span><strong>GitHub <span class="rn">{c.repo.name}</span></strong></span><span class="repo-arrow" aria-hidden="true">↗</span></a>
	</section>

	<CaseEnd slug="chessica" />
</article>

<style>
	.video { aspect-ratio: 16 / 9; border: 3px solid var(--ink); background: var(--black); box-shadow: 6px 6px 0.6px var(--hard); overflow: hidden; }
	video { display: block; width: 100%; height: 100%; object-fit: contain; }

	.slide .lead { max-width: 58ch; }
	.stack, .fn, .owner { font: 500 12px / 1.5 var(--mono); text-transform: none; overflow-wrap: anywhere; }
	.stack { color: var(--muted); }

	/* ── 01 the lesson: tabs along the top like slide thumbnails, a big stage below ── */
	.demo-steps { margin-top: var(--gap-m); border: 3px solid var(--ink); }
	.tabs { position: relative; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); border-bottom: 3px solid var(--ink); }
	.tabs li + li { border-left: 1px solid var(--ink); }
	.tab { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; width: 100%; min-height: 88px; padding: 16px 18px; border: 0; background: transparent; color: var(--ink); text-align: left; cursor: var(--cur-pointer, pointer); transition: background-color 0.15s, color 0.15s; }
	.tab .k { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: var(--muted); }
	.tab .tt { font-size: 17px; font-weight: 750; line-height: 1.2; letter-spacing: -0.01em; }
	.tab:hover { background: var(--paper); }
	.tab.on { background: var(--ink); color: var(--paper); }
	.tab.on .k { color: inherit; }
	.tab.help.on { background: var(--accent); color: var(--on-accent); }
	.tab:focus-visible { outline: 3px solid var(--ink); outline-offset: -6px; }
	.tab.on:focus-visible { outline-color: var(--accent); }
	.stage { display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: 'k nav' 't t' 'd d'; align-items: center; column-gap: 24px; min-height: clamp(280px, 26vw, 360px); padding: clamp(24px, 3vw, 44px); }
	.stage-k { grid-area: k; margin: 0; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
	.stage-t { grid-area: t; align-self: end; margin-top: clamp(24px, 3vw, 40px); font-size: clamp(44px, 5.4vw, 84px); font-weight: 900; font-stretch: 75%; line-height: 0.92; letter-spacing: -0.02em; text-transform: uppercase; }
	.stage.help .stage-t { justify-self: start; padding: 0.06em 0.18em 0; background: var(--accent); color: var(--on-accent); }
	.stage.wrong .stage-t { text-decoration: line-through; text-decoration-thickness: 0.08em; }
	.stage-d { grid-area: d; max-width: 52ch; margin-top: 18px; font-size: clamp(18px, 1.5vw, 21px); }
	.stage-nav { grid-area: nav; display: flex; align-items: center; gap: 12px; }
	.count { font-size: 12px; font-weight: 700; letter-spacing: 0.08em; }

	/* ── 02 the character: the sketches large, three channels in a row under them ── */
	.sketch { margin-top: var(--gap-m); }
	.sketch .frame { padding: clamp(16px, 3vw, 48px); }
	.trio { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(24px, 3vw, 48px); margin: var(--gap-m) 0 0; }
	.trio > div { padding-top: 18px; border-top: 3px solid var(--ink); }
	.trio dt { font-size: 12px; font-weight: 700; letter-spacing: 0.08em; }
	.trio dd { margin: 12px 0 0; font-size: clamp(16px, 1.2vw, 18px); line-height: 1.55; text-wrap: pretty; }

	/* ── 03 who built what: three blocks in a chain, mine on lime ── */
	.chain { display: grid; grid-template-columns: 1fr 1.15fr 1fr; gap: clamp(28px, 3.4vw, 52px); margin-top: var(--gap-m); }
	.chain li { position: relative; display: flex; flex-direction: column; gap: 14px; min-width: 0; padding: clamp(20px, 2.4vw, 32px); border: 3px solid var(--ink); }
	.chain .logic { background: var(--accent); color: var(--on-accent); --hatch-o: 6px; }
	.chain .owner { color: var(--muted); }
	.chain .logic .owner { color: inherit; }
	.chain h3 { font-size: clamp(24px, 2.4vw, 34px); font-weight: 900; font-stretch: 75%; line-height: 0.95; text-transform: uppercase; letter-spacing: -0.01em; }
	.chain p { margin: 0; max-width: 32ch; }
	.link { position: absolute; top: 50%; right: calc(-1 * clamp(28px, 3.4vw, 52px)); width: clamp(28px, 3.4vw, 52px); text-align: center; translate: 0 -50%; font-size: 26px; color: var(--ink); }
	.evidence { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(32px, 5vw, 72px); margin-top: var(--gap-l); }
	.evidence-item { min-width: 0; }
	.evidence .frame { aspect-ratio: 1; display: grid; place-items: center; padding: clamp(12px, 2vw, 24px); }
	.evidence img { width: 100%; height: 100%; object-fit: contain; }
	.evidence h3 { margin-top: 28px; }
	.evidence p { max-width: 52ch; }

	/* details (technical and implementation): one rule above and below, a + that turns into × */
	.technical { margin-top: 24px; border-block: 1px solid var(--ink); }
	summary { display: flex; align-items: center; justify-content: space-between; gap: 24px; min-height: 56px; padding: 16px 0; font-size: 16px; font-weight: 650; cursor: var(--cur-pointer, pointer); list-style: none; }
	summary::-webkit-details-marker { display: none; }
	summary:hover > span:first-child { text-decoration: underline; text-underline-offset: 5px; }
	summary:active { transform: translateY(1px); }
	summary:focus-visible { outline: 3px solid var(--ink); outline-offset: 5px; }
	.toggle { flex: none; display: grid; place-items: center; width: 28px; height: 28px; font-size: 28px; line-height: 1; transition: transform 0.2s; }
	/* data-closing: set by the accordion animation ($lib/accordion.js), so the × turns back at the start of the close */
	details[open]:not([data-closing]) .toggle { transform: rotate(45deg); }
	.points { display: grid; gap: 14px; padding: 20px 0 28px; }
	.points li { padding-left: 18px; border-left: 2px solid var(--muted); font-size: 16px; line-height: 1.6; }

	/* ── 04 my part: what you say, what she says, in poster size ── */
	.voice { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(24px, 3vw, 48px); margin-top: var(--gap-m); }
	.voice-card { min-width: 0; padding: clamp(24px, 3vw, 40px); border: 3px solid var(--ink); }
	.voice-card h3 { font-size: 17px; }
	.say { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; margin-top: clamp(24px, 3vw, 40px); font-size: clamp(30px, 3.4vw, 52px); font-weight: 900; font-stretch: 75%; line-height: 1; letter-spacing: -0.01em; text-transform: uppercase; }
	.say code { padding: 0.12em 0.25em; background: var(--accent); color: var(--on-accent); font-family: var(--mono); font-size: 0.72em; font-weight: 700; text-transform: none; }
	.say .arrow { color: var(--muted); }
	.what { max-width: 46ch; color: var(--muted); }
	.implementation { margin-top: var(--gap-m); border-block: 1px solid var(--ink); }
	.implementation summary { min-height: 72px; font-size: 18px; }
	.implementation > .stack { margin-top: 8px; }
	.logic-points { max-width: 65ch; }
	.fns { display: flex; flex-wrap: wrap; gap: 8px 24px; }
	.fn { color: var(--ink); }
	.flow-heading { margin-top: 28px; }
	.flow { padding: 24px 0 32px; }
	.flow li { display: grid; grid-template-columns: minmax(0, 0.65fr) minmax(0, 1.35fr); gap: 32px; padding: 20px 0; border-top: 1px solid var(--ink); }
	.flow p { margin: 0; max-width: 62ch; font-size: 16px; }

	/* ── 05 result: a test report with square lamps (lit, half lit, off), then the learning as a big quote ── */
	.repo { display: flex; justify-content: space-between; align-items: center; gap: 24px; margin-top: var(--gap-m); padding: 24px 0; border-block: 1px solid var(--ink); text-decoration: none; }
	.repo .small-label { margin-bottom: 8px; }
	.repo strong { display: flex; flex-wrap: wrap; align-items: baseline; gap: 12px 24px; font-size: 26px; }
	.rn { font: 400 13px / 1.5 var(--mono); color: var(--muted); }
	.repo-arrow { font-size: 36px; transition: transform 0.2s; }
	.repo:hover .repo-arrow { transform: translate(4px, -4px); }
	.repo:hover strong { text-decoration: underline; text-underline-offset: 5px; }
	.repo:active { transform: translateY(1px); }

	@media (max-width: 1000px) {
		.tabs { grid-template-columns: repeat(5, minmax(120px, 1fr)); overflow-x: auto; scrollbar-width: none; }
		.chain { gap: 40px; }
	}
	@media (max-width: 767px) {
		/* the five steps scroll sideways; the stage keeps its arrows */
		.tab { min-height: 76px; padding: 12px 14px; }
		.tab .tt { font-size: 15px; }
		.stage { grid-template-areas: 'k k' 't t' 'd d' 'nav nav'; min-height: 0; }
		.stage-nav { margin-top: 24px; }
		.trio, .chain, .evidence, .voice { grid-template-columns: minmax(0, 1fr); }
		.chain { gap: 56px; }
		.link { top: auto; right: auto; bottom: -45px; left: 50%; translate: -50% 0; rotate: 90deg; }
		.evidence .frame { aspect-ratio: auto; }
		.evidence img { height: auto; }
		.flow li { grid-template-columns: minmax(0, 1fr); gap: 12px; }
	}
	/* tablets held sideways: the two module photos less tall, so photo, title and text fit the screen */
	@media (hover: none) and (orientation: landscape) and (min-width: 900px) and (max-height: 1050px) {
		.evidence { margin-top: var(--gap-m); }
		.evidence .frame { aspect-ratio: 4 / 3; grid-template: minmax(0, 1fr) / minmax(0, 1fr); overflow: hidden; }
		.evidence h3 { margin-top: 18px; }
	}
	@media (prefers-reduced-motion: reduce) {
		.toggle, .repo-arrow, .tab { transition: none; }
		.repo:hover .repo-arrow { transform: none; }
	}
</style>
