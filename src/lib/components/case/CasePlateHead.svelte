<script>
	import { base } from '$app/paths';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/case.js';
	import tldrCopy from '$lib/i18n/pages/tldr.js';
	import { mode as siteMode, workBack } from '$lib/mode.svelte.js';
	import { fit } from '$lib/actions/fit.js';
	import { game } from '$lib/game.svelte.js';

	/**
	 * Case head, second version (first used on Material Array): the condensed title breaks into the top
	 * edge of a large hero photo, the intro sits next to the title, and the project data follows as one
	 * framed type plate (role + contribution, year, specs, team one below the other, partners with their plates).
	 * teamInline sets a large team (Material Array) as one running line instead.
	 * facts in the order YEAR, MY ROLE, … as in CaseBrief; specs are the spec cells (TECH, MODULE …), by
	 * default the third fact, and partnerLabel names the partner cell, by default the fourth fact's label.
	 * heroWidth: how wide the hero object stands (right-aligned) when it is not a wide photo: a portrait,
	 * a screen or a video would otherwise fill the whole first screen. The title still breaks into its top edge.
	 * Cropping a photo is the page's business (its own .photo aspect-ratio), the viewer always shows all of it.
	 * heroRatio: width / height of the hero object (its photo, video or screen, frame included). Tablets held
	 * sideways use it to size the hero so that title, hero and caption fit the first screen.
	 * wrapMobile: a title too long for one line on a phone (Master Research Thesis) wraps there instead of
	 * shrinking to an unreadable size and still spilling past the screen edge.
	 * @type {{
	 *   title: string,
	 *   lines?: string[],
	 *   intro?: string,
	 *   label: string,
	 *   contribution: string,
	 *   facts: string[][],
	 *   specs?: string[][],
	 *   team: { name: string, role?: string }[],
	 *   teamInline?: boolean,
	 *   partners: { name: string, role?: string, logo?: string, alt?: string, square?: boolean, fill?: boolean, bg?: string, text?: string }[],
	 *   partnerLabel?: string,
	 *   imgDir: string,
	 *   heroWidth?: string,
	 *   heroRatio?: number,
	 *   wrapMobile?: boolean,
	 *   hero: import('svelte').Snippet
	 * }}
	 */
	let { title, lines, intro, label, contribution, facts, specs = [facts[2]], team, teamInline = false, partners, partnerLabel = facts[3][0], imgDir, heroWidth = '100%', heroRatio = 16 / 9, wrapMobile = false, hero } = $props();
	const c = $derived(pick(copy));
	/** where the intro goes: beside a two-line title (it has the height), left of a narrow hero, else below the hero */
	const mode = $derived(lines ? 'beside' : parseFloat(heroWidth) < 60 ? 'aside' : 'below');
	/** the role under a partner, minus what the column label already says (as in CaseBrief) */
	const tagline = (/** @type {string | undefined} */ role) => (role ?? '').split(' · ').filter((s) => s !== partnerLabel && `${s}S` !== partnerLabel).join(' · ');
</script>

