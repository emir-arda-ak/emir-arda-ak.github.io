<script>
	import '$lib/components/case/case.css';
	import { base } from '$app/paths';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/case-digikick.js';
	import CasePlateHead from '$lib/components/case/CasePlateHead.svelte';
	import CaseEnd from '$lib/components/case/CaseEnd.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import Notebook from '$lib/components/case-digikick/Notebook.svelte';
	import { openViewer } from '$lib/components/case/viewer.svelte.js';
	import { inView } from '$lib/components/case/inView.js';
	import { slideClick } from '$lib/sfx.js';

	const c = $derived(pick(copy));
	const img = (/** @type {string} */ f) => `${base}/img/case-digikick/${f}`;
	/** @param {string} file @param {string} alt @param {string} cap @param {HTMLElement} from */
	const zoom = (file, alt, cap, from) => openViewer([{ src: img(file), alt, cap }], 0, from);
	const folder = $derived(c.result[0]);
	/** Start the explainer quiet; the viewer can still turn it up. */
	const quiet = (/** @type {HTMLVideoElement} */ video) => { video.volume = 0.25; };

	/* process log: any photo opens the viewer with all nine, so it pages on from there */
	/** @param {number} i @param {HTMLElement} from */
	const trailZoom = (i, from) => openViewer(c.process.map((p) => ({ src: img(p.img), alt: p.alt, cap: `${p.b} ${p.t}` })), i, from);
	/* the two decisions sit at their place in the trail: photo 03 (the phone) and 04 (the passwords) */
	const decisionAt = $derived(/** @type {Record<number, (typeof c.decisions)[number]>} */ ({ 2: c.decisions[0], 3: c.decisions[1] }));

	/* process: one photo at a time, like the EmirPi-Boy build log. Tabs on top, ← → next to the text, swipe on the photo */
	let step = $state(0);
	const cur = $derived(c.process[step]);
	const curDecision = $derived(decisionAt[step]);
	/** @type {number | null} */
	let px = null;
	let swiped = false;
	/** @param {number} i */
	function goStep(i) {
		const to = Math.max(0, Math.min(c.process.length - 1, i));
		if (to === step) return;
		slideClick();
		step = to;
	}
	/** @param {KeyboardEvent} e  arrow keys move along the steps, Home/End jump to the ends */
	function stepKeys(e) {
		const last = c.process.length - 1;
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


	/* the page reads like a deck: every section is a slide with a visible number out of the total */
	const SLIDES = 5;
	const pad2 = (/** @type {number} */ n) => String(n).padStart(2, '0');
	const slideName = (/** @type {string} */ label) => label.replace(/^\s*\d{2}\s*[-—–]\s*/, '');
</script>

<svelte:head>
	<title>{c.meta} – Emir Ak</title>
	<meta property="og:title" content="{c.meta} – Emir Ak" />
	<link rel="preload" as="image" href={img('r-folder-landscape.jpg')} />
</svelte:head>

<article class="case editorial dk">
	<CasePlateHead title="DigiKick" intro={c.intro} label={c.brief.label} contribution={c.brief.contribution} facts={c.facts} team={c.team} partners={c.partners} imgDir="case-digikick" heroRatio={4 / 3} heroWidth="64%">
		{#snippet hero()}
			<figure class="product">
				<button class="photo image-open" type="button" aria-label="{c.design.zoom}: {c.design.heroCaption}" onclick={(e) => zoom('r-folder-landscape.jpg', folder.alt, c.design.heroCaption, e.currentTarget)}><img src={img('r-folder-landscape.jpg')} alt={folder.alt} width="1024" height="768" fetchpriority="high" /></button>
				<figcaption class="mono cs-cap">{folder.cap}</figcaption>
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

	<!-- The method is a sequence: solve, write, look it up. Each step shows its page of the notebook. -->
	<section class="cs-sec" id="how-it-works" aria-labelledby="how-title">
		{@render heading(c.howLabel, c.howTitle, 'how-title')}
		<p class="lead">{c.pitch}</p>
		<ol class="how">
			{#each c.how as [title, text], i (title)}
				{@const photo = c.howPics[i]}
				<li>
					<span class="step-no mono" aria-hidden="true">{pad2(i + 1)}</span>
					<h3>{title}</h3>
					<p>{text}</p>
					{#if i < 2}<span class="sequence-arrow" aria-hidden="true">→</span>{/if}
					<figure>
						<button class="frame image-open" type="button" aria-label="{c.design.zoom}: {photo.b}" onclick={(e) => zoom(photo.img, photo.alt, photo.t, e.currentTarget)}><img src={img(photo.img)} alt={photo.alt} loading="lazy" style="object-position:{photo.pos}" /></button>
						<figcaption>{photo.t}</figcaption>
					</figure>
				</li>
			{/each}
		</ol>
		<!-- the HSLU explainer: the method in two minutes, same player frame as the Chessica demo -->
		<figure class="film">
			<div class="video">
				<!-- svelte-ignore a11y_media_has_caption -->
				<video src={img('anleitung.mp4')} poster={img('anleitung-poster.jpg')} controls playsinline preload="none" use:quiet aria-label={c.video.aria}></video>
			</div>
			<figcaption class="mono cs-cap">{c.video.cap}</figcaption>
		</figure>
	</section>

	<!-- The notebook, page by page, with shortcuts to the useful spreads. -->
	<section class="cs-sec" id="notebook" aria-labelledby="notebook-title">
		{@render heading(c.book.sectionLabel, c.book.title, 'notebook-title')}
		<p class="lead">{c.book.text}</p>
		<p class="small-label format">{c.book.label}</p>
		<Notebook c={c.book} />
	</section>

	<!-- Who did what: the shared work as one bar across both, then each person's focus. -->
	<section class="cs-sec" id="roles" aria-labelledby="roles-title">
		{@render heading(c.rolesLabel, c.rolesTitle, 'roles-title')}
		<div class="roles" use:inView>
			<p class="together"><span class="small-label">{c.together[0]}</span><span>{c.together[1]}</span></p>
			{#each c.team as person, i (person.name)}
				<article class="person" class:mine={i === 0}>
					<header>
						<span class="av" aria-hidden="true">{#if person.initials}{person.initials}{:else}<Logo size={34} />{/if}</span>
						<div><h3 class="t-h3">{person.name}</h3><p class="t-meta">{person.role}</p></div>
					</header>
					<p class="focus"><span class="small-label">{c.focus}</span><span class="word">{c.foci[i]}</span></p>
					<p class="t-body">{c.processText[i]}</p>
				</article>
			{/each}
		</div>
	</section>

	<!-- The whole process, photo by photo. Two steps are decisions the prototypes forced. -->
	<section class="cs-sec" id="process" aria-labelledby="process-title">
		{@render heading(c.processLabel, c.processTitle, 'process-title')}
		<!-- one step at a time, same build log as EmirPi-Boy: tabs on top (← → between them), prev/next next to the text,
		     swipe on the photo. The photo opens all nine in the viewer. -->
		<div class="log">
			<div class="track" role="tablist" aria-label={c.steps.aria}>
				{#each c.process as p, i (p.img)}
					<button data-sfx="off" type="button" role="tab" id="step-tab-{i}" class="seg" class:on={i === step} class:done={i < step} class:is-decision={decisionAt[i]} aria-selected={i === step} aria-controls="step-panel" tabindex={i === step ? 0 : -1} onclick={() => goStep(i)} onkeydown={stepKeys}>
						<span class="mono">{pad2(i + 1)}</span><span class="st">{p.b}</span>
					</button>
				{/each}
			</div>
			{#key step}
				<div class="panel" id="step-panel" role="tabpanel" tabindex="-1" aria-labelledby="step-tab-{step}" onpointerdown={(e) => (px = e.clientX)} onpointerup={swipe} onpointercancel={() => (px = null)}>
					<div class="media">
						<button class="frame image-open" type="button" aria-label="{c.design.zoom}: {cur.b}" onclick={(e) => !swiped && trailZoom(step, e.currentTarget)}><img src={img(cur.img)} alt={cur.alt} style="object-position:{cur.pos}" draggable="false" /></button>
					</div>
					<div class="text">
						<p class="small-label count">{c.steps.word} {pad2(step + 1)} / {pad2(c.process.length)}{curDecision ? ` · ${c.design.decision}` : ''}</p>
						{#if curDecision}
							<h3 class="t-h3">{curDecision.title}</h3>
							<div class="pair">
								<div class="finding"><p class="small-label">{c.design.finding}</p><p>{curDecision.observation}</p></div>
								<span class="arrow" aria-hidden="true">↓</span>
								<div class="decision"><p class="small-label">{c.design.decision}</p><p><strong>{curDecision.choice}</strong> {curDecision.effect}</p></div>
							</div>
						{:else}
							<h3 class="t-h3">{cur.b}</h3>
							<p class="step-text">{cur.t}</p>
						{/if}
						<div class="nav">
							<button data-sfx="off" type="button" class="btn-ghost" aria-label={c.steps.prev} disabled={step === 0} onclick={() => goStep(step - 1)}>←</button>
							<button data-sfx="off" type="button" class="btn-ghost" aria-label={c.steps.next} disabled={step === c.process.length - 1} onclick={() => goStep(step + 1)}>→</button>
						</div>
					</div>
				</div>
			{/key}
		</div>
	</section>

	<!-- The finished folder is the hero above; here it goes out to the people it is for. -->
	<section class="cs-sec" id="result" aria-labelledby="result-title">
		{@render heading(c.resultLabel, c.resultTitle, 'result-title')}
		<p class="lead">{c.resultText}</p>
		<div class="evidence event">
			{#each c.result.slice(1) as photo, i (photo.img)}
				<figure>
					<button class="frame image-open" type="button" aria-label="{c.design.zoom}: {c.design.resultCaptions[i]}" onclick={(e) => zoom(photo.img, photo.alt, c.design.resultCaptions[i], e.currentTarget)}><img src={img(photo.img)} alt={photo.alt} loading="lazy" width="1200" height="900" style="object-position:{photo.pos}" /></button>
					<figcaption>{c.design.resultCaptions[i]}</figcaption>
				</figure>
			{/each}
		</div>
	</section>

	<CaseEnd slug="digikick" />
</article>

<style>
	/* The finished object: the folder photo turned on its side (r-folder-landscape.jpg), so the hero is a
	   landscape like on the other cases; the upright original stays in the results gallery. */
	.photo { aspect-ratio: 4 / 3; }
	@media (min-width: 721px) {
		.dk :global(.head.visual .top) { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); }
	}
	/* A continuous sequence: each step, then the page of the notebook it happens on. */
	.how { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: repeat(4, auto); margin-top: var(--gap-m); border-top: 3px solid var(--ink); }
	/* the step number is the slide's rhythm: 01, 02, 03 large above each step */
	.step-no { display: block; margin-bottom: 14px; font-size: clamp(44px, 5vw, 76px); font-weight: 700; line-height: 1; letter-spacing: -0.04em; }
	/* number, title, text and photo share rows across the three steps (subgrid), so the photos start on one line */
	.how li { min-width: 0; position: relative; display: grid; grid-row: span 4; grid-template-rows: subgrid; align-content: start; padding: 28px 36px 0 0; }
	.how li + li { padding-left: 32px; border-left: 1px solid var(--ink); }
	.how li:last-child { padding-right: 0; }
	.how p { max-width: 38ch; }
	.how figure { padding-top: 32px; }
	.how .frame { aspect-ratio: 4 / 5; overflow: hidden; border-width: 3px; }
	.how .frame img { height: 100%; object-fit: cover; }
	/* the explainer video below the three steps, framed like the Chessica demo */
	.film { width: min(100%, 1040px); margin: var(--gap-l) 0 0; }
	.video { aspect-ratio: 16 / 9; border: 3px solid var(--ink); background: var(--black); box-shadow: 6px 6px 0.6px var(--hard); overflow: hidden; }
	video { display: block; width: 100%; height: 100%; object-fit: contain; }
	.film figcaption { margin-top: 12px; }
	.format { margin: 24px 0 0; }
	/* roles: one frame, the shared work as an ink bar across the top, then two columns split by a 3px rule */
	.roles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 40px; border: 3px solid var(--ink); background: var(--card); box-shadow: 6px 6px 0.6px var(--hard); }
	.together { grid-column: 1 / -1; display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 24px; margin: 0; padding: 14px clamp(20px, 2.5vw, 36px); background: var(--ink); color: var(--paper); font: 600 14px / 1.4 var(--mono); }
	.together .small-label { padding: 2px 6px; background: var(--accent); color: var(--on-accent); }
	.person { display: flex; flex-direction: column; min-width: 0; padding: clamp(24px, 3vw, 40px); }
	.person + .person { border-left: 3px solid var(--ink); }
	.person header { display: flex; align-items: center; gap: 16px; }
	.person h3 { margin: 0; }
	.person .t-meta { margin: 4px 0 0; }
	/* avatars are rubber stamps, not buttons: filled, no button frame, a double inner rule, slightly askew.
	   They stamp down once when the roles scroll in (inView) and swing when you point at the person. Cursor stays plain. */
	.av { flex: none; display: grid; place-items: center; width: 56px; height: 56px; background: var(--ink); color: var(--paper); box-shadow: inset 0 0 0 3px var(--ink), inset 0 0 0 5px var(--paper); font: 700 16px / 1 var(--mono); rotate: 4deg; }
	.mine .av { background: var(--accent); color: var(--on-accent); box-shadow: inset 0 0 0 3px var(--accent), inset 0 0 0 5px var(--black); rotate: -4deg; }
	/* .armed / .in come from inView at runtime: :global keeps Svelte from dropping them */
	.roles:global(.armed) .av { opacity: 0; }
	.roles:global(.armed.in) .av { opacity: 1; animation: av-stamp 0.45s cubic-bezier(0.2, 1.5, 0.5, 1) both; }
	.roles:global(.armed.in) .person + .person .av { animation-delay: 0.18s; }
	@keyframes av-stamp {
		from { opacity: 0; transform: scale(1.8) rotate(-10deg); }
		40% { opacity: 1; }
	}
	/* pointing at the person: the stamp swings the other way with a little spring (rotate/scale, so it never restarts the stamp animation) */
	.av { transition: rotate 0.35s cubic-bezier(0.3, 1.8, 0.5, 1), scale 0.35s cubic-bezier(0.3, 1.8, 0.5, 1); }
	@media (hover: hover) {
		.roles .person:hover .av { rotate: -6deg; scale: 1.08; }
		.roles .person.mine:hover .av { rotate: 6deg; }
	}
	.focus { display: grid; gap: 8px; margin: clamp(28px, 3vw, 40px) 0 0; padding-top: 20px; border-top: 1px solid var(--ink); }
	/* the focus word is the column's headline: same wide caps as the section titles */
	.word { justify-self: start; font-size: clamp(36px, 4.6vw, 64px); font-weight: 900; font-stretch: 125%; line-height: 0.95; letter-spacing: -0.02em; text-transform: uppercase; overflow-wrap: anywhere; }
	.mine .word { background: var(--accent); color: var(--on-accent); padding: 0 8px; margin-left: -8px; }
	.person .t-body { max-width: 55ch; margin: 24px 0 0; }
	.evidence { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: clamp(32px, 5vw, 72px); margin-top: 56px; }
	/* process: a build log like EmirPi-Boy. Nine segments as a track (lime = now, ink rule = done), one panel below.
	   The two decision steps carry a small lime corner in the track. */
	.log { margin-top: 48px; border: 3px solid var(--ink); background: var(--card); box-shadow: 6px 6px 0.6px var(--hard); }
	.track { display: grid; grid-template-columns: repeat(9, minmax(0, 1fr)); border-bottom: 3px solid var(--ink); }
	.seg {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 6px;
		min-width: 0;
		min-height: 64px;
		padding: 12px 12px 14px;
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
	.seg.is-decision::after { content: ''; position: absolute; top: 0; right: 0; width: 12px; height: 12px; background: var(--accent); border-left: 1px solid var(--ink); border-bottom: 1px solid var(--ink); }
	.seg.is-decision.on::after { background: var(--ink); }
	.st { font-size: 13px; font-weight: 700; line-height: 1.25; letter-spacing: -0.01em; overflow-wrap: anywhere; }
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
	.media .frame { display: block; width: 100%; aspect-ratio: 4 / 3; overflow: hidden; border: 0; }
	.media .frame img { display: block; width: 100%; height: 100%; object-fit: cover; user-select: none; }
	.text { display: flex; flex-direction: column; min-width: 0; padding: clamp(20px, 2.5vw, 36px); }
	.count { margin: 0 0 12px; }
	.text h3 { margin: 0; }
	.step-text { max-width: 52ch; margin: 12px 0 0; }
	/* a decision step: finding, arrow down, decision (lime rule) */
	.pair { display: grid; gap: 10px; margin-top: 20px; }
	.pair p { margin: 0; }
	.pair .small-label { margin-bottom: 6px; }
	.arrow { font: 700 18px / 1 var(--mono); }
	.decision { padding: 14px 16px; background: var(--paper); border-left: 5px solid var(--accent); }
	.nav { display: flex; gap: 8px; margin-top: auto; padding-top: 24px; }
	.nav .btn-ghost:disabled { opacity: 0.35; cursor: var(--cur-no, not-allowed); background: transparent; color: var(--ink); }
	/* the arrows sit up top next to the step count on every screen (as on Chessica), so a long text or a
	   taller picture can't push them around */
	.text { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; align-content: start; column-gap: 12px; }
	.text > * { grid-column: 1 / -1; }
	.text > .count { grid-row: 1; grid-column: 1; margin: 0; }
	.text > .nav { grid-row: 1; grid-column: 2; margin: 0; padding: 0; }
	.text > .count + * { margin-top: 16px; }
	/* result: the presentation photo leads, wider and lifted with a hard shadow; the room shot beside it */
	.event { grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); align-items: start; margin-top: var(--gap-m); }
	.event figure:first-child .frame { box-shadow: 6px 6px 0.6px var(--hard); border-width: 3px; }
	@media (max-width: 1100px) {
		/* nine titles no longer fit side by side: numbers only, the title is in the panel */
		.seg { align-items: center; justify-content: center; padding-inline: 4px; }
		.st { display: none; }
	}
	@media (max-width: 1000px) {
		.how li { padding-right: 24px; }
		.how li + li { padding-left: 24px; }
	}
	@media (max-width: 767px) {
		.how, .roles, .evidence { grid-template-columns: minmax(0, 1fr); }
		.how li, .how li + li { border-left: 0; padding: 24px 0 32px; }
		.how li + li { border-top: 1px solid var(--ink); }
		.how .sequence-arrow { top: auto; bottom: -14px; left: 0; right: auto; transform: rotate(90deg); }
		.how figure { padding-top: 24px; }
		.how .frame { aspect-ratio: 1 / 1; }
		.person + .person { border-left: 0; border-top: 3px solid var(--ink); }
		/* phone: the focus word follows the section titles' phone size, so RECHERCHE stays whole */
		.word { font-size: clamp(24px, 8.2vw, 36px); font-stretch: 110%; overflow-wrap: normal; }
		.evidence { gap: 40px; margin-top: 40px; }
		/* phone: the track keeps only the numbers, the title is in the panel */
		.log { margin-top: 40px; }
		.seg { align-items: center; min-height: 48px; padding: 12px 2px; }
		.st { display: none; }
		.panel { grid-template-columns: minmax(0, 1fr); }
		.media { border-right: 0; border-bottom: 3px solid var(--ink); }
	}
	/* tablets held sideways: the step photos less tall, the video sized by the height and centred */
	@media (hover: none) and (orientation: landscape) and (min-width: 900px) and (max-height: 1050px) {
		.how li { padding-top: 20px; }
		.how figure { padding-top: 20px; }
		.how .frame { aspect-ratio: 4 / 3; }
		.film { max-width: calc((100svh - 110px) * 16 / 9); margin-inline: auto; }
	}
	/* touch screens and narrow windows: the avatars are simply there, no stamp when the roles scroll in */
	@media (hover: none), (max-width: 1100px) {
		.roles:global(.armed) .av { opacity: 1; }
		.roles:global(.armed.in) .av { animation: none; }
	}
	@media (prefers-reduced-motion: reduce) {
		.seg { transition: none; }
		.panel { animation: none; }
	}
</style>
