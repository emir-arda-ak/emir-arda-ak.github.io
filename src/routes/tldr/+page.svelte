<script>
	import { base } from '$app/paths';
	import { t, pick, i18n } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/tldr.js';
	import workCopy from '$lib/i18n/pages/work.js';
	import careerCopy from '$lib/i18n/pages/career.js';
	import { projects } from '$lib/config.js';
	import { projects as wall } from '$lib/components/work/projects.js';
	import TldrContact from '$lib/components/tldr/TldrContact.svelte';
	import Icon from '$lib/components/tldr/Icon.svelte';
	import { onMount } from 'svelte';
	import { mode, rememberMode } from '$lib/mode.svelte.js';

	// landing here (a shared link, the menu) switches the session to TL;DR, so the header follows.
	// The section links scroll smoothly (html:has(.tldr) below; app.css turns it off for reduced motion).
	onMount(() => {
		if (mode.v !== 'tldr') rememberMode('tldr');
	});

	/** The short version: who, work, career, contact. Only facts that already exist on the fun pages. */
	const c = $derived(pick(copy).page);
	const w = $derived(pick(workCopy));
	const career = $derived(pick(careerCopy));
	function span(/** @type {{dep: string, end: string, live?: boolean}} */ s) {
		const end = s.live ? c.now : s.end === '????' ? c.future : s.end;
		return s.dep === end ? s.dep : `${s.dep}–${end}`;
	}

	/** category per project (hardware, web, research, game) from the poster wall → its icon */
	const catIcon = { hardware: 'chip', web: 'web', research: 'search', game: 'game' };
	const cat = (/** @type {string} */ slug) => /** @type {keyof typeof catIcon} */ (wall.find((p) => p.slug === slug)?.cat ?? 'web');

	/**
	 * The career board as a profile: one block per line (work, education, civil protection), in it one
	 * entry per place with its roles underneath, newest first (the board's own grouping and order).
	 */
	const lineIcon = { job: 'briefcase', edu: 'cap', svc: 'civil' };
	const thisYear = new Date().getFullYear();
	/** the board writes in capitals; the profile reads in normal case (acronyms stay as they are) */
	const keep = { MA: 'MA', BSC: 'BSc', EFZ: 'EFZ', GIBZ: 'GIBZ', HSLU: 'HSLU' };
	const tidy = (/** @type {string} */ v) =>
		v !== v.toUpperCase()
			? v
			: v.replace(/[\p{L}]+/gu, (w) => keep[/** @type {keyof typeof keep} */ (w)] ?? w.charAt(0) + w.slice(1).toLowerCase());
	// The German profile spells out names and degrees that are abbreviated on the departure board.
	const germanPlaces = {
		'SEOUL NATIONAL UNIV.': 'Seoul National University',
		'ZIVILSCHUTZ KANTON ZUG': 'Zivilschutz Kanton Zug'
	};
	/** logos per place, keyed by the board name (same in EN and DE); places without one keep the line's icon */
	const logos = {
		'HOCHSCHULE LUZERN': { src: 'logo-hslu.png', wide: true },
		'SEOUL NATIONAL UNIV.': { src: 'logo-snu.webp', wide: false },
		GIBZ: { src: 'logo-gibz.webp', wide: true },
		SIEMENS: { src: 'logo-siemens.webp', wide: true },
		// white mark on black: its own square, filling the plate
		AKENTUR: { src: 'logo-akentur.webp', wide: false, fill: true }
	};
	const placeName = (/** @type {string} */ name) =>
		i18n.lang === 'en' ? tidy(name) : (germanPlaces[/** @type {keyof typeof germanPlaces} */ (name)] ?? tidy(name));
	const germanTitles = {
		'MA DIGITAL IDEATION': 'Digital Ideation (Master of Arts)',
		'BSC INFORMATIK': 'Informatik (Bachelor of Science)'
	};
	// Put the degree into the profile title so it does not need its own line.
	const degree = new Set(['Bachelor of Science', 'Master of Arts']);
	const spell = (/** @type {{ title: string, sub: string }} */ s) =>
		(i18n.lang === 'en' ? undefined : germanTitles[/** @type {keyof typeof germanTitles} */ (s.title)]) ??
		(degree.has(s.sub) ? `${s.sub} in ${tidy(s.title.replace(/^\S+\s+/, ''))}` : tidy(s.title));
	const profile = $derived(
		/** @type {const} */ (['job', 'edu', 'svc']).map((k) => ({
			k,
			places: career.rows
				.filter((r) => r.cat === k)
				.map((r) => ({
					name: placeName(r.dest),
					logo: logos[/** @type {keyof typeof logos} */ (r.dest)],
					sub: r.sub,
					roles: r.subs.map((s) => ({ ...s, sub: degree.has(s.sub) ? '' : s.sub, title: spell(s), future: Number(s.dep) > thisYear }))
				}))
		}))
	);
	/** what is running right now (live, or not over before this year), with its place: the side column's "now" */
	const running = $derived(
		profile.flatMap((b) =>
			b.places.flatMap((pl) =>
				pl.roles
					.filter((r) => !r.future && (r.live || Number(r.end) >= thisYear))
					.map((r) => ({ k: b.k, title: r.title, place: pl.name, when: span(r) }))
			)
		)
	);

	/** at a glance: the current job, the current degree and where it all started (all from the career board) */
	const glance = $derived.by(() => {
		const subs = career.rows.flatMap((r) => r.subs.map((s) => ({ ...s, cat: r.cat, place: r.dest })));
		const job = subs.find((s) => s.cat === 'job' && s.live);
		const study = subs.find((s) => s.cat === 'edu' && s.remark);
		const first = subs.filter((s) => s.cat === 'job').at(-1);
		const logo = (/** @type {string} */ place) => logos[/** @type {keyof typeof logos} */ (place)];
		return /** @type {{icon: string, logo?: {src: string, wide: boolean, fill?: boolean}, k: string, v: string, d: string}[]} */ (
			[
				job && { icon: 'briefcase', logo: logo(job.place), k: c.nowLabel, v: i18n.lang === 'en' ? job.title : spell(job), d: `${job.place} · ${span(job)}` },
				study && { icon: 'cap', logo: logo(study.place), k: c.study, v: i18n.lang === 'en' ? study.title : spell(study), d: `${study.place} · ${span(study)}` },
				first && { icon: 'bolt', logo: logo(first.place), k: c.start, v: i18n.lang === 'en' ? first.title : spell(first), d: `${first.place} · ${span(first)}` }
			].filter(Boolean)
		);
	});
