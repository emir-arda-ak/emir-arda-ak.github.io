<script>
	import { onMount, tick } from 'svelte';
	import { i18n, t } from '$lib/i18n/index.svelte.js';
	import { navClick } from '$lib/sfx.js';
	import { reducedMotion } from '$lib/theme.svelte.js';

	/**
	 * Section index for the case studies. Built from the page itself: every numbered label
	 * (".cs-label" starting with "01 —", "02 —" …) inside article.case becomes one key, so no case
	 * page needs to know about it.
	 *
	 * Desktop (wide gutter): a strip of numbered keys at the right edge. Read sections fill up in ink,
	 * the current one fills with lime as you read through it and pops out of the strip. Hover/focus
	 * slides its name out; when the current section changes while scrolling, the name flashes once.
	 * Click: a soft key tap (navClick) and the page glides there.
	 * Narrow screens: a chip bottom right ("02/05" + progress) opens the same list.
	 * Reduced motion: no glide, no pop, no flash, just the state.
	 *
	 * Other pages (the home page) pass `sections` instead: [selector, name][] in page order, numbered from 00.
	 * `phone: false` drops the chip on phones (the home page: there it only sat on the running text).
	 * Phones: the chip tucks away while you scroll down (reading) and comes back when you scroll up.
	 */
	/** @type {{ sections?: [string, string][], phone?: boolean }} */
	let { sections, phone = true } = $props();

	/** @type {{ num: string, name: string, label: string, el: HTMLElement }[]} */
	let secs = $state([]);
	let active = $state(0);
	let prog = $state(0); // 0..1 through the current section
	let total = $state(0); // 0..1 through all sections
	let show = $state(false);
	let flash = $state(-1);
	let open = $state(false);
	/* phones: tucked away while scrolling down, back on scroll up (CSS applies it only on phones) */
	let tuck = $state(false);
	let lastY = 0;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let flashT;
	let raf = 0;
	/** the section whose name was announced last; -1 = none yet, or the strip was hidden since */
	let named = -1;

	const c = $derived(t().caseNav);
	/* the chip counts to the last key's number: 05 on a case (01–05) and on the home page (00–05) */
	const lastNum = $derived(secs[secs.length - 1]?.num ?? '');

	function scan() {
		if (sections) {
			/** @type {typeof secs} */
			const list = [];
			sections.forEach(([sel, name], i) => {
				const el = /** @type {HTMLElement | null} */ (document.querySelector(sel));
				const num = String(i).padStart(2, '0');
				if (el) list.push({ num, name, label: `${num} — ${name}`, el });
			});
			secs = list;
			return measure();
		}
		const art = document.querySelector('article.case');
		if (!art) return (secs = []);
		/** @type {typeof secs} */
		const out = [];
		art.querySelectorAll('.cs-label').forEach((l) => {
			const m = /^\s*(\d{2})\s*[—–-]\s*(.+)$/.exec(l.textContent ?? '');
			if (!m) return;
			const el = /** @type {HTMLElement} */ (l.closest('section') ?? l);
			if (out.some((s) => s.el === el)) return;
			out.push({ num: m[1], name: m[2].trim(), label: `${m[1]} — ${m[2].trim()}`, el });
		});
		secs = out;
		measure();
	}

	/** @param {boolean} [scrolled] only scrolling announces a name, not the first measurement or a language change */
	function measure(scrolled = false) {
		raf = 0;
		if (!secs.length) return;
		const vh = innerHeight;
		const line = vh * 0.4; // reading line
		const tops = secs.map((s) => s.el.getBoundingClientRect().top);
		const end = secs[secs.length - 1].el.getBoundingClientRect().bottom;
		let a = 0;
		for (let i = 0; i < tops.length; i++) if (tops[i] <= line) a = i;
		const next = a + 1 < tops.length ? tops[a + 1] : end;
		prog = Math.min(1, Math.max(0, (line - tops[a]) / Math.max(1, next - tops[a])));
		total = Math.min(1, Math.max(0, (line - tops[0]) / Math.max(1, end - tops[0])));
		show = tops[0] < vh * 0.65 && end > vh * 0.25;
		active = a;
		if (!show) {
			named = -1;
			open = false;
		} else if (scrolled && a !== named) {
			// also for the first section: the strip arrives with its name out
			named = a;
			if (!reducedMotion()) {
				flash = a;
				clearTimeout(flashT);
				flashT = setTimeout(() => (flash = -1), 1100);
			}
		}
	}
	const onScroll = () => {
		const y = scrollY;
		if (y - lastY > 8 && !open) tuck = true;
		else if (lastY - y > 8) tuck = false;
		if (Math.abs(y - lastY) > 8) lastY = y;
		if (!raf) raf = requestAnimationFrame(() => measure(true));
	};
	const onResize = () => {
		if (!raf) raf = requestAnimationFrame(() => measure());
	};

	/** @param {number} i */
	function go(i) {
		const s = secs[i];
		if (!s) return;
		navClick();
		open = false;
		flash = -1;
		s.el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
		// keyboard and screen reader users land in the section too
		if (!s.el.hasAttribute('tabindex')) s.el.setAttribute('tabindex', '-1');
		s.el.focus({ preventScroll: true });
	}

	/** @param {KeyboardEvent} e */
	function keys(e) {
		if (e.key === 'Escape' && open) {
			open = false;
			/** @type {HTMLElement | null} */ (document.querySelector('.cnav-chip'))?.focus();
		}
	}
	/** @param {PointerEvent} e */
	function outside(e) {
		if (open && !(/** @type {Element} */ (e.target).closest('.cnav-m'))) open = false;
	}

	onMount(() => {
		tick().then(scan);
		addEventListener('scroll', onScroll, { passive: true });
		addEventListener('resize', onResize, { passive: true });
		return () => {
			removeEventListener('scroll', onScroll);
			removeEventListener('resize', onResize);
			cancelAnimationFrame(raf);
			clearTimeout(flashT);
		};
	});
	// labels change with the language
	$effect(() => {
		void i18n.lang;
		void sections;
		tick().then(scan);
	});
