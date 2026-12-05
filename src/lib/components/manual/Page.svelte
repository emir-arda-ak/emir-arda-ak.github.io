<script>
	import { base } from '$app/paths';
	import { pick, t } from '$lib/i18n/index.svelte.js';
	import { openTicket } from '$lib/ui.svelte.js';
	import Logo from '$lib/components/Logo.svelte';
	import copy from '$lib/i18n/pages/manual.js';
	import { compat, compatScore } from './state.svelte.js';
	import { cardSound, stampSound, deviceBeep } from './flipSound.js';
	import { reducedMotion } from '$lib/theme.svelte.js';
	import { notes, sign, pad, undo, clearNotes, clearSign, autoSign } from './scribble.svelte.js';

	/**
	 * One page of the booklet.
	 * id: cover | inside | contents | s1 … s9 (s3b, s6b: right half of a two-page chapter) | notes | back
	 * spread: two-page desktop layout (true) or single-page phone layout (false)
	 * side: 'l' left page / 'r' right page (single pages behave like right pages)
	 */
	let { id, spread = false, side = 'r', pn = '', goPage, next, prev } = $props();

	const c = $derived(pick(copy));
	const accent = 'var(--accent)';

	// TOC rows → single-page index of the chapter
	const tocTarget = [3, 4, 5, 7, 8, 9, 11, 12, 13];
	// Chapter number in the running head; pages without one get the bare rule
	const SEC = { s1: 1, s2: 2, s3: 3, s3b: 3, s4: 4, s5: 5, s6: 6, s6b: 6, s7: 7, s8: 8, s9: 9 };

	const bars = [3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 1, 3, 1, 2, 1, 2, 3, 1, 1, 2, 3];

	const score = $derived(compatScore());
	const verdict = $derived(score >= 75 ? c.s9.verdicts[0] : score >= 50 ? c.s9.verdicts[1] : c.s9.verdicts[2]);

	/** Carousels: current slide of the troubleshooting cards and of the pairing steps. */
	const car = $state({ faq: 0, how: 0 });
	const len = $derived({ faq: c.s7.faq.length, how: c.s5.how.length });
	function show(k, i) {
		if (i === car[k]) return;
		car[k] = i;
		cardSound();
	}
	function move(k, d) {
		show(k, (car[k] + d + len[k]) % len[k]);
	}
	function carKey(k, e) {
		if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
		e.preventDefault();
		e.stopPropagation();
		move(k, e.key === 'ArrowRight' ? 1 : -1);
	}
	// swipe inside a carousel moves the carousel, not the page
	let cx = null;
	function carDown(e) {
		cx = e.button > 0 || /** @type {HTMLElement} */ (e.target).closest('button') ? null : e.clientX;
	}
	function carUp(k, e) {
		if (cx === null) return;
		const dx = e.clientX - cx;
		cx = null;
		if (Math.abs(dx) > 40) move(k, dx < 0 ? 1 : -1);
	}

	/** Scale of a dimension as a split of 100: the winning side is filled solid from its end, value %
	    long (so it crosses the 50 tick), the marker sits where the two shares meet, and each end
	    carries its own share. */
	function dimBar(d) {
		const l = d.rightWins ? 100 - d.value : d.value;
		return { pos: l + '%', win: d.rightWins ? d.right : d.left, l, r: 100 - l, w: d.value + '%', fill: d.rightWins ? 'right' : 'left' };
	}
	/** Safety warnings: the stamp lands only once the operator has ticked the box AND signed. */
	const cleared = $derived(sign.ok && sign.n > 0);
	/** anything on the sheet to clear (a tick or a stroke) */
	const touched = $derived(sign.ok || sign.n > 0);
	/** @type {HTMLCanvasElement | undefined} */
	let sigPad = $state();
	/** @type {boolean | null} null until the first run, so a remount (layout switch) stays silent */
	let wasCleared = null;
	$effect(() => {
		if (id === 's6b' && cleared && wasCleared === false) stampSound();
		wasCleared = cleared;
	});

	/** Firmware display (§ 8): idle → checking (stepped bar) → done. */
	const FW_STEPS = 12;
	let fw = $state('idle');
	let fwStep = $state(0);
	/** @type {ReturnType<typeof setInterval> | undefined} */
	let fwTimer;
	function checkUpdates() {
		if (fw === 'checking') return;
		clearInterval(fwTimer);
		if (reducedMotion()) {
			fwStep = FW_STEPS;
			fw = 'done';
			deviceBeep('done');
			return;
		}
		fw = 'checking';
		fwStep = 0;
		fwTimer = setInterval(() => {
			fwStep += 1;
			deviceBeep('tick');
			if (fwStep >= FW_STEPS) {
				clearInterval(fwTimer);
				fw = 'done';
				deviceBeep('done');
			}
		}, 130);
	}
	$effect(() => () => clearInterval(fwTimer));

	const isCover = $derived(id === 'cover' || id === 'back');
	const sec = $derived(SEC[id]);
</script>

