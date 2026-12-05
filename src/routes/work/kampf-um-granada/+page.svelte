<script>
	import '$lib/components/case/case.css';
	import { base } from '$app/paths';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/case-kampf-um-granada.js';
	import CasePlateHead from '$lib/components/case/CasePlateHead.svelte';
	import CaseEnd from '$lib/components/case/CaseEnd.svelte';
	import { openViewer } from '$lib/components/case/viewer.svelte.js';
	import { reducedMotion } from '$lib/theme.svelte.js';

	const c = $derived(pick(copy));
	const img = (/** @type {string} */ f) => `${base}/img/case-kampf-um-granada/${f}`;
	/** @param {string} file @param {string} alt @param {string} cap @param {HTMLElement} from */
	const zoom = (file, alt, cap, from) => openViewer([{ src: img(file), alt, cap }], 0, from);

	/** The grade card stamps down once it scrolls into view. Without JS or with reduced motion it just sits there. */
	function stampIn(/** @type {HTMLElement} */ node) {
		if (reducedMotion() || !('IntersectionObserver' in window)) return;
		node.classList.add('armed');
		const io = new IntersectionObserver(
			([e]) => {
				if (!e.isIntersecting) return;
				node.classList.add('in');
				io.disconnect();
			},
			{ threshold: 0.6 }
		);
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}

	/* the page reads like a deck: every section is a slide with a visible number out of the total */
	const SLIDES = 3;
	const pad2 = (/** @type {number} */ n) => String(n).padStart(2, '0');
	const slideName = (/** @type {string} */ label) => label.replace(/^\s*\d{2}\s*[-—–]\s*/, '');
</script>

<svelte:head>
	<title>{c.meta} – Emir Ak</title>
	<meta property="og:title" content="{c.meta} – Emir Ak" />
	<link rel="preload" as="image" href={img('board.jpg')} />
</svelte:head>

