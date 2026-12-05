<script>
	import { tick } from 'svelte';
	import '$lib/components/case/case.css';
	import { base } from '$app/paths';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/case-material-array.js';
	import CasePlateHead from '$lib/components/case/CasePlateHead.svelte';
	import CaseEnd from '$lib/components/case/CaseEnd.svelte';
	import { inView } from '$lib/components/case/inView.js';
	import { openViewer } from '$lib/components/case/viewer.svelte.js';
	import { slideClick } from '$lib/sfx.js';
	import { reducedMotion } from '$lib/theme.svelte.js';

	const c = $derived(pick(copy));
	const img = (/** @type {string} */ f) => `${base}/img/case-material-array/${f}`;
	/** @param {string} file @param {string} alt @param {string} cap @param {HTMLElement} from */
	const zoom = (file, alt, cap, from) => openViewer([{ src: img(file), alt, cap }], 0, from);
	/* the brief lists me and the crew; client and supervisor share the partner column */
	const people = $derived([{ name: c.team[0].name }, ...c.crew.map((p) => ({ name: p.name }))]);

	/** cube icon fills per material (top, left, right face), from the design */
	const CUBES = [
		['#E6E1D6', '#CFC8B9', '#B7AF9E'],
		['#B9B4AA', '#8E897F', '#6C675E'],
		['#3A3A3A', '#1C1C1C', '#0A0A0A'],
		['#9A9186', '#7A7166', '#5C554C'],
		['#4A4A48', '#333331', '#222220']
	];
	/** data model: one material table at a time */
	let mat = $state(0);
	/** @param {number} i */
	function pickMat(i) {
		const to = (i + 5) % 5;
		if (to === mat) return;
		slideClick();
		mat = to;
	}
	/** @param {KeyboardEvent} e */
	function matKeys(e) {
		const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
		if (!d) return;
		e.preventDefault();
		pickMat(mat + d);
		/** @type {HTMLElement | null} */ (document.getElementById(`mat-tab-${mat}`))?.focus();
	}

	/* the page reads like a deck: every section is a slide with a visible number out of the total */
	const SLIDES = 5;
	const pad2 = (/** @type {number} */ n) => String(n).padStart(2, '0');
	const slideName = (/** @type {string} */ label) => label.replace(/^\s*\d{2}\s*[-—–]\s*/, '');

	/* slide 03: the website, one feature at a time in a browser frame */
	let fi = $state(0);
	const feature = $derived(c.features[fi]);
	const gallery = $derived(c.features.map((f) => ({ src: img(f.img), alt: f.alt, cap: f.title })));
	/** @param {number} i */
	function pickFeature(i) {
		const to = Math.max(0, Math.min(c.features.length - 1, i));
		if (to === fi) return;
		slideClick();
		fi = to;
		// phones: the tab row scrolls sideways, keep the current feature in view (without moving the page)
		tick().then(() => {
			const el = document.getElementById(`feat-${to}`);
			const row = el?.closest('.ftabs');
			if (!el || !(row instanceof HTMLElement)) return;
			const l = el.offsetLeft, rr = l + el.offsetWidth;
			if (l < row.scrollLeft || rr > row.scrollLeft + row.clientWidth) row.scrollTo({ left: l - 16, behavior: reducedMotion() ? 'auto' : 'smooth' });
		});
	}
	/** ← → between the features, focus follows */
	function featureKeys(/** @type {KeyboardEvent} */ e) {
		const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		if (!d) return;
		e.preventDefault();
		pickFeature(fi + d);
		/** @type {HTMLElement | null} */ (document.getElementById(`feat-${fi}`))?.focus();
	}
</script>

<svelte:head>
	<title>{c.meta} – Emir Ak</title>
	<meta property="og:title" content="{c.meta} – Emir Ak" />
	<link rel="preload" as="image" href={img('hero.jpg')} />
</svelte:head>

