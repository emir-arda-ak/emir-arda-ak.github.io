<script>
	import '$lib/components/case/case.css';
	import { base } from '$app/paths';
	import { slideClick } from '$lib/sfx.js';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/case-tells-armory.js';
	import CasePlateHead from '$lib/components/case/CasePlateHead.svelte';
	import CaseEnd from '$lib/components/case/CaseEnd.svelte';
	import ZoomButton from '$lib/components/case/ZoomButton.svelte';
	import { openViewer } from '$lib/components/case/viewer.svelte.js';

	const c = $derived(pick(copy));
	const car = $derived(c.carousel);
	const img = (/** @type {string} */ f) => `${base}/img/case-tells-armory/${f}`;
	const pad = (/** @type {number} */ k) => String(k).padStart(2, '0');
	/** @param {string} file @param {string} alt @param {string} cap @param {HTMLElement} from */
	const zoom = (file, alt, cap, from) => openViewer([{ src: img(file), alt, cap }], 0, from);

	/** screenshot carousel: buttons, dots, ← → keys and swipe */
	let i = $state(0);
	const n = $derived(car.slides.length);
	const cur = $derived(car.slides[i]);
	const first = $derived(car.slides[0]);
	/** @param {number} k */
	function go(k) {
		const to = (k + n) % n;
		if (to === i) return;
		slideClick();
		i = to;
	}
	/** @param {KeyboardEvent} e */
	function keys(e) {
		if (e.key === 'ArrowRight') (e.preventDefault(), go(i + 1));
		else if (e.key === 'ArrowLeft') (e.preventDefault(), go(i - 1));
	}
	/** @type {number | null} */
	let px = null;
	/** @param {PointerEvent} e */
	function down(e) {
		px = e.clientX;
	}
	/** @param {PointerEvent} e */
	function up(e) {
		if (px === null) return;
		const dx = e.clientX - px;
		px = null;
		if (dx < -40) go(i + 1);
		else if (dx > 40) go(i - 1);
	}

	/* the page reads like a deck: every section is a slide with a visible number out of the total */
	const SLIDES = 3;
	const slideName = (/** @type {string} */ label) => label.replace(/^\s*\d{2}\s*[-—–]\s*/, '');
</script>