{#snippet barcode(small)}
	<div class="barcode" class:small>
		<div class="bars" aria-hidden="true">
			{#each bars as b, i (i)}<span style="width: {small ? Math.max(1, b - (b > 2 ? 1 : 0)) : b}px"></span>{/each}
		</div>
		<div class="sn">AK-0094-PRF</div>
	</div>
{/snippet}

{#snippet sticky(text, bg, rot, cls = '')}
	<div class="sticky {cls}" style="--rot: {rot}deg; background: {bg}">
		<span class="tape" aria-hidden="true"></span>
		<p class="hand">{text}</p>
	</div>
{/snippet}

{#snippet warnIcon()}
	<svg aria-hidden="true" class="warn" viewBox="0 0 56 50" fill="none"
		><path d="M28 3 L53 47 H3 Z" style="fill: var(--book-acc, #d4ff00)" stroke="#0A0A0A" stroke-width="4" stroke-linejoin="round"></path><path d="M28 18 V32" stroke="#0A0A0A" stroke-width="5"></path><path d="M28 37 V41" stroke="#0A0A0A" stroke-width="5"></path></svg
	>
{/snippet}

{#snippet carCtl(k, prevLabel, nextLabel)}
	<div class="car-ctl">
		<button type="button" class="car-b" aria-label={prevLabel} onclick={() => move(k, -1)}><span aria-hidden="true">◀</span></button>
		<div class="segs">
			{#each { length: len[k] } as _, i (i)}
				<button type="button" class="seg" class:on={i === car[k]} aria-label="{i + 1} {c.of} {len[k]}" aria-current={i === car[k] ? 'step' : undefined} onclick={() => show(k, i)}
				></button>
			{/each}
		</div>
		<button type="button" class="car-b" aria-label={nextLabel} onclick={() => move(k, 1)}><span aria-hidden="true">▶</span></button>
		<span class="sr-only" aria-live="polite">{car[k] + 1} {c.of} {len[k]}</span>
	</div>
{/snippet}

{#if isCover}
	<div class="cover" class:back={id === 'back'} class:spread class:scroller={!spread}>
		{#if id === 'cover'}
			<div class="ctop"><span>{c.cover.top[0]}</span><span>{c.cover.top[1]}</span></div>
			<p class="ctitle">{@html c.cover.title}</p>
			<p class="csub">{c.cover.sub}</p>
			<p class="cfor">{c.cover.for}</p>
			<figure class="fig">
				<div class="circle"></div>
				<Logo class="flogo" label={c.cover.figAlt} size={200} />
				<span class="dh"></span><span class="dh-t a"></span><span class="dh-t b"></span>
				<span class="dv"></span><span class="dv-t a"></span><span class="dv-t b"></span>
				<span class="fno">{c.cover.fig}</span>
				<span class="fscale">{c.cover.scale}</span>
				<figcaption>{c.cover.caption}</figcaption>
			</figure>
			<div class="cfoot">
				<div class="rev">{@html spread ? c.cover.rev : c.cover.revShort}</div>
				{#if spread}
					<button type="button" class="open" onclick={next}>{c.cover.open}</button>
				{:else}
					{@render barcode(true)}
				{/if}
			</div>
		{:else}
			<div class="ctop"><span>{c.back.top[0]}</span><span>{c.back.top[1]}</span></div>
			<p class="btitle">{c.back.title}</p>
			<p class="btext">{c.back.text}</p>
			<Logo class="blogo" size={120} />
			<div class="cfoot">
				<button type="button" class="restart" onclick={() => goPage(0)}>{c.back.restart}</button>
				{@render barcode(!spread)}
			</div>
		{/if}
	</div>
	{#if id === 'cover'}
		<button type="button" class="curl curl-r" aria-label={c.next} onclick={next}></button>
	{:else if spread && side === 'l'}
		<button type="button" class="curl curl-l" aria-label={c.prev} onclick={prev}></button>
	{/if}
{:else}
	<div class="pg" class:pl={side === 'l'} class:single={!spread} class:scroller={!spread}>

		<div class="rh">{#if sec}<span>§ {sec}</span>{/if}</div>

		{#if id === 'inside'}
			<div class="plate">
				<span class="screw tl" aria-hidden="true"></span><span class="screw tr" aria-hidden="true"></span>
				<span class="screw bl" aria-hidden="true"></span><span class="screw br" aria-hidden="true"></span>
				<div class="plate-h"><h2>{c.inside.plate}</h2><Logo size={44} /></div>
				<dl>
					{#each c.inside.rows as r (r[0])}<dt>{r[0]}</dt><dd>{r[1]}</dd>{/each}
				</dl>
			</div>
			<div class="desc">
				<svg aria-hidden="true" class="info" viewBox="0 0 44 44"><rect x="2" y="2" width="40" height="40" fill="#0A0A0A"></rect><circle cx="22" cy="12" r="3.5" fill="#F5F4EF"></circle><rect x="18.5" y="18" width="7" height="18" fill="#F5F4EF"></rect></svg>
				<div>
					<div class="lab">{c.inside.descLabel}</div>
					<p>{c.inside.desc}</p>
				</div>
			</div>
			<div class="inside-foot">
				<!-- the manual in three steps, for readers with thirty seconds; the last one opens the ticket -->
				<div class="quick">
					<h3 class="lab">{c.inside.quickLabel}</h3>
					<ol>
						{#each c.inside.quick as q, i (q)}
							<li>
								<span class="fnum" aria-hidden="true">{i + 1}</span>
								{#if i === c.inside.quick.length - 1}
									<button type="button" class="scope-t" onclick={openTicket}>{q} <span aria-hidden="true">→</span></button>
								{:else}
									<span>{q}</span>
								{/if}
							</li>
						{/each}
					</ol>
				</div>
				<div class="sticky first" style="--rot: {spread ? 3 : -3}deg">
					<span class="tape" aria-hidden="true"></span>
					<p class="hand big">{c.inside.note}</p>
					<p class="hand small">{c.inside.noteSub}</p>
				</div>
			</div>
		{:else if id === 'contents'}
			<h2 class="h2">{c.contents.title}</h2>
			<p class="lead">{c.contents.lead}</p>
			<ol class="toc">
				{#each c.contents.toc as r, i (r[0])}
					<li>
						<button type="button" onclick={() => goPage(tocTarget[i])}
							><strong class="tn">{r[0]}</strong><span class="tt">{r[1]}</span><span class="dots" aria-hidden="true"></span><strong class="tp"
								><span class="sr-only">, </span>{r[2]}</strong
							></button
						>
					</li>
				{/each}
			</ol>
			<div class="howto">
				<svg aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="none" stroke="#0A0A0A" stroke-width="3"></circle><path d="M14 20 H26 M21 15 L26 20 L21 25" fill="none" stroke="#0A0A0A" stroke-width="3"></path></svg>
				<p><strong>{c.contents.howLabel}</strong> {c.contents.how}</p>
			</div>
		{:else if id === 's1'}
			<h2 class="h2">{c.s1.title}</h2>
			<p class="lead">{c.s1.lead}</p>
			<ol class="dims">
				{#each c.s1.dims as d (d.name)}
					{@const b = dimBar(d)}
					<li class="dim">
						<div class="dres">
							<span class="lab">{d.name}</span>
							<strong class="dval">{d.value}%</strong>
							<span class="dwin">{b.win}</span>
						</div>
						<div class="dbody">
							<p class="dnote">{d.note}</p>
							<div class="dim-bar" aria-hidden="true">
								<span class="fill {b.fill}" style:width={b.w}></span>
								<span class="mid"></span>
								<span class="marker" style="left: {b.pos}"></span>
							</div>
							<div class="dends">
								<span class:win={b.fill === 'left'}><b>{b.l}%</b> {d.left}</span><span class="sr-only"> – </span><span class:win={b.fill === 'right'}><b>{b.r}%</b> {d.right}</span>
							</div>
						</div>
					</li>
				{/each}
			</ol>
		{:else if id === 's2'}
			<h2 class="h2">{c.s2.title}</h2>
			<p class="lead">{c.s2.lead}</p>
			<p class="legend"><span class="sw" aria-hidden="true"></span>{c.s2.legend}</p>
			<div class="modules">
				{#each c.s2.modules as m (m.name)}
					<div class="box">
						<h3 class="lab">{m.name}</h3>
						<ul class="traits">
							{#each m.traits as tr (tr[0])}
								<li class:top={tr[1] >= 90}>
									<span class="tname">{tr[0]}</span>
									<span class="tbar" aria-hidden="true"><span style="width: {tr[1]}%"></span></span>
									<strong class="tval">{tr[1]}%</strong>
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</div>
		{:else if id === 's3' || id === 's3b'}
			{@const first = id === 's3'}
			{#if first}
				<h2 class="h2">{c.s3.title}</h2>
				<p class="lead">{c.s3.lead}</p>
			{/if}
			<ol class="features" class:cont={!first} start={first ? 1 : 7}>
				{#each first ? c.s3.features.slice(0, 6) : c.s3.features.slice(6) as f, i (f.title)}
					<li>
						<span class="fnum" aria-hidden="true">{String(i + (first ? 1 : 7)).padStart(2, '0')}</span>
						<div><strong>{f.title}</strong><p>{f.body}</p></div>
					</li>
				{/each}
			</ol>
			{#if first}
				{@render sticky(c.s3.noteMotivation, accent, -3, 'n1')}
			{:else}
				{@render sticky(c.s3.noteHelp, '#FBF7E4', 2, 'n2')}
				<!-- what comes in the box, like every real manual; the ticket row opens the contact ticket -->
				<div class="scope">
					<h3 class="lab">{c.s3.scopeLabel}</h3>
					<ul>
						{#each c.s3.scope as [qty, item], i (item)}
							<li class:none={qty.startsWith('0')}>
								<span class="qty">{qty}</span>
								{#if i === c.s3.scopeTicket}
									<button type="button" class="scope-t" onclick={openTicket}>{item} <span aria-hidden="true">→</span></button>
								{:else}
									<span>{item}</span>
								{/if}
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		{:else if id === 's4'}
			<h2 class="h2">{c.s4.title}</h2>
			<p class="lead">{c.s4.lead}</p>
			<div class="env">
				{#each [['best', '#FFFFFF'], ['fuel', accent], ['drain', 'dark']] as [k, bg] (k)}
					<div class="box" class:dark={bg === 'dark'} style={bg === 'dark' ? '' : `background: ${bg}`}>
						<h3 class="lab">{c.s4[k].label}</h3>
						<ul class="two">
							{#each c.s4[k].items as it (it)}<li>{it}</li>{/each}
						</ul>
					</div>
				{/each}
			</div>
		{:else if id === 's5'}
			<h2 class="h2">{c.s5.title}</h2>
			<p class="intro">{c.s5.text}</p>
			<div class="box">
				<h3 class="lab">{c.s5.getLabel}</h3>
				<ul class="get two">
					{#each c.s5.get as g (g.title)}<li><strong>{g.title}</strong><p>{g.body}</p></li>{/each}
				</ul>
			</div>
			<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
			<div
				class="box carousel how"
				style="background: {accent}"
				role="group"
				aria-roledescription="carousel"
				aria-label={c.s5.howLabel}
				onkeydown={(e) => carKey('how', e)}
				onpointerdown={carDown}
				onpointerup={(e) => carUp('how', e)}
			>
				<h3 class="lab">{c.s5.howLabel}</h3>
				<div class="slides">
					{#each c.s5.how as h, i (h)}
						<div class="slide" class:on={i === car.how} style="--x: {Math.sign(i - car.how) * 28}px" role="group" aria-roledescription="slide" aria-label="{i + 1} {c.of} {len.how}" inert={i !== car.how}>
							<span class="snum" aria-hidden="true">{i + 1}</span>
							<p>{h}</p>
						</div>
					{/each}
				</div>
				{@render carCtl('how', c.s5.stepPrev, c.s5.stepNext)}
			</div>
		{:else if id === 's6' || id === 's6b'}
			{@const first = id === 's6'}
			{#if first}
				<h2 class="h2">{c.s6.title}</h2>
				<div class="lead-wrap">
					<p class="lead">{c.s6.lead}</p>
					<div class="hand scribble" aria-hidden="true">{c.s6.scribble}</div>
				</div>
			{/if}
			{#if first}
				{@const w = c.s6.warnings[0]}
				<!-- the first warning as a real safety label: signal word band, then the text -->
				<div class="label-warn">
					<div class="lw-head">{@render warnIcon()}<span>{c.s6.signal}</span></div>
					<div class="lw-body"><strong>{w.title}</strong><p>{w.body}</p></div>
				</div>
			{/if}
			<ul class="warnings" class:cont={!first}>
				{#each first ? c.s6.warnings.slice(1, 5) : c.s6.warnings.slice(5) as w (w.title)}
					<li>{@render warnIcon()}<div><strong>{w.title}</strong><p>{w.body}</p></div></li>
				{/each}
			</ul>
			{#if !first}
				<!-- tick the box AND sign: only both together stamp it. Sign with the pencil (pointer), or
				     with the SIGN button (keyboard path, draws a signature) -->
				<div class="ack">
					<h3 class="lab ack-h">{c.s6.ackLabel}</h3>
					<label class="ack-c"><input type="checkbox" bind:checked={sign.ok} /><span>{c.s6.ackText}</span></label>
					<div class="sig">
						<canvas class="pad sig-pad" bind:this={sigPad} use:pad={'sign'} aria-hidden="true"></canvas>
						<div class="sig-line"><span>{c.s6.signLabel}</span>
							<span class="sig-tools">
								{#if sign.n === 0}
									<button type="button" class="tool" onclick={() => sigPad && autoSign(sigPad.offsetHeight / (sigPad.offsetWidth || 1))}>{c.s6.signBtn}</button>
								{/if}
								<button type="button" class="tool" aria-disabled={!touched} onclick={clearSign}>{c.notes.clear}</button>
							</span>
						</div>
					</div>
					{#if cleared}
						<div class="ack-stamp" aria-live="polite"><span>{c.s6.stamp}</span></div>
					{/if}
				</div>
			{/if}
		{:else if id === 's7'}
			<svg aria-hidden="true" class="coffee" viewBox="0 0 190 190"><circle cx="95" cy="95" r="78" fill="none" stroke="#6b4a2b" stroke-width="9"></circle><circle cx="95" cy="95" r="71" fill="none" stroke="#6b4a2b" stroke-width="2" stroke-dasharray="40 14 70 10"></circle></svg>
			<h2 class="h2">{c.s7.title}</h2>
			<p class="lead">{c.s7.lead}</p>
			<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
			<div
				class="carousel faq"
				role="group"
				aria-roledescription="carousel"
				aria-label={c.s7.label}
				onkeydown={(e) => carKey('faq', e)}
				onpointerdown={carDown}
				onpointerup={(e) => carUp('faq', e)}
			>
				<div class="slides">
					{#each c.s7.faq as q, i (q.s)}
						<div class="slide card" class:on={i === car.faq} style="--x: {Math.sign(i - car.faq) * 28}px" role="group" aria-roledescription="slide" aria-label="{i + 1} {c.of} {len.faq}" inert={i !== car.faq}>
							<div class="lab">{c.s7.head[0]}</div>
							<p class="symptom">{q.s}</p>
							<dl>
								<dt>{c.s7.head[1]}</dt><dd>{q.c}</dd>
								<dt>{c.s7.head[2]}</dt><dd><strong>{q.f}</strong></dd>
							</dl>
						</div>
					{/each}
				</div>
				{@render carCtl('faq', c.s7.itemPrev, c.s7.itemNext)}
			</div>
		{:else if id === 's8'}
			<h2 class="h2">{c.s8.title}</h2>
			<p class="lead">{c.s8.lead}</p>
			<ul class="patches">
				{#each c.s8.patches as p (p)}<li><span>{p}</span><span class="status">{c.s8.status}</span></li>{/each}
			</ul>
			<!-- device display: text on a device UI stays English in both languages (CLAUDE.md) -->
			<div class="fw">
				<dl class="fw-rows">
					<dt>FIRMWARE</dt><dd>REV. 2026</dd>
					<dt>PATCHES</dt><dd>{c.s8.patches.length} IN PROGRESS</dd>
				</dl>
				<div class="fw-bar" aria-hidden="true">
					{#each { length: FW_STEPS } as _, i (i)}<span class:on={i < fwStep}></span>{/each}
				</div>
				<p class="fw-msg" aria-live="polite">
					{#if fw === 'idle'}READY.{:else if fw === 'checking'}CHECKING FOR UPDATES …{:else}NO NEW VERSION FOUND. THE CURRENT ONE IS STILL INSTALLING.{/if}
				</p>
				<button type="button" class="fw-btn" aria-disabled={fw === 'checking'} onclick={checkUpdates}>CHECK FOR UPDATES</button>
			</div>
		{:else if id === 's9'}
			<h2 class="h2">{c.s9.title}</h2>
			<p class="lead">{c.s9.lead}</p>
			<div class="sliders">
				{#each ['small', 'direct', 'structure'] as k (k)}
					<label>
						<span class="sl-h"><span>{c.s9.sliders[k]}</span><strong>{compat[k]}</strong></span>
						<input type="range" min="0" max="100" bind:value={compat[k]} />
					</label>
				{/each}
			</div>
			<div class="result" aria-live="polite">
				<div class="rlab">{c.s9.result}</div>
				<div class="score">{score}%</div>
				<p>{verdict}</p>
			</div>
		{:else if id === 'notes'}
			<h2 class="h2">{c.notes.title}</h2>
			<p class="lead">{c.notes.lead}</p>
			<!-- draw on the canvas (mouse, touch, pen); the textarea under it is the keyboard path -->
			<div class="lined">
				<p class="hand ink">{#each c.notes.lines as l, i (i)}{l}<br />{/each}</p>
				<textarea class="hand ink typed" rows="4" spellcheck="false" aria-label={c.notes.typeLabel} bind:value={notes.text}></textarea>
				<canvas class="pad" use:pad aria-hidden="true"></canvas>
			</div>
			<div class="pad-tools">
				<button type="button" class="tool" aria-disabled={notes.n === 0} onclick={undo}>{c.notes.undo}</button>
				<button type="button" class="tool" aria-disabled={notes.n === 0 && !notes.text} onclick={clearNotes}>{c.notes.clear}</button>
			</div>
			<div class="imprint">
				<div class="stamp" aria-hidden="true"><span>{c.notes.stamp[0]}</span><b>{c.notes.stamp[1]}</b><span>{c.notes.stamp[2]}</span></div>
				<p>{@html c.notes.imprint}</p>
			</div>
			<button type="button" class="ticket" onclick={openTicket}>{t().ticketCta} →</button>
		{/if}

		{#if pn}<div class="pn">{pn}</div>{/if}
	</div>
	{#if side === 'l'}
		<button type="button" class="curl curl-l" aria-label={c.prev} onclick={prev}></button>
	{:else if id !== 'back'}
		<button type="button" class="curl curl-r" aria-label={c.next} onclick={next}></button>
	{/if}
{/if}

<style>
	/* The booklet is a paper object: same colours in light and dark mode. */
	.pg,
	.cover {
		--k: #0a0a0a;
		--txt2: #3d3d3a;
		position: relative;
		flex: 1;
		box-sizing: border-box;
		color: var(--k);
		font-family: var(--font);
		font-size: 16px;
		line-height: 1.45;
		hyphens: manual;
	}
	.pg :global(:focus-visible),
	.cover :global(:focus-visible) {
		outline: 3px solid #0a0a0a;
		outline-offset: 2px;
		box-shadow: 0 0 0 6px var(--book-acc, #d4ff00);
	}
	.pg {
		padding: clamp(24px, 6.2cqi + 4px, 48px) clamp(20px, 12.4cqi - 21px, 60px) clamp(64px, 6.9cqi + 39px, 84px);
		background-color: #f4f2ea;
		background-image:
			url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='p'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0.09 0'/></filter><rect width='100%' height='100%' filter='url(%23p)'/></svg>"),
			linear-gradient(to left, rgba(0, 0, 0, 0) 80%, rgba(0, 0, 0, 0.06) 93%, rgba(0, 0, 0, 0.2));
	}
	.pg.pl {
		background-image:
			url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='p'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0.09 0'/></filter><rect width='100%' height='100%' filter='url(%23p)'/></svg>"),
			linear-gradient(to right, rgba(0, 0, 0, 0) 78%, rgba(0, 0, 0, 0.06) 92%, rgba(0, 0, 0, 0.22));
	}
	.pg.single {
		background-image:
			url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='p'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0.09 0'/></filter><rect width='100%' height='100%' filter='url(%23p)'/></svg>"),
			linear-gradient(to right, rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.05) 4%, rgba(0, 0, 0, 0) 10%);
	}
	p {
		margin: 0;
	}
	h2,
	h3 {
		margin: 0;
	}
	ul,
	ol {
		margin: 0;
	}
	.rh {
		min-height: 1.4em;
		padding-bottom: 8px;
		margin-bottom: clamp(24px, 4.14cqi + 10px, 40px);
		border-bottom: 2px solid var(--k);
		font-family: var(--mono);
		font-size: clamp(12px, 0.69cqi + 9.6px, 14px);
		font-weight: 700;
		letter-spacing: 0.04em;
	}
	.pn {
		position: absolute;
		bottom: clamp(18px, 2.76cqi + 8.3px, 26px);
		right: 108px;
		font-family: var(--mono);
		font-size: 13px;
		font-weight: 700;
	}
	.pl .pn {
		right: auto;
		left: 108px;
	}
	/* single pages: the page number follows the content instead of floating over it */
	.single .pn {
		position: static;
		margin-top: 40px;
	}
	/* single pages no longer scroll inside: the booklet grows to its longest page (Manual.svelte) */
	.scroller {
		min-height: 0;
	}
	.h2 {
		margin: 0;
		font-size: clamp(28px, 4.83cqi + 13.1px, 44px);
		line-height: 0.92;
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: -0.03em;
		overflow-wrap: break-word;
	}
	.lead {
		margin-top: clamp(12px, 1.38cqi + 7px, 16px);
		max-width: 46ch;
		font-size: clamp(15px, 0.69cqi + 12.6px, 17px);
		line-height: 1.45;
		color: var(--txt2);
	}
	.lab {
		font-family: var(--mono);
		font-size: clamp(11px, 0.35cqi + 9.8px, 12px);
		font-weight: 700;
		letter-spacing: 0.07em;
	}
	.hand {
		font-family: 'Caveat', 'Segoe Print', 'Bradley Hand', cursive;
		font-weight: 600;
	}
	.box {
		border: 3px solid var(--k);
		background: #fff;
		padding: clamp(14px, 2.76cqi + 5px, 22px) clamp(16px, 2.76cqi + 7px, 24px);
	}
	.box.dark {
		background: #0a0a0a;
		color: #f5f4ef;
	}
	.two {
		display: grid;
		grid-template-columns: 1fr;
	}
	@container (min-width: 460px) {
		.two {
			grid-template-columns: 1fr 1fr;
		}
	}

	/* Folded corners */
	.curl {
		position: absolute;
		bottom: 0;
		width: 58px;
		height: 58px;
		padding: 0;
		border: 0;
		cursor: var(--cur-pointer, pointer);
		transition:
			width 180ms,
			height 180ms;
		z-index: 5;
	}
	.curl-r {
		right: 0;
		background: linear-gradient(135deg, rgba(0, 0, 0, 0) 50%, #d9d6cb 50%, #f7f5ee 78%);
		box-shadow: -3px -3px 6px rgba(0, 0, 0, 0.18);
	}
	.curl-l {
		left: 0;
		background: linear-gradient(225deg, rgba(0, 0, 0, 0) 50%, #d9d6cb 50%, #f7f5ee 78%);
		box-shadow: 3px -3px 6px rgba(0, 0, 0, 0.18);
	}
	.curl:hover,
	.curl:focus-visible {
		width: 84px;
		height: 84px;
	}
	.curl:focus-visible {
		outline: 3px solid #0a0a0a;
		outline-offset: -3px;
		box-shadow: none;
	}

	/* ───── Covers ───── */
	.cover {
		display: flex;
		flex-direction: column;
		padding: clamp(22px, 6.2cqi, 40px) clamp(20px, 8.28cqi - 5px, 48px);
		background-color: var(--book-acc, #d4ff00);
		background-image: linear-gradient(to right, rgba(0, 0, 0, 0.28), rgba(0, 0, 0, 0.04) 3%, rgba(255, 255, 255, 0.08) 5%, rgba(0, 0, 0, 0) 9%);
	}
	.cover.back.spread {
		background-image: linear-gradient(to left, rgba(0, 0, 0, 0.28), rgba(0, 0, 0, 0.04) 3%, rgba(255, 255, 255, 0.08) 5%, rgba(0, 0, 0, 0) 9%);
	}
	.cover.back:not(.spread) {
		background-image: none;
	}
	.ctop {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		padding-bottom: clamp(8px, 1.38cqi + 3.2px, 12px);
		border-bottom: 3px solid var(--k);
		font-family: var(--mono);
		font-size: clamp(9px, 1.03cqi + 6.4px, 13px);
		font-weight: 700;
		letter-spacing: 0.07em;
		white-space: nowrap;
	}
	@container (max-width: 300px) {
		.ctop {
			letter-spacing: 0.02em;
		}
	}
	.ctitle {
		margin-top: clamp(20px, 4.83cqi + 3px, 34px);
		font-size: clamp(32px, 13.45cqi - 10px, 76px);
		line-height: 0.88;
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: -0.045em;
		hyphens: manual;
	}
	.csub {
		margin-top: clamp(12px, 2.76cqi + 2.3px, 20px);
		font-size: clamp(19px, 3.79cqi + 5.7px, 30px);
		line-height: 1.1;
		font-weight: 800;
		letter-spacing: -0.01em;
	}
	.cfor {
		margin-top: clamp(5px, 1cqi + 1.4px, 8px);
		font-family: var(--mono);
		font-size: clamp(10px, 1.03cqi + 6.4px, 13px);
		line-height: 1.55;
	}
	.fig {
		--fs: clamp(10px, 0.69cqi + 7.6px, 12px);
		position: relative;
		margin: clamp(26px, 1.38cqi + 21px, 30px) auto 0;
		width: min(360px, 66%);
		aspect-ratio: 360 / 330;
		font-family: var(--mono);
		font-size: var(--fs);
	}
	.fig > * {
		position: absolute;
	}
	.circle {
		left: 19.44%;
		top: 9.09%;
		width: 61.11%;
		height: 66.67%;
		box-sizing: border-box;
		border: 2px dashed var(--k);
		border-radius: 50%;
	}
	.fig :global(.flogo) {
		position: absolute;
		left: 22.22%;
		top: 12.12%;
		width: 55.56%;
		height: auto;
		color: #0a0a0a;
	}
	.dh {
		left: 19.44%;
		width: 61.11%;
		top: 82.42%;
		height: 2px;
		background: var(--k);
	}
	.dh-t {
		top: 80%;
		width: 2px;
		height: 5.45%;
		background: var(--k);
	}
	.dh-t.a {
		left: 19.44%;
	}
	.dh-t.b {
		left: 80%;
	}
	.dv {
		left: 88.33%;
		top: 9.09%;
		width: 2px;
		height: 66.67%;
		background: var(--k);
	}
	.dv-t {
		left: 86.1%;
		width: 5%;
		height: 2px;
		background: var(--k);
	}
	.dv-t.a {
		top: 9.09%;
	}
	.dv-t.b {
		top: 75.15%;
	}
	.fno {
		left: 0;
		top: 0;
		font-weight: 700;
	}
	.fscale {
		left: 0;
		right: 0;
		top: 86%;
		text-align: center;
	}
	.fig figcaption {
		left: -20%;
		right: -20%;
		top: 93.3%;
		text-align: center;
	}
	.cfoot {
		margin-top: auto;
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 12px;
		padding-top: clamp(10px, 1.38cqi + 5.2px, 14px);
		border-top: 3px solid var(--k);
	}
	.rev {
		font-family: var(--mono);
		font-size: clamp(10px, 0.69cqi + 7.6px, 12px);
		line-height: 1.65;
	}
	.open,
	.restart {
		min-height: 46px;
		padding: 0 18px;
		border: 3px solid var(--k);
		font-family: var(--mono);
		font-size: 13px;
		font-weight: 700;
		letter-spacing: 0.06em;
		cursor: var(--cur-pointer, pointer);
	}
	.open {
		margin-right: 52px;
		background: #0a0a0a;
		color: #f5f4ef;
	}
	.open:hover {
		background: #f5f4ef;
		color: #0a0a0a;
	}
	.restart {
		background: transparent;
		color: #0a0a0a;
		padding: 0 clamp(12px, 2.07cqi + 4.8px, 18px);
		font-size: clamp(11px, 0.69cqi + 8.6px, 13px);
	}
	.restart:hover {
		background: #0a0a0a;
		color: var(--book-acc, #d4ff00);
	}
	.barcode {
		flex: none;
		padding: 8px 10px 4px;
		background: #fff;
		border: 2px solid var(--k);
	}
	.cover:not(.back) .barcode {
		margin-right: 46px;
	}
	/* back cover in the spread: keep the button clear of the folded corner (bottom left) */
	.cover.back.spread .restart {
		margin-left: 52px;
	}
	.bars {
		display: flex;
		align-items: flex-end;
		height: 44px;
		gap: 2px;
	}
	.bars span {
		display: block;
		height: 100%;
		background: #0a0a0a;
	}
	.sn {
		margin-top: 3px;
		text-align: center;
		font-family: var(--mono);
		font-size: 10px;
		letter-spacing: 0.2em;
	}
	.barcode.small {
		padding: 5px 7px 3px;
	}
	.barcode.small .bars {
		height: 28px;
		gap: 1px;
	}
	.barcode.small .sn {
		font-size: 8px;
		letter-spacing: 0.16em;
	}
	.btitle {
		margin-top: clamp(40px, 6.9cqi + 16px, 60px);
		font-size: clamp(30px, 7.59cqi + 7.4px, 56px);
		line-height: 0.93;
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: -0.04em;
	}
	.btext {
		margin-top: clamp(16px, 2.07cqi + 8.8px, 22px);
		max-width: 420px;
		font-size: clamp(15px, 1.03cqi + 11.4px, 18px);
		line-height: 1.45;
	}
	.cover :global(.blogo) {
		margin-top: clamp(40px, 6.9cqi + 16px, 60px);
		width: clamp(90px, 10.3cqi + 54px, 120px);
		height: auto;
		color: #0a0a0a;
		margin-bottom: 32px;
	}

	/* ───── Inside cover ───── */
	.plate {
		position: relative;
		margin: 10px 0 0 4px;
		max-width: 460px;
		box-sizing: border-box;
		padding: clamp(20px, 2.07cqi + 12.8px, 26px) clamp(20px, 2.76cqi + 10.3px, 30px);
		border-radius: 6px;
		transform: rotate(-1.5deg);
		background: linear-gradient(135deg, #cfd2d4 0%, #f1f2f3 35%, #b4b8bb 55%, #e4e6e7 75%, #c3c6c8 100%);
		box-shadow:
			inset 0 0 0 2px #8d9194,
			inset 0 2px 0.6px rgba(255, 255, 255, 0.7),
			4px 8px 14px rgba(0, 0, 0, 0.3);
		font-family: var(--mono);
		font-size: clamp(11px, 1.03cqi + 8.4px, 14px);
		color: #1a1c1d;
		text-shadow: 0 1px 0 rgba(255, 255, 255, 0.6);
	}
	.screw {
		position: absolute;
		width: 11px;
		height: 11px;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 35%, #ffffff, #8e9295 70%);
	}
	.screw.tl {
		left: 9px;
		top: 9px;
	}
	.screw.tr {
		right: 9px;
		top: 9px;
	}
	.screw.bl {
		left: 9px;
		bottom: 9px;
	}
	.screw.br {
		right: 9px;
		bottom: 9px;
	}
	.plate-h {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding-bottom: 10px;
		border-bottom: 2px solid #1a1c1d;
	}
	.plate-h h2 {
		font-family: var(--font);
		font-weight: 900;
		font-stretch: 125%;
		font-size: clamp(20px, 2.76cqi + 10.3px, 28px);
		letter-spacing: 0;
	}
	.plate-h :global(svg) {
		width: clamp(32px, 4.14cqi + 17.5px, 44px);
		height: auto;
		opacity: 0.85;
		color: #1a1c1d;
	}
	.plate dl {
		margin: 12px 0 0;
		display: grid;
		grid-template-columns: clamp(80px, 13.8cqi + 44px, 130px) 1fr;
		row-gap: 8px;
		column-gap: 8px;
	}
	.plate dd {
		margin: 0;
		font-weight: 700;
	}
	.desc {
		margin-top: clamp(22px, 4.14cqi + 7.5px, 34px);
		padding: clamp(14px, 2.07cqi + 6.8px, 20px) clamp(16px, 2.07cqi + 8.8px, 22px);
		border: 3px solid var(--k);
		background: #fff;
		display: flex;
		gap: 18px;
	}
	.info {
		flex: none;
		width: 44px;
		height: 44px;
	}
	.desc p {
		margin-top: 8px;
		font-size: clamp(14px, 0.69cqi + 11.6px, 16px);
		line-height: 1.5;
	}
	.sticky {
		position: relative;
		box-sizing: border-box;
		padding: 28px 20px 18px;
		background: #fbf7e4;
		transform: rotate(var(--rot));
		box-shadow: 5px 8px 14px rgba(0, 0, 0, 0.3);
	}
	.sticky .hand {
		font-size: clamp(24px, 1.03cqi + 20.4px, 27px);
		line-height: 1.05;
	}
	.sticky.first {
		margin: clamp(30px, 6.9cqi + 6px, 50px) 0 0 auto;
		width: min(300px, 78%);
	}
	/* inside cover, bottom row: quick start beside the sticky note (stacked on narrow pages) */
	.inside-foot {
		margin-top: clamp(24px, 2.07cqi + 16px, 30px);
	}
	.inside-foot .sticky.first {
		margin-top: 30px;
	}
	.quick ol {
		margin-top: 12px;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.quick li {
		display: grid;
		grid-template-columns: 40px 1fr;
		align-items: start;
		column-gap: 6px;
		font-size: clamp(14px, 0.35cqi + 12.8px, 15px);
		line-height: 1.35;
		font-weight: 600;
	}
	.quick li > span:last-child,
	.quick .scope-t {
		padding-top: 6px;
	}
	@container (min-width: 560px) {
		.inside-foot {
			display: grid;
			grid-template-columns: 1fr 250px;
			column-gap: 28px;
			align-items: start;
		}
		.inside-foot .sticky.first {
			margin: 10px 6px 0 0;
			width: auto;
		}
		.inside-foot .sticky.first .big {
			font-size: 28px;
		}
	}
	.sticky.first .big {
		font-size: clamp(27px, 1.72cqi + 21px, 32px);
	}
	.sticky.first .small {
		margin-top: 8px;
		font-size: clamp(20px, 1.03cqi + 16.4px, 23px);
		color: #5a5a55;
	}
	.tape {
		position: absolute;
		top: -13px;
		left: 50%;
		width: 88px;
		height: 24px;
		margin-left: -44px;
		background: rgba(235, 232, 220, 0.72);
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
	}
	.sticky.n1 {
		margin: clamp(28px, 1.38cqi + 23px, 32px) 0 0 8px;
		width: min(230px, 72%);
	}
	.sticky.n2 {
		margin: clamp(28px, 1.38cqi + 23px, 32px) 8px 0 auto;
		width: min(270px, 80%);
	}
	/* wide page (spread): a margin note in the empty column beside the list */
	@container (min-width: 620px) {
		.sticky.n2 {
			position: absolute;
			right: 12px;
			top: 300px;
			width: 186px;
			margin: 0;
		}
		.sticky.n2 .hand {
			font-size: 23px;
		}
	}

	/* ───── Contents ───── */
	.toc {
		margin-top: clamp(14px, 2.76cqi + 4.3px, 22px);
		padding: 0;
		list-style: none;
	}
	.toc button {
		width: 100%;
		min-height: 44px;
		display: flex;
		align-items: baseline;
		gap: 10px;
		padding: 8px 0;
		border: 0;
		background: transparent;
		font-family: var(--mono);
		font-size: clamp(12px, 1.03cqi + 8.4px, 15px);
		color: #0a0a0a;
		text-align: left;
	}
	.tn {
		width: clamp(34px, 3.45cqi + 22px, 44px);
		flex: none;
	}
	.tt {
		flex: none;
		max-width: 70%;
	}
	.toc button:hover .tt,
	.toc button:focus-visible .tt {
		background: var(--book-acc, #d4ff00);
	}
	.dots {
		flex: 1;
		min-width: 12px;
		border-bottom: 2px dotted #0a0a0a;
		transform: translateY(-4px);
	}
	.tp {
		flex: none;
	}
	.howto {
		margin-top: clamp(22px, 2.76cqi + 12.3px, 30px);
		display: flex;
		gap: 14px;
		align-items: center;
		padding: 14px 16px;
		border: 3px solid var(--k);
		background: var(--book-acc, #d4ff00);
	}
	.howto svg {
		flex: none;
		width: clamp(32px, 2.76cqi + 22.3px, 40px);
		height: auto;
	}
	.howto p {
		font-size: clamp(14px, 0.35cqi + 12.8px, 15px);
		line-height: 1.4;
	}

	/* ───── § 1 ───── */
	/* the reading (number + winning side) on the left, the plain-words note leads on the right */
	.dims {
		margin: clamp(24px, 4.14cqi + 10px, 40px) 0 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: clamp(22px, 2.76cqi + 13px, 32px);
	}
	.dim {
		display: grid;
		grid-template-columns: clamp(92px, 22cqi, 140px) 1fr;
		column-gap: clamp(14px, 3.45cqi + 2px, 26px);
		align-items: start;
	}
	.dres {
		display: flex;
		flex-direction: column;
	}
	.dres .lab {
		font-weight: 400;
		font-size: clamp(10px, 0.35cqi + 8.8px, 11px);
		color: var(--txt2);
	}
	.dval {
		margin-top: 4px;
		font-size: clamp(28px, 4.5cqi + 12px, 42px);
		line-height: 0.9;
		font-weight: 900;
		font-stretch: 125%;
		letter-spacing: -0.03em;
	}
	.dwin {
		margin-top: 4px;
		font-size: clamp(13px, 0.69cqi + 10.6px, 15px);
		line-height: 1.15;
		font-weight: 800;
		hyphens: manual;
	}
	.dnote {
		font-size: clamp(15px, 0.69cqi + 12.6px, 17px);
		line-height: 1.4;
		font-weight: 500;
		color: var(--k);
	}
	/* the scale as a split: an open track, the winning side filled solid from its end up to the
	   marker, a tick at 50 so it reads which way it leans */
	.dim-bar {
		position: relative;
		margin-top: clamp(12px, 1.38cqi + 7px, 16px);
		height: 12px;
		box-sizing: border-box;
		border: 2px solid var(--k);
		background: repeating-linear-gradient(-45deg, rgb(10 10 10 / 0.22) 0 0.5px, transparent 1.5px 4.5px, rgb(10 10 10 / 0.22) 5px);
	}
	.dim-bar .fill {
		position: absolute;
		top: 0;
		bottom: 0;
		background: var(--k);
	}
	.dim-bar .fill.left {
		left: 0;
	}
	.dim-bar .fill.right {
		right: 0;
	}
	.dim-bar .mid {
		position: absolute;
		left: 50%;
		top: -7px;
		bottom: -7px;
		width: 2px;
		translate: -50% 0;
		background: var(--k);
	}
	/* the reading: a neon slider block on the scale */
	.dim-bar .marker {
		position: absolute;
		top: 50%;
		width: 18px;
		aspect-ratio: 1;
		translate: -50% -50%;
		background: var(--book-acc, #d4ff00);
		border: 3px solid #0a0a0a;
		box-shadow: 0 0 0 2px #fff;
	}
	.dends {
		display: flex;
		justify-content: space-between;
		gap: 8px;
		margin-top: 8px;
		font-family: var(--mono);
		font-size: clamp(10px, 0.35cqi + 8.8px, 11px);
		color: var(--txt2);
		hyphens: manual;
	}
	.dends > span:last-child {
		text-align: right;
	}
	/* each end: its share on top, the trait below (one line each, also on a phone) */
	.dends b {
		display: block;
		font-weight: 400;
		font-variant-numeric: tabular-nums;
	}
	/* the winning end: ink and bold, the other stays muted */
	.dends .win {
		color: var(--k);
		font-weight: 700;
	}
	.dends .win b {
		font-weight: 700;
	}

	/* ───── § 2 ───── */
	.legend {
		margin-top: clamp(10px, 0.69cqi + 7.6px, 12px);
		display: flex;
		align-items: center;
		gap: 10px;
		font-family: var(--mono);
		font-size: clamp(11px, 0.35cqi + 9.8px, 12px);
	}
	.sw {
		flex: none;
		width: 26px;
		height: 14px;
		box-sizing: border-box;
		border: 2px solid var(--k);
		background: var(--book-acc, #d4ff00);
	}
	.modules {
		margin-top: clamp(20px, 3.45cqi + 8px, 28px);
		display: flex;
		flex-direction: column;
		gap: clamp(14px, 1.38cqi + 9px, 18px);
	}
	.modules .box {
		padding-top: clamp(12px, 1.38cqi + 7px, 16px);
		padding-bottom: clamp(12px, 1.38cqi + 7px, 16px);
	}
	/* the module name is the box's heading: wide display type over a rule, one clear step above the
	   mono trait rows (which used to share its size and weight) */
	.modules .lab {
		padding-bottom: clamp(8px, 0.69cqi + 5.6px, 10px);
		border-bottom: 2px solid var(--k);
		font-family: inherit;
		font-size: clamp(17px, 1.38cqi + 12.2px, 21px);
		font-weight: 900;
		font-stretch: 125%;
		line-height: 1;
		letter-spacing: -0.01em;
		text-transform: uppercase;
	}
	.traits {
		margin-top: clamp(12px, 1.38cqi + 7px, 16px);
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: clamp(9px, 0.69cqi + 6.6px, 11px);
	}
	.traits li {
		display: grid;
		grid-template-columns: 1fr auto;
		grid-template-areas: 'n v' 'b b';
		row-gap: 3px;
		align-items: center;
		font-family: var(--mono);
		font-size: clamp(11px, 0.35cqi + 9.8px, 12px);
		text-transform: uppercase;
	}
	.tname {
		grid-area: n;
	}
	.tval {
		grid-area: v;
		text-align: right;
	}
	.tbar {
		grid-area: b;
		display: block;
		height: 12px;
		border: 2px solid var(--k);
	}
	.tbar span {
		display: block;
		height: 100%;
		background: #0a0a0a;
	}
	.traits li.top .tbar span {
		background: var(--book-acc, #d4ff00);
	}
	.traits li.top .tname,
	.traits li.top .tval {
		font-weight: 700;
	}
	@container (min-width: 460px) {
		.traits li {
			grid-template-columns: minmax(150px, 190px) 1fr 48px;
			grid-template-areas: 'n b v';
			column-gap: 12px;
		}
		.tbar {
			height: 16px;
		}
	}

	/* ───── § 3 ───── */
	.features {
		margin-top: clamp(24px, 4.14cqi + 10px, 40px);
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: clamp(18px, 1.38cqi + 13px, 22px);
		max-width: 48ch;
	}
	.features.cont,
	.warnings.cont {
		margin-top: 0;
	}
	.features li,
	.warnings li {
		display: grid;
		grid-template-columns: 40px 1fr;
		column-gap: 14px;
	}
	.fnum {
		width: 34px;
		height: 34px;
		box-sizing: border-box;
		border: 2px solid var(--k);
		background: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: var(--mono);
		font-size: 12px;
		font-weight: 700;
	}
	.features strong,
	.get strong {
		display: block;
		font-size: clamp(16px, 0.69cqi + 13.6px, 18px);
		line-height: 1.15;
		font-weight: 800;
	}
	.features p,
	.get p,
	.warnings p {
		margin-top: 4px;
		font-size: clamp(14px, 0.35cqi + 12.8px, 15px);
		line-height: 1.45;
		color: var(--txt2);
	}
	.get strong {
		font-size: clamp(15px, 0.35cqi + 13.8px, 16px);
	}
	/* scope of delivery (right page of § 3) */
	.scope {
		margin-top: clamp(28px, 2.76cqi + 18px, 36px);
		max-width: 52ch;
		padding: clamp(14px, 2.07cqi + 7px, 20px) clamp(16px, 2.07cqi + 9px, 22px);
		border: 3px solid var(--k);
		background: #fff;
	}
	.scope ul {
		margin-top: 10px;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.scope li {
		display: grid;
		grid-template-columns: 44px 1fr;
		align-items: baseline;
		column-gap: 8px;
		font-size: clamp(14px, 0.35cqi + 12.8px, 15px);
		line-height: 1.35;
	}
	.qty {
		font-family: var(--mono);
		font-size: clamp(14px, 0.69cqi + 11.6px, 16px);
		font-weight: 700;
	}
	.scope li.none {
		color: var(--txt2);
	}
	.scope-t {
		justify-self: start;
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		font-weight: 700;
		color: #0a0a0a;
		text-align: left;
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 3px;
		cursor: var(--cur-pointer, pointer);
	}
	.scope-t:hover {
		background: var(--book-acc, #d4ff00);
		text-decoration: none;
	}

	/* ───── § 4 ───── */
	.env {
		margin-top: clamp(22px, 3.45cqi + 10px, 34px);
		display: flex;
		flex-direction: column;
		gap: clamp(16px, 2.07cqi + 9px, 22px);
	}
	.env ul {
		margin-top: clamp(10px, 1.38cqi + 5px, 14px);
		padding-left: 18px;
		column-gap: 26px;
		row-gap: 4px;
		font-size: clamp(14px, 0.35cqi + 12.8px, 15px);
		line-height: 1.45;
	}

	/* ───── § 5 ───── */
	.intro {
		margin-top: clamp(12px, 1.38cqi + 7px, 16px);
		max-width: 50ch;
		font-size: clamp(15px, 0.69cqi + 12.6px, 17px);
		line-height: 1.45;
	}
	.intro + .box {
		margin-top: clamp(22px, 3.45cqi + 10px, 34px);
	}
	.box + .box {
		margin-top: clamp(16px, 2.07cqi + 9px, 22px);
	}
	.get {
		margin-top: clamp(12px, 1.38cqi + 7px, 16px);
		padding: 0;
		list-style: none;
		column-gap: 24px;
		row-gap: clamp(14px, 1.38cqi + 9px, 18px);
	}

	/* ───── Carousels (§ 5 steps, § 7 symptoms) ───── */
	.carousel {
		touch-action: pan-y;
	}
	.slides {
		display: grid;
	}
	/* all slides share one cell, so the box keeps the height of the longest one */
	.slide {
		grid-area: 1 / 1;
		opacity: 0;
		visibility: hidden;
		transform: translateX(var(--x, 0));
		transition:
			opacity 220ms ease,
			transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1),
			visibility 0s linear 320ms;
	}
	.slide.on {
		opacity: 1;
		visibility: visible;
		transform: none;
		transition-delay: 0s;
	}
	.how .slides {
		margin-top: clamp(12px, 1.38cqi + 7px, 16px);
	}
	.how .slide {
		display: grid;
		grid-template-columns: auto 1fr;
		column-gap: 16px;
		align-items: start;
	}
	.snum {
		font-size: clamp(40px, 4.14cqi + 26px, 54px);
		line-height: 0.8;
		font-weight: 900;
		font-stretch: 125%;
	}
	.how .slide p {
		font-size: clamp(16px, 0.69cqi + 13.6px, 18px);
		line-height: 1.35;
		font-weight: 700;
	}
	.car-ctl {
		margin-top: clamp(14px, 1.38cqi + 9px, 18px);
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.car-b {
		flex: none;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 3px solid var(--k);
		background: #fff;
		color: #0a0a0a;
		font-size: 14px;
		cursor: var(--cur-pointer, pointer);
		transition: transform 120ms;
	}
	.car-b:hover {
		background: #0a0a0a;
		color: #f5f4ef;
	}
	.car-b:active {
		transform: translateY(1px);
	}
	.segs {
		flex: 1;
		display: flex;
		gap: 4px;
	}
	.seg {
		flex: 1;
		height: 44px;
		padding: 0;
		border: 0;
		background: linear-gradient(#0a0a0a, #0a0a0a) center / 100% 4px no-repeat;
		cursor: var(--cur-pointer, pointer);
	}
	.seg.on {
		background-size: 100% 14px;
	}
	.seg:hover:not(.on) {
		background-size: 100% 8px;
	}
	.how .car-b {
		background: transparent;
	}
	.how .car-b:hover {
		background: #0a0a0a;
		color: var(--book-acc, #d4ff00);
	}

	/* ───── § 6 ───── */
	.lead-wrap {
		position: relative;
	}
	.scribble {
		margin: 6px 6px 0 auto;
		width: max-content;
		transform: rotate(-5deg);
		color: #e30613;
		font-size: clamp(24px, 2.07cqi + 16.8px, 30px);
		line-height: 1;
	}
	@container (min-width: 460px) {
		.scribble {
			position: absolute;
			right: clamp(0px, 15.17cqi - 46px, 50px);
			top: -12px;
			margin: 0;
		}
	}
	.warnings {
		margin-top: clamp(28px, 4.83cqi + 12px, 46px);
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: clamp(22px, 2.76cqi + 13px, 32px);
		max-width: 48ch;
	}
	.warnings li {
		grid-template-columns: 46px 1fr;
		column-gap: 16px;
	}
	.warn {
		width: 46px;
		height: 41px;
	}
	.warnings strong {
		display: block;
		font-size: clamp(16px, 0.69cqi + 13.6px, 18px);
		line-height: 1.15;
		font-weight: 800;
	}

	/* safety label (first warning) */
	.label-warn {
		margin-top: clamp(26px, 3.45cqi + 14px, 38px);
		max-width: 52ch;
		border: 3px solid var(--k);
		background: #fff;
		box-shadow: 6px 6px 0.6px #0a0a0a;
	}
	.lw-head {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px 14px;
		background: #0a0a0a;
		color: var(--book-acc, #d4ff00);
		font-family: var(--mono);
		font-size: clamp(13px, 0.69cqi + 10.6px, 15px);
		font-weight: 700;
		letter-spacing: 0.14em;
	}
	.lw-head .warn {
		width: 32px;
		height: 29px;
	}
	.lw-body {
		padding: clamp(14px, 1.38cqi + 9px, 18px) clamp(14px, 2.07cqi + 7px, 20px);
	}
	.lw-body strong {
		display: block;
		font-size: clamp(20px, 1.38cqi + 15px, 24px);
		line-height: 1.1;
		font-weight: 900;
		font-stretch: 112%;
		letter-spacing: -0.01em;
	}
	.lw-body p {
		margin-top: 6px;
		font-size: clamp(15px, 0.69cqi + 12.6px, 17px);
		line-height: 1.4;
	}
	.label-warn + .warnings {
		margin-top: clamp(26px, 3.45cqi + 14px, 36px);
	}

	/* operator acknowledgement (right page) */
	.ack {
		position: relative;
		margin-top: clamp(28px, 2.76cqi + 18px, 36px);
		max-width: 52ch;
		padding: clamp(14px, 2.07cqi + 7px, 20px) clamp(16px, 2.07cqi + 9px, 22px) clamp(12px, 1.38cqi + 7px, 16px);
		border: 3px solid var(--k);
		background: #fff;
	}
	.ack-c {
		margin-top: 10px;
		min-height: 44px;
		display: flex;
		align-items: center;
		gap: 12px;
		line-height: 1.35;
		font-weight: 700;
		font-size: clamp(14px, 0.35cqi + 12.8px, 15px);
		cursor: var(--cur-pointer, pointer);
	}
	.ack-c input {
		appearance: none;
		flex: none;
		width: 22px;
		height: 22px;
		margin: 0;
		border: 3px solid var(--k);
		background: #fff;
		display: grid;
		place-content: center;
		cursor: var(--cur-pointer, pointer);
	}
	.ack-c input:checked {
		background: var(--book-acc, #d4ff00);
	}
	.ack-c input:checked::after {
		content: '';
		width: 10px;
		height: 10px;
		background: #0a0a0a;
	}
	.sig {
		position: relative;
		margin-top: 6px;
	}
	.pad.sig-pad {
		position: relative;
		inset: auto;
		display: block;
		height: 72px;
	}
	.sig-line {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		border-top: 2px solid var(--k);
		padding-top: 6px;
		font-family: var(--mono);
		font-size: clamp(10px, 0.35cqi + 8.8px, 11px);
		letter-spacing: 0.07em;
		text-transform: uppercase;
	}
	.sig-tools {
		display: flex;
		gap: 8px;
	}
	.sig-line .tool {
		/* touch target: 44px like every other control on the site */
		min-height: 44px;
		padding: 0 10px;
		font-size: 11px;
	}
	.ack-stamp {
		position: absolute;
		/* on the signature area, above the line */
		right: clamp(14px, 2.76cqi + 4px, 26px);
		bottom: clamp(60px, 2.76cqi + 48px, 72px);
		pointer-events: none;
		transform: rotate(-5deg);
		animation: stamp 260ms cubic-bezier(0.3, 1.6, 0.5, 1) both;
	}
	.ack-stamp span {
		display: block;
		padding: 6px 10px;
		border: 3px solid #e30613;
		color: #e30613;
		font-family: var(--mono);
		font-size: clamp(12px, 0.69cqi + 9.6px, 14px);
		font-weight: 700;
		letter-spacing: 0.1em;
		background: rgba(244, 242, 234, 0.6);
		opacity: 0.9;
	}
	@keyframes stamp {
		from {
			opacity: 0;
			transform: rotate(-5deg) scale(1.6);
		}
		to {
			opacity: 1;
			transform: rotate(-5deg) scale(1);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.ack-stamp {
			animation: none;
		}
	}

	/* ───── § 7 ───── */
	.coffee {
		position: absolute;
		left: 40px;
		bottom: 60px;
		width: clamp(150px, 13.8cqi + 102px, 190px);
		height: auto;
		opacity: 0.22;
		pointer-events: none;
	}
	.single .coffee {
		left: auto;
		right: 10px;
		bottom: 30px;
	}
	.faq {
		position: relative;
		margin-top: clamp(24px, 4.14cqi + 10px, 40px);
	}
	.card {
		box-sizing: border-box;
		margin-right: 8px;
		padding: clamp(18px, 3.45cqi + 6px, 30px) clamp(18px, 3.45cqi + 6px, 28px);
		border: 3px solid var(--k);
		background: #fff;
		box-shadow: 8px 8px 0.6px #0a0a0a;
	}
	.symptom {
		margin-top: 8px;
		font-size: clamp(22px, 2.76cqi + 13px, 30px);
		line-height: 1.05;
		font-weight: 900;
		font-stretch: 112%;
		letter-spacing: -0.02em;
	}
	.card dl {
		margin: clamp(18px, 2.07cqi + 11px, 24px) 0 0;
		padding-top: clamp(14px, 1.38cqi + 9px, 18px);
		border-top: 2px solid var(--k);
		display: grid;
		grid-template-columns: clamp(70px, 10cqi + 36px, 96px) 1fr;
		row-gap: 12px;
		font-size: clamp(15px, 0.69cqi + 12.6px, 17px);
		line-height: 1.4;
	}
	.card dt {
		padding-top: 3px;
		font-family: var(--mono);
		font-size: clamp(10px, 0.35cqi + 8.8px, 11px);
		letter-spacing: 0.07em;
	}
	.card dd {
		margin: 0;
	}
	.faq .car-ctl {
		margin-top: clamp(20px, 2.07cqi + 13px, 26px);
		margin-right: 8px;
	}

	/* ───── § 8 ───── */
	.patches {
		margin-top: clamp(14px, 1.38cqi + 9.2px, 18px);
		padding: 0;
		list-style: none;
		border-top: 3px solid var(--k);
	}
	.patches li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 16px;
		padding: 14px 0;
		border-bottom: 2px solid var(--k);
		font-size: clamp(14px, 0.35cqi + 12.8px, 15px);
		font-weight: 700;
	}
	.status {
		flex-shrink: 0;
		padding: 3px 8px;
		background: var(--book-acc, #d4ff00);
		border: 2px solid var(--k);
		font-family: var(--mono);
		font-size: 11px;
		font-weight: 700;
	}

	/* firmware display */
	.fw {
		margin-top: clamp(28px, 2.76cqi + 18px, 36px);
		max-width: 52ch;
		padding: clamp(14px, 2.07cqi + 7px, 20px);
		background: #0a0a0a;
		color: var(--book-acc, #d4ff00);
		box-shadow: 6px 6px 0.6px var(--book-acc, #d4ff00);
		font-family: var(--mono);
	}
	.fw-rows {
		margin: 0;
		display: grid;
		grid-template-columns: auto 1fr;
		column-gap: 18px;
		row-gap: 4px;
		font-size: clamp(11px, 0.35cqi + 9.8px, 12px);
		letter-spacing: 0.08em;
	}
	.fw-rows dt {
		color: #9a9994;
	}
	.fw-rows dd {
		margin: 0;
		font-weight: 700;
	}
	.fw-bar {
		margin-top: 12px;
		display: grid;
		grid-template-columns: repeat(12, 1fr);
		gap: 3px;
		height: 12px;
	}
	.fw-bar span {
		border: 1px solid var(--book-acc, #d4ff00);
	}
	.fw-bar span.on {
		background: var(--book-acc, #d4ff00);
	}
	.fw-msg {
		margin-top: 10px;
		min-height: 2.8em;
		font-size: clamp(11px, 0.35cqi + 9.8px, 12px);
		line-height: 1.4;
		letter-spacing: 0.06em;
		color: #f5f4ef;
	}
	.fw-btn {
		margin-top: 8px;
		min-height: 44px;
		padding: 0 14px;
		border: 2px solid var(--book-acc, #d4ff00);
		background: transparent;
		color: var(--book-acc, #d4ff00);
		font-family: var(--mono);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.08em;
		cursor: var(--cur-pointer, pointer);
		transition: transform 120ms;
	}
	.fw-btn:hover {
		background: var(--book-acc, #d4ff00);
		color: #0a0a0a;
	}
	.fw-btn:active {
		transform: translateY(1px);
	}
	.fw-btn[aria-disabled='true'] {
		opacity: 0.4;
		background: transparent;
		color: var(--book-acc, #d4ff00);
	}
	.fw .fw-btn:focus-visible {
		outline: 3px solid #f5f4ef;
		outline-offset: 2px;
		box-shadow: none;
	}

	/* ───── § 9 ───── */
	.sliders {
		margin-top: clamp(24px, 3.45cqi + 12px, 36px);
		display: flex;
		flex-direction: column;
		gap: clamp(14px, 2.07cqi + 7px, 20px);
	}
	.sliders label {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-family: var(--mono);
		font-size: clamp(11px, 0.69cqi + 8.6px, 13px);
		text-transform: uppercase;
		letter-spacing: 0.04em;
	}
	.sl-h {
		display: flex;
		justify-content: space-between;
		gap: 12px;
	}
	.sliders input {
		width: 100%;
		height: 44px;
		margin: 0;
		accent-color: #0a0a0a;
		cursor: var(--cur-pointer, pointer);
	}
	.result {
		margin: clamp(20px, 2.07cqi + 12.8px, 26px) 8px 0 0;
		padding: clamp(18px, 2.76cqi + 8.3px, 26px);
		background: #0a0a0a;
		color: #f5f4ef;
		box-shadow: 8px 8px 0.6px var(--book-acc, #d4ff00);
	}
	.rlab {
		font-family: var(--mono);
		font-size: clamp(11px, 0.69cqi + 8.6px, 13px);
		color: var(--book-acc, #d4ff00);
	}
	.score {
		margin-top: 6px;
		font-size: clamp(56px, 9.66cqi + 30.2px, 92px);
		line-height: 0.9;
		font-weight: 900;
		font-stretch: 125%;
	}
	.result p {
		margin-top: 12px;
		font-size: clamp(16px, 0.69cqi + 13.6px, 18px);
		line-height: 1.35;
	}

	/* ───── Notes ───── */
	.lined {
		position: relative;
		margin-top: clamp(14px, 1.38cqi + 9.2px, 18px);
		min-height: clamp(250px, 27.6cqi + 153px, 330px);
		background-image: repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0) 0, rgba(0, 0, 0, 0) var(--lh), rgba(10, 10, 10, 0.22) var(--lh), rgba(10, 10, 10, 0.22) calc(var(--lh) + 2px));
		--lh: clamp(34px, 2.07cqi + 26.8px, 40px);
	}
	.lined .ink {
		padding: 4px 0 0 6px;
		font-size: clamp(22px, 2.76cqi + 14.3px, 30px);
		line-height: calc(var(--lh) + 2px);
		color: #1f3fbf;
		transform: rotate(-1deg);
	}
	/* typed notes continue on the same ruled lines, in the same hand */
	.lined .typed {
		display: block;
		box-sizing: border-box;
		width: 100%;
		margin: 0;
		padding: 0 0 0 6px;
		border: 0;
		background: transparent;
		resize: none;
		overflow: hidden;
	}
	.pad {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		max-width: none;
		touch-action: none;
		cursor: var(--cur-pencil, crosshair);
	}
	.pad-tools {
		margin-top: 12px;
		display: flex;
		justify-content: flex-end;
		gap: 8px;
	}
	.tool {
		min-height: 44px;
		padding: 0 14px;
		border: 2px solid var(--k);
		background: transparent;
		color: #0a0a0a;
		font-family: var(--mono);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.06em;
		cursor: var(--cur-pointer, pointer);
	}
	.tool:hover {
		background: #0a0a0a;
		color: #f5f4ef;
	}
	.tool[aria-disabled='true'] {
		opacity: 0.35;
		cursor: var(--cur-no, not-allowed);
		background: transparent;
		color: #0a0a0a;
	}
	.imprint {
		margin-top: clamp(24px, 2.07cqi + 16.8px, 30px);
		display: flex;
		align-items: center;
		gap: clamp(14px, 2.76cqi + 4.3px, 22px);
		padding-top: clamp(14px, 1.38cqi + 9.2px, 18px);
		border-top: 2px solid var(--k);
	}
	.stamp {
		flex: none;
		width: clamp(78px, 8.97cqi + 46.6px, 104px);
		aspect-ratio: 1;
		box-sizing: border-box;
		border: 3px solid #e30613;
		border-radius: 50%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		transform: rotate(-14deg);
		color: #e30613;
		font-family: var(--mono);
		font-weight: 700;
		text-align: center;
		opacity: 0.85;
	}
	.stamp span {
		font-size: clamp(8px, 0.69cqi + 5.6px, 10px);
		letter-spacing: 0.1em;
	}
	.stamp b {
		font-size: clamp(17px, 1.72cqi + 11px, 22px);
		line-height: 1;
	}
	.imprint p {
		font-family: var(--mono);
		font-size: clamp(10px, 0.35cqi + 8.8px, 11px);
		line-height: 1.6;
		color: #5a5a55;
	}
	.ticket {
		margin-top: clamp(24px, 2.07cqi + 16.8px, 30px);
		min-height: 52px;
		display: inline-flex;
		align-items: center;
		padding: 0 22px;
		background: var(--book-acc, #d4ff00);
		color: #0a0a0a;
		border: 3px solid #0a0a0a;
		box-shadow: 5px 5px 0.6px #0a0a0a;
		font-weight: 800;
		font-size: clamp(15px, 0.35cqi + 13.8px, 16px);
		text-transform: uppercase;
		letter-spacing: 0.04em;
		transition:
			transform 0.15s,
			box-shadow 0.15s;
	}
	.ticket:hover {
		transform: translate(-2px, -2px);
		box-shadow: 7px 7px 0.6px #0a0a0a;
	}
	.ticket:active {
		transform: translate(4px, 4px);
		box-shadow: 0 0 0 #0a0a0a;
	}

	@media (prefers-reduced-motion: reduce) {
		.slide,
		.slide.on,
		.car-b {
			transition: none;
		}
	}
</style>