<article class="case editorial ma">
	<!-- second case head (title breaks into the photo, project data on one type plate); the other cases still use CaseHead -->
	<CasePlateHead title="Material Array" lines={['Material', 'Array']} intro={c.pitch} label={c.brief.label} contribution={c.brief.contribution} facts={c.facts} specs={[c.facts[2], c.brief.module]} team={people} teamInline partners={[c.partners[1], c.partners[0]]} partnerLabel={c.brief.client} imgDir="case-material-array" heroRatio={1800 / 1046}>
		{#snippet hero()}
			<figure>
				<button class="photo image-open" type="button" aria-label="{c.design.zoom}: {c.design.heroCaption}" onclick={(e) => zoom('hero.jpg', c.hero.alt, c.design.heroCaption, e.currentTarget)}><img src={img('hero.jpg')} alt={c.hero.alt} width="1800" height="1046" fetchpriority="high" /></button>
				<figcaption class="mono cs-cap">{c.hero.cap.join(' / ')}</figcaption>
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

	<!-- 01 · how it started: two phases, wide then deep; the second is where my part begins -->
	<section class="cs-sec" id="process" aria-labelledby="process-title">
		{@render heading(c.processLabel, c.processTitle, 'process-title')}
		<div class="phases">
			{#each c.processText as text, i (text)}
				<div class:mine={i === 1}><span class="ph mono" aria-hidden="true">{pad2(i + 1)}</span><p>{text}</p></div>
			{/each}
		</div>
	</section>

	<!-- 02 · three ideas along the visitor's way; mine stands out of the row -->
	<section class="cs-sec" id="concepts" aria-labelledby="concepts-title">
		{@render heading(c.conceptsLabel, c.conceptsTitle, 'concepts-title')}
		<p class="lead">{c.conceptsText}</p>
		<ol class="concepts">
			{#each c.concepts as concept (concept.title)}
				<li class:mine={concept.hot} class:hatch={concept.hot}>
					<button class="frame image-open" type="button" aria-label="{c.design.zoom}: {concept.title}" onclick={(e) => zoom(concept.img, concept.alt, concept.title, e.currentTarget)}><img src={img(concept.img)} alt={concept.alt} loading="lazy" style="object-position:{concept.pos ?? 'center'}" /></button>
					<div class="cc">
						<p class="small-label tag">{concept.tag}</p>
						<h3>{concept.title}</h3>
						<p>{concept.text}</p>
					</div>
				</li>
			{/each}
		</ol>
	</section>

	<!-- 03 · the website: pick a feature, its screen fills a browser frame -->
	<section class="cs-sec" id="digital-array" aria-labelledby="array-title">
		{@render heading(c.arrayLabel, c.arrayTitle, 'array-title')}
		<div class="viewer" role="group" aria-label={c.design.features}>
			<ol class="ftabs">
				{#each c.features as f, i (f.title)}
					<li><button data-sfx="off" type="button" id="feat-{i}" class="ftab" class:on={i === fi} aria-pressed={i === fi} onclick={() => pickFeature(i)} onkeydown={featureKeys}><span class="k mono">{pad2(i + 1)}</span><span class="tt">{f.title}</span></button></li>
				{/each}
			</ol>
			<div class="fstage">
				<figure class="win">
					<div class="bar mono" aria-hidden="true"><i></i><i></i><i class="on"></i><span>{feature.title}</span></div>
					<button class="image-open" type="button" aria-label="{c.design.zoom}: {feature.title}" onclick={(e) => openViewer(gallery, fi, e.currentTarget)}><img src={img(feature.img)} alt={feature.alt} width="900" height="523" style:object-position={feature.pos} /></button>
				</figure>
				<div class="ftext" aria-live="polite">
					<p class="small-label">{pad2(fi + 1)} / {pad2(c.features.length)}</p>
					<!-- every text in one cell, only the current one shown: the block is as tall as the longest,
					     so the carousel keeps its height from shot to shot -->
					<div class="fbody">
						{#each c.features as f, k (f.title)}
							<div class="fb" class:on={k === fi} aria-hidden={k !== fi}><h3>{f.title}</h3><p>{f.text}</p></div>
						{/each}
					</div>
					<div class="fnav">
						<button data-sfx="off" type="button" class="btn-ghost" aria-label={c.design.featurePrev} disabled={fi === 0} onclick={() => pickFeature(fi - 1)}>←</button>
						<button data-sfx="off" type="button" class="btn-ghost" aria-label={c.design.featureNext} disabled={fi === c.features.length - 1} onclick={() => pickFeature(fi + 1)}>→</button>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- 04 · my part underneath the site: one schema for five materials, pick one to see its table -->
	<section class="cs-sec" id="model" aria-labelledby="model-title">
		{@render heading(c.modelLabel, c.modelTitle, 'model-title')}
		<p class="lead">{c.modelText}</p>
		<div class="model-ui">
				<!-- one material at a time: pick a cube, its table slides in -->
				<div class="picker" role="tablist" aria-label={c.pickLabel}>
					{#each c.tables as tb, i (tb.name)}
						{@const [a, b, d] = CUBES[i]}
						<button data-sfx="off" type="button" role="tab" id="mat-tab-{i}" class="mat" class:on={i === mat} aria-selected={i === mat} aria-controls="mat-panel" tabindex={i === mat ? 0 : -1} onclick={() => pickMat(i)} onkeydown={matKeys}>
							<svg width="30" height="33" viewBox="0 0 46 50" stroke="#0A0A0A" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M23 3 L43 13 L23 23 L3 13 Z" fill={a} /><path d="M3 13 L3 36 L23 47 L23 23 Z" fill={b} /><path d="M43 13 L43 36 L23 47 L23 23 Z" fill={d} /></svg>
							<span>{tb.name}</span>
						</button>
					{/each}
				</div>
				{#key mat}
					{@const tb = c.tables[mat]}
					<div class="er" id="mat-panel" role="tabpanel" aria-labelledby="mat-tab-{mat}">
						<div class="er-h">
							<div>
								<p class="small-label">{c.table} {String(mat + 1).padStart(2, '0')}</p>
								<h4>{tb.name}</h4>
							</div>
							<p class="small-label">{tb.own.length + tb.shared.length} {c.attrs}</p>
						</div>
						<ul>
							{#each tb.shared as at, k (at)}<li class="sh" style="--k:{k}"><span class="s" aria-label={c.shared}>◆</span>{at}</li>{/each}
							{#each tb.own as at, k (at)}<li style="--k:{k + tb.shared.length}"><span class="s" aria-label={c.own}>○</span>{at}</li>{/each}
						</ul>
					</div>
				{/key}
				<div class="legend mono">
					<span><i class="sw sh"></i>{c.legendShared}</span>
					<span><i class="sw"></i>{c.legendOwn}</span>
				</div>
		</div>
	</section>

	<!-- 05 · the result: the live demo as the statement, the roadmap, then what I learned -->
	<section class="cs-sec" id="result" aria-labelledby="result-title">
		{@render heading(c.resultLabel, c.resultTitle, 'result-title')}
		<div class="demo">
			<figure class="scan">
				<button class="frame image-open" type="button" aria-label="{c.design.zoom}: {c.design.scanCaption}" onclick={(e) => zoom(c.scan.img, c.scan.alt, c.design.scanCaption, e.currentTarget)}><img src={img(c.scan.img)} alt={c.scan.alt} loading="lazy" width="800" height="1048" /></button>
				<figcaption>{c.design.scanCaption}</figcaption>
			</figure>
			<div>
				<p class="lead">{c.resultText}</p>
				<ol class="road" aria-label={c.roadmapLabel}>
					{#each c.roadmap as [k, t, d], i (k)}
						<li class:first={i === 0} class:later={i === 3}>
							<span class="small-label">{k}</span>
							<h3>{t}</h3>
							<p>{d}</p>
						</li>
					{/each}
				</ol>
			</div>
		</div>
		<figure class="cs-band" use:inView>
			<div class="band">
				<p class="tag">{c.learnedLabel}</p>
				<blockquote><p>{c.learned}</p></blockquote>
			</div>
		</figure>
	</section>

	<CaseEnd slug="material-array" />
</article>

<style>
	/* hero: the whole photo across the page, so all four cubes are in frame */
	.photo { aspect-ratio: 1800 / 1046; }

	/* 01 role & process: two phases as large numbered blocks, the second (mine) on a lime rule */
	.phases { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(32px, 5vw, 72px); margin-top: var(--gap-m); }
	.phases > div { padding-top: 24px; border-top: 3px solid var(--ink); }
	.phases .mine { border-top-color: var(--accent); box-shadow: 0 -3px 0.6px var(--accent); }
	.ph { display: block; font-size: clamp(44px, 5vw, 76px); font-weight: 700; line-height: 1; letter-spacing: -0.04em; }
	.phases p { margin: 18px 0 0; max-width: 46ch; font-size: clamp(18px, 1.5vw, 21px); line-height: 1.55; }

	/* 02 concepts: three framed cards, mine lifted out of the row with a hatched offset (static, so no hard shadow) */
	.concepts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(20px, 2.4vw, 36px); margin-top: var(--gap-m); align-items: start; }
	.concepts li { min-width: 0; border: 3px solid var(--ink); }
	.concepts .mine { translate: 0 -12px; }
	.concepts .frame { aspect-ratio: 4 / 3; overflow: hidden; border: 0; border-bottom: 3px solid var(--ink); }
	.concepts .frame img { display: block; width: 100%; height: 100%; object-fit: cover; }
	.cc { padding: clamp(18px, 2vw, 28px); }
	.concepts .mine .cc { background: var(--accent); color: var(--on-accent); }
	.tag { margin: 0 0 8px; }
	.concepts .mine .tag { color: inherit; }
	.concepts p:not(.tag) { max-width: 38ch; }

	/* 03 the website: four tabs, one big screen in a browser frame, the text beside it */
	.viewer { margin-top: var(--gap-m); }
	.ftabs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border: 3px solid var(--ink); border-bottom: 0; }
	.ftabs li + li { border-left: 1px solid var(--ink); }
	/* height 100%: the picked tab is lime all the way down, also when a neighbour's title runs to two lines */
	.ftab { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; width: 100%; height: 100%; min-height: 72px; padding: 14px 18px; border: 0; background: transparent; color: var(--ink); text-align: left; cursor: var(--cur-pointer, pointer); transition: background-color 0.15s, color 0.15s; }
	.ftab .k { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: var(--muted); }
	.ftab .tt { font-size: 17px; font-weight: 750; line-height: 1.2; }
	.ftab:hover { background: var(--paper); }
	.ftab.on { background: var(--accent); color: var(--on-accent); }
	.ftab.on .k { color: inherit; }
	.ftab:focus-visible { outline: 3px solid var(--ink); outline-offset: -6px; }
	.fstage { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); border: 3px solid var(--ink); }
	.win { margin: 0; border-right: 3px solid var(--ink); background: #fff; }
	.bar { height: 32px; padding: 0 14px; display: flex; align-items: center; gap: 8px; border-bottom: 1px solid var(--ink); background: var(--card); font-size: 11px; white-space: nowrap; overflow: hidden; }
	.bar i { flex: none; width: 10px; height: 10px; border: 1px solid var(--ink); }
	.bar i.on { background: var(--accent); }
	.bar span { margin-left: 12px; color: var(--muted); }
	/* one frame for every shot: the QR photo is less wide than the screenshots and would make the stage taller */
	.win .image-open img { display: block; width: 100%; height: auto; aspect-ratio: 1800 / 1046; object-fit: cover; }
	.ftext { display: flex; flex-direction: column; min-width: 0; padding: clamp(22px, 2.6vw, 40px); }
	.ftext .small-label { margin: 0; }
	.ftext h3 { margin-top: 14px; font-size: clamp(26px, 2.6vw, 38px); }
	.ftext p:not(.small-label) { max-width: 44ch; }
	.fbody { display: grid; }
	.fb { grid-area: 1 / 1; visibility: hidden; }
	.fb.on { visibility: visible; }
	.fnav { display: flex; gap: 8px; margin-top: auto; padding-top: 24px; }

	/* 04 data model: picker and table at full width */
	.model-ui { margin-top: var(--gap-m); max-width: 980px; }
	.picker { display: flex; flex-wrap: wrap; gap: 8px; }
	.mat {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 48px;
		padding: 6px 14px 6px 8px;
		border: 1px solid var(--ink);
		background: var(--card);
		color: var(--ink);
		font: 650 16px / 1 var(--font);
		cursor: var(--cur-pointer, pointer);
		transition: box-shadow 0.15s;
	}
	.mat:hover span { text-decoration: underline; text-underline-offset: 4px; }
	.mat.on { box-shadow: inset 0 -5px 0.6px var(--accent); border-color: var(--ink); }
	.mat:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; }
	.mat svg { flex: none; max-width: none; padding: 2px 2px 0; background: #f5f4ef; }
	.er { margin-top: 24px; border-top: 3px solid var(--ink); animation: drop 0.4s cubic-bezier(0.34, 1.4, 0.64, 1); }
	@keyframes drop { from { translate: 0 -10px; opacity: 0; } }
	.er-h { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; padding: 20px 0 16px; }
	.er-h .small-label { margin: 0; }
	h4 { margin: 6px 0 0; font-size: clamp(26px, 2.4vw, 34px); line-height: 1.1; font-weight: 800; letter-spacing: -0.03em; }
	.er ul { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-bottom: 1px solid var(--ink); }
	.er li { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-top: 1px solid var(--ink); font-size: 16px; font-weight: 600; line-height: 1.3; animation: row 0.3s calc(var(--k) * 40ms) both; }
	.er li:nth-child(odd) { border-right: 1px solid var(--ink); padding-left: 0; }
	@keyframes row { from { opacity: 0; translate: -8px 0; } }
	.er li.sh { box-shadow: inset 0 -4px 0.6px var(--accent); }
	.s { flex: none; font: 500 12px / 1 var(--mono); color: var(--muted); }
	.legend { display: flex; flex-wrap: wrap; gap: 12px 28px; margin-top: 20px; font-size: 12px; color: var(--muted); }
	.legend span { display: flex; align-items: center; gap: 8px; }
	.sw { flex: none; width: 18px; height: 18px; border: 1px solid var(--ink); background: var(--card); }
	.sw.sh { box-shadow: inset 0 -4px 0.6px var(--accent); }

	/* 05 result: the scan photo beside the demo story and the roadmap, then the learning as a statement */
	.demo { display: grid; grid-template-columns: minmax(0, 340px) minmax(0, 1fr); gap: clamp(32px, 5vw, 80px); align-items: start; margin-top: var(--gap-m); }
	.scan .frame { aspect-ratio: 3 / 4; overflow: hidden; box-shadow: 6px 6px 0.6px var(--hard); border-width: 3px; }
	.scan .frame img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: center 30%; }
	.demo .lead { margin-top: 0; }
	.road { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: var(--gap-m); border-top: 3px solid var(--ink); }
	.road li { min-width: 0; padding: 22px 24px 26px 0; }
	.road li:nth-child(even) { padding-left: 24px; border-left: 1px solid var(--ink); }
	.road li:nth-child(n + 3) { border-top: 1px solid var(--ink); }
	.road .first h3 { display: inline; background: var(--accent); color: var(--on-accent); padding-inline: 4px; box-decoration-break: clone; }
	.road .later { border-left-style: dashed; }
	.road .later h3, .road .later p { color: var(--muted); }
	.road h3 { margin-top: 6px; }
	.road p { font-size: 16px; }

	@media (max-width: 1000px) {
		.ftabs { grid-template-columns: repeat(4, minmax(150px, 1fr)); overflow-x: auto; scrollbar-width: none; }
		.fstage { grid-template-columns: minmax(0, 1fr); }
		.win { border-right: 0; border-bottom: 3px solid var(--ink); }
		.demo { grid-template-columns: minmax(0, 260px) minmax(0, 1fr); }
	}
	@media (max-width: 767px) {
		.phases, .concepts, .er ul, .demo, .road { grid-template-columns: minmax(0, 1fr); }
		.concepts .mine { translate: none; }
		.ftab { min-height: 64px; padding: 12px 14px; }
		.ftab .tt { font-size: 15px; }
		.er li:nth-child(odd) { border-right: 0; }
		.er li { padding-left: 0; }
		.road li, .road li:nth-child(even) { padding: 20px 0; border-left: 0; }
		.road li + li { border-top: 1px solid var(--ink); }
		.road li.later { border-top-style: dashed; }
		.scan { max-width: 280px; }
		/* phone: the arrows sit up top next to the count (as on DigiKick), so a long text can't push them around */
		.ftext { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: 12px; }
		.ftext > * { grid-column: 1 / -1; }
		.ftext > .small-label { grid-row: 1; grid-column: 1; }
		.ftext > .fnav { grid-row: 1; grid-column: 2; margin: 0; padding: 0; }
		.ftext > .small-label + * { margin-top: 16px; }
	}
	/* tablets held sideways: the concept photos and the scan less tall, the scan narrower beside the roadmap */
	@media (hover: none) and (orientation: landscape) and (min-width: 900px) and (max-height: 1050px) {
		.concepts .frame { aspect-ratio: 16 / 9; }
		.demo { grid-template-columns: minmax(0, 220px) minmax(0, 1fr); }
		.road li { padding-block: 16px 18px; }
		.road p { font-size: 15px; }
	}
	@media (prefers-reduced-motion: reduce) {
		.er, .er li { animation: none; }
		.mat, .ftab { transition: none; }
	}
</style>