<svelte:head>
	<title>{c.meta} – Emir Ak</title>
	<meta property="og:title" content="{c.meta} – Emir Ak" />
	<!-- warm the other screenshots so switching is instant -->
	{#each car.slides as s (s.img)}<link rel="prefetch" href={img(s.img)} />{/each}
</svelte:head>

<article class="case editorial ta">
	<CasePlateHead title="Tells Armory" lines={['Tells', 'Armory']} intro={c.intro} label={c.brief.label} contribution={c.brief.contribution} facts={c.facts} team={c.team} partners={c.partners} imgDir="case-tells-armory" heroWidth="78%" heroRatio={2000 / 1040}>
		{#snippet hero()}
			<!-- the homepage as it opens; the rest of the site follows in the carousel under "what it does" -->
			<figure class="shot">
				<button class="frame image-open" type="button" aria-label="{c.design.zoom}: {first.label}" onclick={(e) => zoom(first.img, first.alt, first.label, e.currentTarget)}><img src={img(first.img)} alt={first.alt} width="2000" height="1040" fetchpriority="high" /></button>
				<figcaption class="mono cs-cap">{first.label}</figcaption>
			</figure>
		{/snippet}
	</CasePlateHead>

	<!-- Every section is a slide: a visible "01 / 03" kicker (case.css), one statement, one visual.
	     The sr-only label feeds the shared section index (CaseNav). -->
	{#snippet heading(label, title, id)}
		<p class="slide-no mono" aria-hidden="true"><span class="n">{label.slice(0, 2)}</span> / {pad(SLIDES)}<span class="name">{slideName(label)}</span></p>
		<span class="cs-label sr-only">{label}</span>
		<h2 class="display t-h2" id={id}>{title}</h2>
	{/snippet}

	<!-- Four things the site does; the handover from design to Odoo is my part. -->
	<section class="cs-sec" id="what-it-does" aria-labelledby="does-title">
		{@render heading(c.doesLabel, c.doesTitle, 'does-title')}
		<!-- the site itself first, screen by screen; what it does follows as four numbered blocks -->
		<div class="carousel">
			<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
			<div class="stage" tabindex="0" role="region" aria-roledescription="carousel" aria-label={car.aria} onkeydown={keys} onpointerdown={down} onpointerup={up} onpointercancel={() => (px = null)}>
				{#key i}<img src={img(cur.img)} alt={cur.alt} draggable="false" width="2000" height="1040" />{/key}
				<ZoomButton items={car.slides.map((s) => ({ src: img(s.img), alt: s.alt, cap: s.label }))} {i} />
			</div>
			<div class="ctrl">
				<p class="mono where" aria-live="polite"><strong>{pad(i + 1)} / {pad(n)}</strong> · {cur.label}</p>
				<!-- the dots sit right next to the arrows: one control group -->
				<div class="nav">
					<div class="dots" role="group" aria-label={car.pick}>
						{#each car.slides as s, k (s.img)}
							<button data-sfx="off" type="button" class="dot" class:on={k === i} aria-label="{car.shot} {k + 1}: {s.label.toLowerCase()}" aria-current={k === i} onclick={() => go(k)}><span></span></button>
						{/each}
					</div>
					<div class="arrows">
						<button data-sfx="off" type="button" class="btn-ghost arr" aria-label={car.prev} onclick={() => go(i - 1)}>←</button>
						<button data-sfx="off" type="button" class="btn-ghost arr" aria-label={car.next} onclick={() => go(i + 1)}>→</button>
					</div>
				</div>
			</div>
		</div>
		<ol class="does">
			{#each c.does as [t, d], k (t)}
				<li class:hot={k === 3} class:hatch={k === 3}>
					<span class="dno mono" aria-hidden="true">{pad(k + 1)}</span>
					<h3>{t}</h3>
					<p>{d}</p>
				</li>
			{/each}
		</ol>
	</section>

	<!-- Who did what, then the shop pages that took the most custom work. -->
	<section class="cs-sec" id="process" aria-labelledby="process-title">
		{@render heading(c.processLabel, c.processTitle, 'process-title')}
		<p class="lead">{c.processText}</p>
		<div class="evidence">
			{#each c.pics as p, k (p.img)}
				<figure>
					<button class="frame image-open" type="button" aria-label="{c.design.zoom}: {c.design.picCaptions[k]}" onclick={(e) => zoom(p.img, p.alt, c.design.picCaptions[k], e.currentTarget)}><img src={img(p.img)} alt={p.alt} loading="lazy" width="1300" height="780" /></button>
					<figcaption>{c.design.picCaptions[k]}</figcaption>
				</figure>
			{/each}
		</div>
	</section>

	<!-- The real thing. -->
	<section class="cs-sec" id="live" aria-labelledby="live-title">
		{@render heading(c.liveLabel, c.design.liveTitle, 'live-title')}
		<!-- the last slide is the way out: the live site, as one big block -->
		<a class="live" href="https://www.tellsarmory.ch/"><span><span class="small-label">{c.design.liveKicker}</span><strong>{c.live}</strong></span><span class="live-arrow" aria-hidden="true">↗</span></a>
	</section>

	<CaseEnd slug="tells-armory" />
</article>

<style>

	/* hero: one screenshot */
	.shot .frame { display: block; width: 100%; padding: 0; border: 3px solid var(--ink); background: var(--black); box-shadow: 6px 6px 0.6px var(--hard); }
	.shot .frame img { display: block; width: 100%; height: auto; }

	/* screenshot carousel under "what it does" */
	.carousel { margin-top: var(--gap-m); }
	.stage {
		position: relative;
		aspect-ratio: 2000 / 1040;
		border: 3px solid var(--ink);
		background: var(--black);
		box-shadow: 6px 6px 0.6px var(--hard);
		overflow: hidden;
		touch-action: pan-y;
		user-select: none;
		cursor: var(--cur-grab, grab);
	}
	.stage:active { cursor: var(--cur-grabbing, grabbing); }
	.stage:focus-visible { outline: 3px solid var(--ink); outline-offset: 6px; }
	.stage img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; animation: swap 0.28s ease-out; }
	@keyframes swap { from { opacity: 0.25; } }
	.ctrl { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 16px; margin-top: 16px; }
	.nav { flex: none; display: flex; align-items: center; gap: 12px; }
	.where { flex: 1 1 0; min-width: 0; margin: 0; font-size: 11px; line-height: 1.5; color: var(--muted); }
	.where strong { color: var(--ink); font-weight: 600; }
	.arrows { flex: none; display: flex; gap: 8px; }
	.arr { padding: 0; font-size: 20px; }
	.dots { display: flex; }
	.dot { display: flex; align-items: center; justify-content: center; width: 28px; height: 44px; padding: 0; border: 0; background: transparent; cursor: var(--cur-pointer, pointer); }
	.dot span { display: block; width: 20px; height: 6px; border: 1px solid var(--ink); background: var(--card); transition: background 0.15s; }
	.dot.on span, .dot:hover span { background: var(--accent); }
	.dot:focus-visible { outline: 3px solid var(--ink); outline-offset: -2px; }

	/* what it does: four framed blocks with a big number each; the handover from design to Odoo is mine, so it is the lime one */
	.does { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(16px, 2vw, 28px); margin-top: var(--gap-l); }
	.does li { min-width: 0; padding: clamp(20px, 2.2vw, 30px); border: 3px solid var(--ink); }
	.does .hot { background: var(--accent); color: var(--on-accent); }
	.dno { display: block; margin-bottom: 16px; font-size: clamp(40px, 4.4vw, 64px); font-weight: 700; line-height: 1; letter-spacing: -0.04em; }
	.does p { max-width: 32ch; }

	/* process */
	.evidence { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 40px clamp(32px, 5vw, 72px); margin-top: var(--gap-m); align-items: start; }
	.evidence .frame img { display: block; width: 100%; height: auto; }

	/* live: one big framed block as the last slide; lime on hover, pressed in on click */
	.live { display: flex; justify-content: space-between; align-items: center; gap: 24px; margin-top: var(--gap-m); padding: clamp(24px, 3vw, 44px); border: 3px solid var(--ink); box-shadow: 8px 8px 0.6px var(--hard); color: var(--ink); text-decoration: none; transition: background-color 0.15s, color 0.15s, transform 0.15s, box-shadow 0.15s; }
	.live .small-label { display: block; margin-bottom: 12px; }
	.live strong { display: block; font-size: clamp(32px, 4.4vw, 64px); font-weight: 900; font-stretch: 75%; line-height: 0.95; letter-spacing: -0.02em; text-transform: uppercase; }
	.live-arrow { font-size: clamp(40px, 4.4vw, 64px); line-height: 1; transition: transform 0.2s; }
	.live:hover { background: var(--accent); color: var(--on-accent); }
	.live:hover .small-label { color: inherit; }
	.live:hover .live-arrow { transform: translate(4px, -4px); }
	.live:focus-visible { outline: 3px solid var(--ink); outline-offset: 6px; }
	.live:active { transform: translate(4px, 4px); box-shadow: 4px 4px 0.6px var(--hard); }

	@media (max-width: 1100px) {
		.does { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@media (max-width: 767px) {
		/* phones: the label gets its own line, dots and arrows share the next one */
		.where { flex-basis: 100%; }
		.nav { width: 100%; justify-content: space-between; }
		.does, .evidence { grid-template-columns: minmax(0, 1fr); }
		.evidence { gap: 40px; margin-top: 40px; }
		/* the dots share the width that is left next to the arrows */
		.dots { flex: 1; min-width: 0; }
		.dot { flex: 1 1 0; width: auto; max-width: 36px; min-width: 0; }
		.dot span { width: min(24px, 100% - 6px); }
	}
	/* tablets sideways: the four blocks go back into one row, the width is there (the hero fit is CasePlateHead's) */
	@media (hover: none) and (orientation: landscape) and (min-width: 900px) and (max-height: 1050px) {
		.does { grid-template-columns: repeat(4, minmax(0, 1fr)); }
	}
	@media (prefers-reduced-motion: reduce) {
		.stage img { animation: none; }
		.live, .live-arrow { transition: none; }
		.live:hover .live-arrow { transform: none; }
	}
</style>