</script>

<svelte:window onkeydown={keys} onpointerdown={outside} />

{#if secs.length > 1}
	<!-- desktop: the key strip in the right gutter -->
	<nav class="cnav" class:show aria-label={c.nav} data-sfx="off">
		<ol>
			{#each secs as s, i (s.el)}
				<li>
					<button
						type="button"
						class="key"
						class:done={i < active}
						class:cur={i === active}
						class:flash={flash === i}
						style="--p:{i === active ? prog : i < active ? 1 : 0}"
						aria-current={i === active ? 'true' : undefined}
						aria-label={c.go.replace('{s}', s.label)}
						tabindex={show ? 0 : -1}
						onclick={() => go(i)}>
						<span class="fill" aria-hidden="true"></span>
						<span class="n">{s.num}</span>
						<span class="flag" aria-hidden="true">{s.name}</span>
					</button>
				</li>
			{/each}
		</ol>
	</nav>

	<!-- narrow screens: a chip that opens the list -->
	<div class="cnav-m" class:show class:tuck class:no-phone={!phone} data-sfx="off">
		{#if open}
			<ol class="sheet" id="cnav-sheet">
				{#each secs as s, i (s.el)}
					<li>
						<button type="button" class:done={i < active} class:cur={i === active} aria-current={i === active ? 'true' : undefined} onclick={() => go(i)}>
							<span class="n">{s.num}</span><span class="nm">{s.name}</span>
						</button>
					</li>
				{/each}
			</ol>
		{/if}
		<button
			type="button"
			class="cnav-chip"
			class:open
			style="--t:{total}"
			aria-expanded={open}
			aria-controls="cnav-sheet"
			aria-label={open ? c.close : c.open.replace('{n}', secs[active]?.num ?? '').replace('{total}', lastNum)}
			tabindex={show ? 0 : -1}
			onclick={() => {
				navClick();
				open = !open;
			}}>
			<span class="cn">{secs[active]?.num}<i>/</i>{lastNum}</span>
			<span class="arw" aria-hidden="true">{open ? '×' : '▲'}</span>
			<span class="bar" aria-hidden="true"></span>
		</button>
	</div>
{/if}

<style>
	/* ── desktop strip ── */
	.cnav {
		position: fixed;
		z-index: 20;
		top: 50%;
		/* centred in the right gutter */
		right: max(6px, calc(var(--pad) / 2 - 19px));
		translate: 140% -50%;
		opacity: 0;
		pointer-events: none;
		transition: translate 0.45s cubic-bezier(0.34, 1.4, 0.64, 1), opacity 0.25s;
	}
	.cnav.show {
		translate: 0 -50%;
		opacity: 1;
		pointer-events: auto;
	}
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.cnav ol {
		display: flex;
		flex-direction: column;
		/* the keys share their rules like one strip */
		gap: 0;
	}
	.cnav li + li {
		margin-top: -3px;
	}
	.key {
		position: relative;
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		padding: 0;
		border: 3px solid var(--ink);
		background: var(--card);
		color: var(--ink);
		font-family: var(--mono);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.02em;
		cursor: var(--cur-pointer, pointer);
		transition:
			translate 0.4s cubic-bezier(0.34, 1.56, 0.64, 1),
			box-shadow 0.4s cubic-bezier(0.34, 1.56, 0.64, 1),
			background 0.2s,
			color 0.2s;
	}
	/* the fill rises inside the key like a gauge */
	.fill {
		position: absolute;
		inset: 0;
		background: var(--accent);
		transform-origin: bottom;
		scale: 1 var(--p);
		transition: scale 0.12s linear;
	}
	.n {
		position: relative;
	}
	.key.done {
		background: var(--ink);
		color: var(--paper);
	}
	.key.done .fill {
		scale: 1 0;
	}
	.key.cur {
		z-index: 1;
		color: var(--on-accent);
		translate: -10px 0;
		box-shadow: 5px 5px 0.6px var(--hard);
	}
	/* the number sits on a paper tag so it stays legible over the rising fill */
	.key.cur .n {
		padding: 1px 3px;
		background: var(--card);
		color: var(--ink);
	}
	.key:hover {
		translate: -4px 0;
	}
	.key.cur:hover {
		translate: -12px 0;
	}
	.key:active {
		translate: -8px 3px;
		box-shadow: 0 0 0 var(--hard);
		transition-duration: 0.08s;
	}
	.key:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 2px;
	}
	/* the name tab slides out to the left */
	.flag {
		position: absolute;
		right: calc(100% + 3px);
		top: 50%;
		padding: 7px 10px 6px;
		background: var(--ink);
		color: var(--paper);
		font-size: 11px;
		letter-spacing: 0.08em;
		white-space: nowrap;
		pointer-events: none;
		translate: 14px -50%;
		clip-path: inset(0 0 0 100%);
		transition:
			clip-path 0.22s cubic-bezier(0.2, 0.8, 0.2, 1),
			translate 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
	}
	.key:hover .flag,
	.key:focus-visible .flag,
	.key.flash .flag {
		clip-path: inset(0);
		translate: 0 -50%;
	}
	.key.cur .flag {
		box-shadow: inset 0 -3px 0.6px var(--accent);
	}

	/* ── narrow screens: chip + sheet ── */
	.cnav-m {
		display: none;
	}
	@media (max-width: 1279px) {
		.cnav {
			display: none;
		}
		.cnav-m {
			display: block;
			position: fixed;
			z-index: 20;
			right: 16px;
			bottom: max(16px, env(safe-area-inset-bottom));
			translate: 0 calc(100% + 40px);
			transition: translate 0.4s cubic-bezier(0.34, 1.4, 0.64, 1);
		}
		.cnav-m.show {
			translate: 0 0;
		}
	}
	@media (max-width: 640px) {
		.cnav-m.no-phone {
			display: none;
		}
		/* reading (scrolling down): out of the way of the text; keyboard focus brings it back */
		.cnav-m.show.tuck:not(:focus-within) {
			translate: 0 calc(100% + 40px);
		}
	}
	.cnav-chip {
		position: relative;
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 48px;
		padding: 0 14px 4px;
		border: 3px solid var(--ink);
		background: var(--card);
		color: var(--ink);
		box-shadow: 4px 4px 0.6px var(--hard);
		font-family: var(--mono);
		font-size: 14px;
		font-weight: 700;
		cursor: var(--cur-pointer, pointer);
		-webkit-tap-highlight-color: transparent;
		transition: translate 0.08s, box-shadow 0.08s;
	}
	.cnav-chip:active {
		translate: 3px 3px;
		box-shadow: 1px 1px 0.6px var(--hard);
	}
	.cnav-chip:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 2px;
	}
	.cnav-chip i {
		font-style: normal;
		opacity: 0.45;
		margin: 0 2px;
	}
	.cnav-chip.open {
		background: var(--accent);
		color: var(--on-accent);
	}
	/* reading progress over the whole case, along the bottom of the chip */
	.bar {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 4px;
		background: var(--accent);
		transform-origin: left;
		scale: var(--t) 1;
		transition: scale 0.12s linear;
	}
	.cnav-chip.open .bar {
		background: var(--ink);
	}
	.sheet {
		position: absolute;
		right: 0;
		bottom: calc(100% + 12px);
		width: min(300px, calc(100vw - 32px));
		border: 3px solid var(--ink);
		background: var(--card);
		box-shadow: 6px 6px 0.6px var(--hard);
		animation: up 0.32s cubic-bezier(0.34, 1.4, 0.64, 1);
	}
	@keyframes up {
		from {
			translate: 0 16px;
			opacity: 0;
		}
	}
	.sheet li + li {
		border-top: 3px solid var(--ink);
	}
	.sheet button {
		display: flex;
		gap: 12px;
		align-items: baseline;
		width: 100%;
		min-height: 48px;
		padding: 13px 14px;
		border: 0;
		background: none;
		color: var(--ink);
		text-align: left;
		font-family: var(--mono);
		font-size: 13px;
		letter-spacing: 0.06em;
		cursor: var(--cur-pointer, pointer);
	}
	.sheet button .n {
		font-weight: 700;
	}
	.sheet button.done {
		color: var(--muted);
	}
	.sheet button.cur {
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 700;
	}
	.sheet button:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: -6px;
	}

	@media (prefers-reduced-motion: reduce) {
		.cnav,
		.cnav-m,
		.key,
		.fill,
		.bar,
		.flag {
			transition: none;
		}
		.key.cur,
		.key:hover,
		.key.cur:hover {
			translate: none;
		}
		.sheet {
			animation: none;
		}
	}
</style>