<section class="head plate-head">
	<a class="back mono" href="{base}{workBack()}">{siteMode.v === 'tldr' ? pick(tldrCopy).backTldr : c.back}</a>

	<div class="top {mode}" style:--hero-ar={heroRatio} style:--tl={lines?.length ?? 1}>
		<h1 aria-label={title} class:wrap={wrapMobile} use:fit={{ min: game.key ? 0.35 : 0.5 }}>
			{#if lines}{#each lines as l (l)}<span aria-hidden="true">{l}</span>{/each}{:else}{title}{/if}
		</h1>
		{#if intro}<p class="intro">{intro}</p>{/if}
		<div class="hero" style:--hero-w={heroWidth}>{@render hero()}</div>
	</div>

	<!-- columns follow the number of spec cells: role, year, then one per spec -->
	<div class="plate" class:multi={specs.length > 1} role="group" aria-label={label} style:--n={specs.length} style:--nt={specs.length + 1}>
		<div class="cell role">
			<p class="t-meta">{facts[1][0]}</p>
			<p class="rv">{facts[1][1]}</p>
			<p class="desc">{contribution}</p>
		</div>
		<div class="cell">
			<p class="t-meta">{facts[0][0]}</p>
			<p class="v mono"><time datetime={facts[0][1].match(/\d{4}/)?.[0]}>{facts[0][1]}</time></p>
		</div>
		{#each specs as [specLabel, value], i (specLabel)}
			<div class="cell">
				<p class="t-meta" id="plate-spec-{i}">{specLabel}</p>
				<ul class="v mono" aria-labelledby="plate-spec-{i}">
					{#each value.split(' · ') as item (item)}<li>{item}</li>{/each}
				</ul>
			</div>
		{/each}
		<div class="cell team">
			<p class="t-meta" id="plate-team">{c.team}</p>
			<!-- me first on the lime mark, everyone with their role -->
			<ul class="names" class:inline={teamInline} aria-labelledby="plate-team">
				{#each team as person (person.name)}<li><span class="n">{person.name}</span>{#if person.role}<span class="tr mono">{person.role}</span>{/if}</li>{/each}
			</ul>
		</div>
		<div class="cell partners">
			<p class="t-meta" id="plate-partners">{partnerLabel}</p>
			<ul aria-labelledby="plate-partners">
				{#each partners as partner (partner.name)}
					{@const role = tagline(partner.role)}
					<li class="partner">
						{#if partner.logo}
							<span class="lg" class:sq={partner.square || partner.fill} class:fill={partner.fill} style:background={partner.bg}><img src="{base}/img/{imgDir}/{partner.logo}" alt={partner.alt} /></span>
						{:else}
							<span class="lg sq mark" aria-hidden="true">{partner.text ?? partner.name.slice(0, 2)}</span>
						{/if}
						<span class="who"><strong>{partner.name}</strong>{#if role}<span class="mono">{role}</span>{/if}</span>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</section>

<style>
	.head {
		position: relative;
		padding: var(--page-top) var(--pad) 0;
	}
	p,
	ul {
		margin: 0;
	}
	ul {
		padding: 0;
		list-style: none;
	}
	.back {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-size: clamp(12px, 1vw, 14px);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--ink);
	}

	/* beside (default): title + intro on one row, the hero below; the title's last line breaks into its top edge */
	.top {
		--h1: clamp(88px, 13vw, 200px);
		margin-top: clamp(24px, 3vw, 48px);
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 34ch);
		grid-template-areas: 'title intro' 'hero hero';
		column-gap: clamp(24px, 4vw, 72px);
		align-items: end;
	}
	h1 {
		grid-area: title;
		position: relative;
		z-index: 2;
		min-width: 0;
		margin: 0;
		font-size: var(--h1);
		line-height: 0.8;
		font-weight: 900;
		font-stretch: 62%;
		letter-spacing: -0.02em;
		/* the tight tracking swallows the space in two-word lines (KAMPF UM) */
		word-spacing: 0.1em;
		text-transform: uppercase;
		/* a rim in the page colour where the letters cross the photo, so they read on any picture */
		-webkit-text-stroke: 0.05em var(--card);
		paint-order: stroke fill;
	}
	h1 span {
		display: block;
	}
	/* one line per line: the fit action shrinks a title that is too wide instead of wrapping it */
	h1,
	h1 span {
		white-space: nowrap;
	}
	.intro {
		grid-area: intro;
		/* sits level with the first title line, clear of the photo */
		align-self: start;
		margin-top: calc(var(--h1) * 0.06);
		/* clear of the part of the row the photo slides under */
		margin-bottom: calc(var(--h1) * 0.2 + 20px);
		font-size: clamp(18px, 1.6vw, 24px);
		font-weight: 500;
		line-height: 1.45;
		text-wrap: pretty;
	}
	/* aside: the title across the top, the intro left of a narrow hero (a portrait, a tall screen) */
	.top.aside {
		grid-template-columns: minmax(0, 1fr) var(--hero-w);
		grid-template-areas: 'title title' 'intro hero';
		align-items: start;
	}
	.aside .hero {
		width: 100%;
	}
	.aside .intro {
		margin: clamp(28px, 3vw, 44px) 0 0;
		max-width: 40ch;
	}
	/* below: a one-line title over a wide hero, the intro after it as the lead */
	.top.below {
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'title' 'hero' 'intro';
	}
	.below .intro {
		margin: clamp(28px, 3vw, 44px) 0 0;
		max-width: 60ch;
	}
	.hero {
		grid-area: hero;
		justify-self: end;
		position: relative;
		z-index: 1;
		width: var(--hero-w, 100%);
		min-width: 0;
		margin-top: calc(var(--h1) * -0.2);
	}
	.hero :global(figure) {
		margin: 0;
	}

	/* ── the type plate: one 3px frame, hairline cells, labels in mono, values in the text face ── */
	.plate {
		margin-top: clamp(40px, 5vw, 72px);
		display: grid;
		grid-template-columns: minmax(0, 1.7fr) minmax(0, 0.8fr) repeat(var(--n), minmax(0, 1.1fr));
		border: 3px solid var(--ink);
	}
	.cell {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: clamp(18px, 1.8vw, 26px);
		border-left: 1px solid var(--ink);
	}
	.cell:first-child,
	.team {
		border-left: 0;
	}
	.team,
	.partners {
		border-top: 1px solid var(--ink);
	}
	/* second row: the team under role + year, the partners under the specs */
	.team {
		grid-column: span 2;
	}
	.partners {
		grid-column: span var(--n);
	}
	.role {
		background: var(--accent);
		color: var(--on-accent);
	}
	.role .t-meta {
		color: inherit;
	}
	.rv {
		font-size: clamp(26px, 2.4vw, 36px);
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1.05;
		text-wrap: balance;
	}
	.desc {
		max-width: 44ch;
		font-size: 15px;
		line-height: 1.5;
		text-wrap: pretty;
	}
	.v {
		display: grid;
		gap: 4px;
		font-size: 14px;
		font-weight: 500;
		line-height: 1.45;
		font-variant-numeric: tabular-nums;
	}
	/* team: one person per line, me first on the lime mark */
	.names {
		display: grid;
		gap: 8px;
		font-size: 16px;
		font-weight: 700;
		line-height: 1.35;
	}
	.names:not(.inline) li {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 2px 8px;
	}
	.names.inline {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 0;
	}
	/* inline: slashes between the names; each trails its name, so a wrapped line never starts with one */
	.names.inline li:not(:last-child)::after {
		content: '/';
		margin: 0 10px;
		font-weight: 400;
		color: var(--muted);
	}
	.tr {
		font-size: 11px;
		font-weight: 400;
		color: var(--muted);
	}
	.inline .tr {
		margin-left: 8px;
	}
	.names li:first-child .n {
		background: var(--accent);
		color: var(--on-accent);
		padding-inline: 4px;
	}
	.partners ul {
		display: flex;
		flex-wrap: wrap;
		gap: 16px 32px;
	}
	.partner {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.who {
		display: grid;
		gap: 2px;
	}
	.who strong {
		font-size: 16px;
		font-weight: 700;
		line-height: 1.25;
	}
	.who span {
		font-size: 11px;
		color: var(--muted);
	}
	/* partner plates as in CaseBrief: white in both modes, logos are drawn for white paper */
	.lg {
		flex: none;
		display: grid;
		place-items: center;
		width: 88px;
		height: 48px;
		padding: 6px;
		border: 1px solid var(--ink);
		background: #fff;
	}
	.lg.sq {
		width: 48px;
	}
	.lg img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.lg.fill {
		padding: 0;
	}
	.lg.fill img {
		object-fit: cover;
	}
	.lg.mark {
		background: var(--ink);
		color: var(--paper);
		font: 600 12px / 1 var(--mono);
		text-transform: uppercase;
	}

	/* tablet: role across the top, the three specs in a row, team and partners full width */
	@media (max-width: 1100px) {
		.plate {
			grid-template-columns: repeat(var(--nt), minmax(0, 1fr));
		}
		.role {
			grid-column: 1 / -1;
		}
		.cell:not(.role) {
			border-top: 1px solid var(--ink);
		}
		.cell:nth-child(2) {
			border-left: 0;
		}
		.team,
		.partners {
			grid-column: 1 / -1;
			border-left: 0;
		}
	}
	/* tablets sideways: title, hero and caption fit the first screen. The title is capped by the height, the
	   hero is as wide as the height left under the title allows (--tl title lines of 0.8 × --h1, minus the 0.2
	   it slides under the last one; 270px for header, back link, caption and a margin). Beside a two-line title
	   the intro gets more width and a smaller size, so it stays shorter than the title instead of pushing it
	   down. The hero is centred: narrower and right-aligned, it would no longer reach under a short title. */
	@media (hover: none) and (orientation: landscape) and (min-width: 900px) and (max-height: 1050px) {
		.top.beside {
			--h1: min(13vw, 14svh);
			grid-template-columns: minmax(0, 1fr) minmax(0, clamp(44ch, 40vw, 56ch));
		}
		.beside .intro {
			font-size: 18px;
		}
		.top:is(.beside, .below) .hero {
			justify-self: center;
			width: min(var(--hero-w, 100%), calc((100svh - 270px - (var(--tl) * 0.8 - 0.2) * var(--h1)) * var(--hero-ar)));
		}
	}
	/* phones: title, photo, intro; the plate stacks, year and module share a row */
	@media (max-width: 767px) {
		.top:is(.beside, .aside, .below) {
			--h1: clamp(64px, 21vw, 120px);
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'title' 'hero' 'intro';
		}
		.top .intro {
			margin: 28px 0 0;
			max-width: none;
		}
		.hero {
			width: 100%;
		}
		h1.wrap {
			white-space: normal;
			text-wrap: balance;
		}
		.plate {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* year beside the last spec; with two specs the first (the long tech list) goes full width below them */
		.multi .cell:nth-child(3) {
			order: 1;
			grid-column: 1 / -1;
			border-left: 0;
		}
		.team,
		.partners {
			order: 2;
		}
	}
</style>