</script>

<svelte:head><title>{c.title}</title><meta property="og:title" content="{c.title}" /></svelte:head>

<article class="tldr">
	<header class="head">
		<div class="who">
			<p class="t-kicker kick"><Icon name="list" size={16} />{c.kicker}</p>
			<h1 class="display t-h1">Emir Ak</h1>
			<p class="line">{t().hero.line}</p>
			<p class="t-body intro">{t().about.intro}</p>
		</div>
		<aside class="glance" aria-labelledby="tldr-glance">
			<h2 id="tldr-glance" class="t-kicker">{c.glance}</h2>
			<dl>
				{#each glance as g (g.k)}
					<div>
						{#if g.logo}
							<span class="gi plate" class:fill={g.logo.fill} aria-hidden="true"><img src="{base}/img/tldr/{g.logo.src}" alt="" decoding="async" /></span>
						{:else}
							<span class="gi"><Icon name={g.icon} size={22} /></span>
						{/if}
						<dt class="t-meta">{g.k}</dt>
						<dd><strong>{g.v}</strong><span class="t-meta">{g.d}</span></dd>
					</div>
				{/each}
			</dl>
		</aside>
	</header>

	<nav class="jump" aria-label={c.jump}>
		<a href="#work"><Icon name="tag" size={18} />{c.work} <span class="t-meta">{c.workCount}</span></a>
		<a href="#career"><Icon name="briefcase" size={18} />{c.career}</a>
		<a href="#contact"><Icon name="mail" size={18} />{c.contact}</a>
	</nav>

	<section id="work" class="sec" aria-labelledby="tldr-work">
		<div class="sec-head">
			<h2 id="tldr-work" class="display t-h2">{c.work}</h2>
			<span class="t-meta">{c.workCount}</span>
		</div>
		<ol class="projects">
			{#each projects as p, i (p.slug)}
				{@const it = w.items[p.slug]}
				<li>
					<a class="card" href="{base}/work/{p.slug}/">
						<span class="thumb"><img src="{base}/img/tldr/{p.slug}.webp" alt="" loading="lazy" decoding="async" width="720" height="450" /></span>
						<span class="body">
							<span class="top t-meta">
								<span class="n">{String(i + 1).padStart(2, '0')}</span>
								<span class="tag"><Icon name={catIcon[cat(p.slug)]} size={16} />{it.tag}</span>
							</span>
							<span class="t-h3 name">{p.title}</span>
							<span class="txt">{it.text}</span>
							<span class="foot t-meta">
								<span class="m"><Icon name="user" size={15} />{it.role}</span>
								<span class="m"><Icon name="calendar" size={15} />{p.year}</span>
								<span class="go" aria-hidden="true"><Icon name="arrow" size={22} /></span>
							</span>
						</span>
					</a>
				</li>
			{/each}
		</ol>
	</section>

	<section id="career" class="sec" aria-labelledby="tldr-career">
		<div class="career">
			<!-- the side column: title, the three blocks as an index, and what is running now -->
			<aside class="c-side">
				<h2 id="tldr-career" class="display t-h2">{c.career}</h2>
				<ul class="c-index">
					{#each profile as block (block.k)}
						<li>
							<a class={block.k} href="#career-{block.k}">
								<span class="mark" aria-hidden="true"><Icon name={lineIcon[block.k]} size={18} /></span>
								<span class="ix-l">{c.cats[block.k]}</span>
								<span class="ix-n">{block.places.length}</span>
							</a>
						</li>
					{/each}
				</ul>
				<!-- what is running now: a plain label, then a readout plate with one compartment per role,
				     its line's colour as a strip on the left. Static: hatched, no hard shadow. -->
				<section class="c-now" aria-labelledby="tldr-now">
					<h3 id="tldr-now" class="t-kicker">{c.nowLabel}</h3>
					<ol class="hatch">
						{#each running as r, i (i)}
							<li class={r.k}>
								<p class="now-meta"><span>{c.cats[r.k]}</span><span>{r.when}</span></p>
								<p class="now-title" lang={r.k === 'svc' ? 'de' : undefined}>{r.title}</p>
								<p class="now-place">{r.place}</p>
							</li>
						{/each}
					</ol>
				</section>
			</aside>
		<div class="profile">
			{#each profile as block (block.k)}
				<section id="career-{block.k}" class="block {block.k}" aria-labelledby="pf-{block.k}">
					<h3 id="pf-{block.k}" class="block-h"><Icon name={lineIcon[block.k]} size={20} />{c.cats[block.k]}</h3>
					<ul class="places">
						{#each block.places as pl, i (i)}
							<li class="place" class:multi={pl.roles.length > 1}>
								{#if pl.logo}
									<span class="logo plate" class:wide={pl.logo.wide} class:fill={'fill' in pl.logo} aria-hidden="true"><img src="{base}/img/tldr/{pl.logo.src}" alt="" loading="lazy" decoding="async" /></span>
								{:else}
									<span class="logo" aria-hidden="true"><Icon name={lineIcon[block.k]} size={22} /></span>
								{/if}
								<div class="pl-body">
									<p class="pl-name">{pl.name}</p>
									<p class="pl-sub">{pl.sub}</p>
									<ol class="roles">
										{#each pl.roles as r, j (j)}
											<li class="role-i" class:live={r.live} class:future={r.future}>
												<!-- the civil protection ranks are German words: hyphenate them as German -->
												<p class="role" lang={block.k === 'svc' ? 'de' : undefined}>{r.title}</p>
												<p class="dates">{span(r)}</p>
												{#if r.sub}<p class="desc">{r.sub}</p>{/if}
											</li>
										{/each}
									</ol>
								</div>
							</li>
						{/each}
					</ul>
				</section>
			{/each}
		</div>
		</div>
	</section>

	<section id="contact" class="sec end" aria-labelledby="tldr-contact">
		<div class="end-l">
			<h2 id="tldr-contact" class="display t-h2">{c.contact}</h2>
			<p class="t-lead">{'contactNote' in c ? c.contactNote : `${t().navMobile.intro} ${t().navMobile.intro2}`}</p>
		</div>
		<TldrContact {c} />
	</section>

	<p class="fun t-meta"><Icon name="dial" size={18} />{c.funNote} <a href="{base}/">{c.funCta} →</a></p>
</article>

<style>
	.tldr {
		--civil-orange: #ed6806;
		--civil-blue: #0076bf;
		max-width: calc(var(--content) + 2 * var(--gutter));
		margin: 0 auto;
		padding: var(--page-top) var(--gutter) var(--sec-end);
		overflow-x: clip;
	}
	.kick,
	.fun {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	/* ── head: who on the left, the facts card on the right ── */
	.head {
		display: grid;
		grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		gap: clamp(32px, 5vw, 80px);
		align-items: end;
	}
	.line {
		max-width: 26ch;
		margin: 20px 0 0;
		font-size: clamp(22px, 2.2vw, 30px);
		font-weight: 750;
		line-height: 1.2;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.intro {
		max-width: 62ch;
		margin: 20px 0 0;
	}
	.glance {
		padding: clamp(20px, 2.4vw, 28px);
		background: var(--card);
		border: var(--rule) solid var(--ink);
	}
	.glance h2 {
		margin: 0 0 8px;
	}
	.glance dl {
		margin: 0;
	}
	.glance dl > div {
		display: grid;
		grid-template-columns: 44px minmax(0, 1fr);
		column-gap: 14px;
		padding: 14px 0;
		border-top: 1px solid var(--ink);
	}
	.gi {
		grid-row: span 2;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		background: var(--accent);
		color: var(--on-accent);
		border: 2px solid var(--black);
	}
	/* a real logo replaces the lime icon square: white plate in both modes, like the career list */
	.gi.plate {
		padding: 4px;
		background: #fff;
	}
	.gi.plate.fill {
		padding: 0;
		background: var(--black);
	}
	.gi.plate img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.glance dt {
		align-self: end;
	}
	.glance dd {
		display: grid;
		gap: 2px;
		margin: 0;
	}
	.glance strong {
		font-size: 17px;
		font-weight: 750;
		line-height: 1.25;
		text-transform: uppercase;
		letter-spacing: 0.01em;
	}

	/* ── jump bar ── */
	.jump {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		margin-top: clamp(40px, 5vw, 64px);
		padding: 16px 0;
		border-block: var(--rule) solid var(--ink);
	}
	.jump a {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		min-height: 44px;
		padding: 0 16px;
		color: var(--ink);
		background: var(--card);
		border: 2px solid var(--ink);
		box-shadow: 3px 3px 0.6px var(--hard);
		font-family: var(--mono);
		font-size: 13px;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		text-decoration: none;
		transition: transform 0.15s, box-shadow 0.15s;
	}
	.jump a .t-meta {
		color: inherit;
		opacity: 0.75;
	}
	.jump a:hover,
	.jump a:focus-visible {
		background: var(--accent);
		color: var(--on-accent);
		border-color: var(--black);
		transform: translate(-2px, -2px);
		box-shadow: 5px 5px 0.6px var(--hard);
	}
	.jump a:active {
		transform: translate(3px, 3px);
		box-shadow: 0 0 0 var(--hard);
	}

	/* ── sections ── */
	.sec {
		padding-top: clamp(64px, 7vw, 104px);
		scroll-margin-top: calc(var(--header-h) - clamp(32px, 4vw, 72px));
	}
	.sec-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: clamp(24px, 3vw, 40px);
	}
	.sec-head h2 {
		margin: 0;
	}
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* ── work: two columns of cards, picture on the left ── */
	.projects {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(20px, 2.4vw, 32px);
	}
	.card {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		height: 100%;
		color: var(--ink);
		background: var(--card);
		border: var(--rule) solid var(--ink);
		box-shadow: 5px 5px 0.6px var(--hard);
		text-decoration: none;
		transition: transform 0.15s, box-shadow 0.15s;
	}
	.card:hover,
	.card:focus-visible {
		transform: translate(-3px, -3px);
		box-shadow: 8px 8px 0.6px var(--hard);
	}
	.card:active {
		transform: translate(4px, 4px);
		box-shadow: 0 0 0 var(--hard);
	}
	.thumb {
		position: relative;
		overflow: hidden;
		border-right: var(--rule) solid var(--ink);
		background: var(--paper);
	}
	.thumb img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.3s;
	}
	.card:hover .thumb img {
		transform: scale(1.04);
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-width: 0;
		padding: 18px 20px;
	}
	.top {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.n {
		font-weight: 700;
		color: var(--ink);
	}
	.tag,
	.m {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-width: 0;
	}
	.name {
		margin-top: 2px;
	}
	.txt {
		line-height: 1.45;
		text-wrap: pretty;
	}
	.foot {
		display: flex;
		align-items: center;
		gap: 16px;
		margin-top: auto;
		padding-top: 12px;
		border-top: 1px solid var(--ink);
	}
	.go {
		margin-left: auto;
		color: var(--ink);
		transition: transform 0.15s;
	}
	.card:hover .go,
	.card:focus-visible .go {
		transform: translateX(4px);
	}

	/* ── career as a profile: work and civil protection left, education right. One entry per place,
	   its roles underneath (joined by a line when there are several). Each line keeps its mark on the
	   square in front: work = solid ink, education = lime, civil protection = its sign, the blue triangle on orange
	   (the sign's own colours, not site tokens). ── */
	:global(html:has(.tldr)) {
		scroll-behavior: smooth;
	}
	/* the side column stays in view while the blocks scroll past */
	.career {
		display: grid;
		grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
		gap: clamp(32px, 6vw, 112px);
		align-items: start;
	}
	.c-side {
		position: sticky;
		top: calc(var(--header-h) + 32px);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: clamp(28px, 3vw, 40px);
		container-type: inline-size;
	}
	.c-side h2 {
		margin: 0;
	}
	/* "WERDEGANG" is about 8.5em wide: scale it to the column */
	.c-side h2:lang(de) {
		font-size: min(var(--fs-section), 11.6cqi);
	}
	.c-index {
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: var(--rule) solid var(--ink);
	}
	.c-index a {
		display: grid;
		grid-template-columns: 36px minmax(0, 1fr) auto;
		align-items: center;
		gap: 14px;
		min-height: 56px;
		padding: 10px 8px 10px 0;
		color: var(--ink);
		border-bottom: 1px solid var(--ink);
		text-decoration: none;
		font-size: 17px;
		font-weight: 700;
	}
	.c-index a:hover,
	.c-index a:focus-visible {
		background: var(--accent);
		color: var(--on-accent);
	}
	.c-index .mark {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border: 2px solid var(--ink);
	}
	.c-index .job .mark {
		background: var(--ink);
		color: var(--paper);
	}
	.c-index .edu .mark {
		background: var(--accent);
		color: var(--on-accent);
		border-color: var(--black);
	}
	.c-index .svc .mark,
	.svc .logo {
		position: relative;
		background: var(--civil-orange);
		border-color: var(--black);
	}
	.c-index .svc .mark::before,
	.svc .logo::before {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--civil-blue);
		clip-path: polygon(50% 11%, 91.5% 84%, 8.5% 84%);
	}
	/* the filled sign replaces the line icon */
	.c-index .svc .mark :global(.ico),
	.svc .logo :global(.ico) {
		display: none;
	}
	.ix-n {
		font-family: var(--mono);
		font-size: 13px;
		font-variant-numeric: tabular-nums;
	}
	/* ── now: a readout plate ── */
	.c-now .t-kicker {
		margin: 0 0 12px;
	}
	.c-now ol {
		display: grid;
		background: var(--card);
		border: var(--rule) solid var(--ink);
		--hatch-o: 7px;
	}
	/* one compartment per role, its line's colour as a thick strip on the left */
	.c-now li {
		position: relative;
		padding: 14px 14px 16px 26px;
		border-top: 1px solid var(--ink);
	}
	.c-now li:first-child {
		border-top: 0;
	}
	.c-now li::before {
		content: '';
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		width: 10px;
		border-right: 1px solid var(--ink);
		background: var(--ink);
		/* a card-coloured gap, so the strip stays a strip next to the frame (the ink one would merge) */
		box-shadow: inset 3px 0 0.6px var(--card);
	}
	.c-now .edu::before {
		background: var(--accent);
	}
	.c-now .svc::before {
		background: var(--civil-orange);
	}
	.now-meta {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin: 0 0 6px;
		font-family: var(--mono);
		font-size: 11px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		font-variant-numeric: tabular-nums;
		color: var(--muted);
	}
	.now-meta span:first-child {
		color: var(--ink);
		font-weight: 700;
	}
	.now-title {
		margin: 0;
		font-size: 17px;
		font-weight: 750;
		line-height: 1.25;
		letter-spacing: -0.01em;
		hyphens: auto;
		text-wrap: balance;
	}
	.now-place {
		margin: 4px 0 0;
		font-size: 14px;
		color: var(--muted);
	}
	.profile {
		display: grid;
		gap: clamp(24px, 3vw, 40px);
	}
	.block {
		scroll-margin-top: calc(var(--header-h) + 24px);
	}
	.block {
		background: var(--card);
		border: var(--rule) solid var(--ink);
		padding: clamp(20px, 2.4vw, 28px);
	}
	.block-h {
		display: flex;
		align-items: center;
		gap: 10px;
		margin: 0;
		padding-bottom: 16px;
		font-size: 22px;
		font-weight: 800;
		letter-spacing: -0.01em;
	}
	.places {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.place {
		display: grid;
		grid-template-columns: 48px minmax(0, 1fr);
		gap: 16px;
		padding: 20px 0;
		border-top: 1px solid var(--muted-2);
	}
	.place:last-child {
		padding-bottom: 0;
	}
	/* the square in front of a place, with the line's mark */
	.logo {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border: 2px solid var(--ink);
		background: var(--paper);
		color: var(--ink);
	}
	.job .logo {
		background: var(--ink);
		color: var(--paper);
	}
	.edu .logo {
		background: var(--accent);
		color: var(--on-accent);
		border-color: var(--black);
	}
	/* a real logo: white plate in both modes (logos are drawn for white paper), as the case partner plates */
	.logo.plate,
	.edu .logo.plate {
		padding: 5px;
		background: #fff;
		border-color: var(--ink);
	}
	.logo.wide {
		padding: 4px;
	}
	.logo.plate.fill {
		padding: 0;
		background: var(--black);
	}
	.logo.plate img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.pl-name {
		margin: 0;
		font-size: 18px;
		font-weight: 750;
		line-height: 1.3;
	}
	.pl-sub {
		margin: 2px 0 0;
		font-size: 15px;
		color: var(--muted);
	}
	.roles {
		margin: 12px 0 0;
		padding: 0;
		list-style: none;
	}
	.role-i {
		position: relative;
	}
	.role-i + .role-i {
		margin-top: 16px;
	}
	/* several roles at one place: a dot per role on a thin line, like a profile's grouped positions */
	.multi .role-i {
		padding-left: 20px;
	}
	.multi .role-i::before {
		content: '';
		position: absolute;
		left: 0;
		top: 7px;
		width: 8px;
		height: 8px;
		background: var(--ink);
	}
	.multi .role-i:not(:last-child)::after {
		content: '';
		position: absolute;
		left: 3px;
		top: 19px;
		bottom: -12px;
		width: 2px;
		background: var(--muted-2);
	}
	.multi .role-i.future::before {
		background: transparent;
		border: 2px dashed var(--ink);
	}
	.role {
		margin: 0;
		font-size: 16px;
		font-weight: 700;
		line-height: 1.35;
		hyphens: auto;
	}
	.dates {
		margin: 2px 0 0;
		font-family: var(--mono);
		font-size: 13px;
		font-variant-numeric: tabular-nums;
		color: var(--muted);
	}
	.live .dates {
		color: var(--ink);
		font-weight: 700;
	}
	.desc {
		margin: 4px 0 0;
		max-width: 56ch;
		font-size: 15px;
		line-height: 1.5;
		color: var(--muted);
	}

	/* ── contact: the title and the one line left, the ways in on the right, with room around both ── */
	.end {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		gap: clamp(40px, 7vw, 120px);
		align-items: start;
		padding-top: clamp(96px, 10vw, 160px);
		padding-bottom: clamp(32px, 4vw, 56px);
	}
	.end h2 {
		margin: 0 0 clamp(20px, 2vw, 28px);
	}
	.end p {
		max-width: 26ch;
		margin: 0;
	}
	.fun {
		margin: clamp(56px, 6vw, 88px) 0 0;
		padding-top: 20px;
		border-top: var(--rule) solid var(--ink);
		flex-wrap: wrap;
	}
	.fun a {
		color: var(--ink);
		font-weight: 700;
		text-decoration-thickness: 2px;
		text-underline-offset: 4px;
	}

	@media (max-width: 1100px) {
		.projects {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 900px) {
		.head,
		.end {
			grid-template-columns: minmax(0, 1fr);
		}
		.career {
			grid-template-columns: minmax(0, 1fr);
		}
		.c-side {
			position: static;
		}
	}
	@media (max-width: 640px) {
		/* phones: a project is a compact row (small picture, name, one line, role and year), so a
		   recruiter scrolls past all eight in about two screens instead of five */
		.projects {
			gap: 14px;
		}
		.card {
			grid-template-columns: 96px minmax(0, 1fr);
			box-shadow: 4px 4px 0.6px var(--hard);
		}
		.body {
			gap: 4px;
			padding: 12px 14px;
		}
		.top {
			display: none;
		}
		.name {
			margin-top: 0;
			font-size: 19px;
		}
		.txt {
			font-size: 15px;
			line-height: 1.35;
		}
		.foot {
			flex-wrap: wrap;
			gap: 4px 12px;
			padding-top: 8px;
			border-top: 0;
		}
		.m {
			white-space: nowrap;
		}
		/* the career block follows right below: its index and the "now" plate (the same as "at a glance"
		   at the top) only repeat it here */
		.c-index,
		.c-now {
			display: none;
		}
		.jump a {
			flex: 1 1 auto;
			justify-content: center;
		}
	}
	/* small phones: a narrower picture leaves the text its room */
	@media (max-width: 380px) {
		.card {
			grid-template-columns: 76px minmax(0, 1fr);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.card,
		.thumb img,
		.go,
		.jump a {
			transition: none;
		}
		.card:hover .thumb img {
			transform: none;
		}
	}
</style>