<article class="case editorial kg">
	<CasePlateHead title="Kampf um Granada" lines={['Kampf um', 'Granada']} intro={c.intro} label={c.brief.label} contribution={c.brief.contribution} facts={c.facts} team={c.team} partners={c.partners} imgDir="case-kampf-um-granada" heroRatio={1600 / 897} heroWidth="78%">
		{#snippet hero()}
			<figure>
				<button class="photo image-open" type="button" aria-label="{c.design.zoom}: {c.design.boardCaption}" onclick={(e) => zoom('board.jpg', c.board, c.design.boardCaption, e.currentTarget)}><img src={img('board.jpg')} alt={c.board} width="1600" height="897" fetchpriority="high" /></button>
				<figcaption class="mono cs-cap">{c.sub}</figcaption>
			</figure>
		{/snippet}
	</CasePlateHead>

	<!-- Every section is a slide: a visible "01 / 03" kicker (case.css), one statement, one visual.
	     The sr-only label feeds the shared section index (CaseNav). -->
	{#snippet heading(label, title, id)}
		<p class="slide-no mono" aria-hidden="true"><span class="n">{label.slice(0, 2)}</span> / {pad2(SLIDES)}<span class="name">{slideName(label)}</span></p>
		<span class="cs-label sr-only">{label}</span>
		<h2 class="display t-h2" id={id}>{title}</h2>
	{/snippet}

	<!-- Three ideas between rules; learning by playing is the point, so it carries the accent. -->
	<section class="cs-sec" id="idea" aria-labelledby="idea-title">
		{@render heading(c.ideaLabel, c.ideaTitle, 'idea-title')}
		<ol class="idea">
			{#each c.idea as [t, d], i (t)}
				<li class:hot={i === 2} class:hatch={i === 2}>
					<span class="ino mono" aria-hidden="true">{pad2(i + 1)}</span>
					<h3>{t}</h3>
					<p>{d}</p>
				</li>
			{/each}
		</ol>
	</section>

	<!-- Who did what, then the two sides of the work: the pieces and the code. -->
	<section class="cs-sec" id="process" aria-labelledby="process-title">
		{@render heading(c.processLabel, c.processTitle, 'process-title')}
		<p class="lead">{c.processText}</p>
		<div class="evidence">
			{#each c.pics as p, i (p.img)}
				<figure>
					<button class="frame image-open" class:contain={p.contain} type="button" aria-label="{c.design.zoom}: {c.design.picCaptions[i]}" onclick={(e) => zoom(p.img, p.alt, c.design.picCaptions[i], e.currentTarget)}><img src={img(p.img)} alt={p.alt} loading="lazy" /></button>
					<figcaption>{c.design.picCaptions[i]}</figcaption>
				</figure>
			{/each}
		</div>
	</section>

	<!-- The grade is the punchline; the verdict and the sources follow it. -->
	<section class="cs-sec" id="result" aria-labelledby="result-title">
		{@render heading(c.resultLabel, c.design.resultTitle, 'result-title')}
		<div class="result">
			<div class="grade hatch" use:stampIn>
				<p class="small-label">{c.gradeLabel}</p>
				<p class="six">6</p>
				<p class="small-label note">{c.gradeNote}</p>
			</div>
			<div class="verdict">
				<p class="cs-statement takeaway">{c.resultLead}</p>
				<p>{c.resultText}</p>
			</div>
		</div>
		<p class="small-label sources">{c.sources}</p>
	</section>

	<CaseEnd slug="kampf-um-granada" />
</article>

<style>
	/* the rosette is drawn in lime for a black poster: on the white sheet it sits on a black plate */
	.kg :global(.head .title-art) { box-sizing: border-box; padding: clamp(6px, 0.9vw, 12px); background: var(--black); }
	:global(html[data-theme='dark']) .kg :global(.head .title-art),
	:global(html:is([data-game='elden'], [data-game='cyber'], [data-game='ds2'], [data-game='valheim'], [data-game='mw2'], [data-game='gta6'])) .kg :global(.head .title-art) { padding: 0; background: none; }
	.photo { aspect-ratio: 1600 / 897; }

	/* idea: three framed blocks with a big number each; learning by playing is the point, so it is the lime one */
	.idea { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(20px, 2.4vw, 36px); margin-top: var(--gap-m); align-items: stretch; }
	.idea li { min-width: 0; padding: clamp(22px, 2.4vw, 34px); border: 3px solid var(--ink); }
	.idea .hot { background: var(--accent); color: var(--on-accent); }
	.ino { display: block; margin-bottom: 18px; font-size: clamp(44px, 5vw, 76px); font-weight: 700; line-height: 1; letter-spacing: -0.04em; }
	.idea p { max-width: 38ch; }

	/* process: pieces and code side by side */
	.evidence { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 40px clamp(32px, 5vw, 72px); margin-top: 48px; align-items: start; }
	.evidence .frame { aspect-ratio: 16 / 10; overflow: hidden; }
	.evidence .frame img { display: block; width: 100%; height: 100%; object-fit: cover; }
	.evidence .contain { display: grid; place-items: center; padding: clamp(12px, 2vw, 24px); }
	.evidence .contain img { object-fit: contain; }

	/* result: the grade card stamps down next to the verdict */
	.result { display: grid; grid-template-columns: minmax(0, 340px) minmax(0, 1fr); gap: clamp(40px, 6vw, 96px); align-items: center; margin-top: 40px; padding-top: 40px; border-top: 3px solid var(--ink); }
	.grade { padding: clamp(20px, 2vw, 28px); border: 3px solid var(--ink); background: var(--accent); color: var(--on-accent); --hatch-o: 6px; }
	.grade .small-label { margin: 0; color: var(--on-accent); }
	.grade .note { margin-top: 8px; }
	/* .armed / .in are set at runtime by the in-view action: :global keeps Svelte from dropping them */
	.grade:global(.armed) { opacity: 0; }
	.grade:global(.armed.in) { opacity: 1; animation: stamp 0.45s cubic-bezier(0.2, 1.5, 0.5, 1) both; }
	@keyframes stamp {
		from { opacity: 0; transform: rotate(-8deg) scale(1.6); }
		40% { opacity: 1; }
	}
	.six { margin: 0; font-size: clamp(140px, 14vw, 200px); line-height: 0.9; font-weight: 850; letter-spacing: -0.05em; }
	.takeaway { max-width: 18ch; }
	.verdict p:not(.takeaway) { max-width: 58ch; margin-top: 24px; }
	.sources { margin: 56px 0 0; padding-top: 16px; border-top: 1px solid var(--ink); }

	@media (max-width: 1000px) {
		.idea { gap: 16px; }
	}
	@media (max-width: 767px) {
		.idea, .evidence, .result { grid-template-columns: minmax(0, 1fr); }
		.evidence { gap: 40px; margin-top: 40px; }
		.result { gap: 32px; padding-top: 28px; }
		.grade { max-width: 280px; }
		/* phones: the grade is simply there, no stamp-in */
		.grade:global(.armed), .grade:global(.armed.in) { opacity: 1; animation: none; }
		.sources { margin-top: 40px; }
	}
</style>
