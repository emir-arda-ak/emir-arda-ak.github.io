<script>
	import { page } from '$app/state';
	import { t } from '$lib/i18n/index.svelte.js';
	import { viewer, openViewer, closeViewer, takeOpener } from './viewer.svelte.js';
	import { slideClick } from '$lib/sfx.js';

	/**
	 * Full-screen image viewer for case studies (state in viewer.svelte.js). A square button in the
	 * top-right corner of an image opens it large in a modal dialog; a click/tap on the image itself
	 * does the same. Esc, ✕ or a click on the dark backdrop closes it, and focus goes back to the button.
	 *
	 * Paging (← → buttons, arrow keys, swipe) only when the picture belongs to a carousel: those
	 * (StepCarousel, Showcase, the Tells Armory screenshots) bring their own ZoomButton and open
	 * the viewer with all their slides. Every other <img> in article.case gets a corner button from
	 * here and opens alone, except header logos/avatars, links/buttons (posters), decorative images
	 * (alt=""), draggable carousels (draggable="false"), tiny images and [data-zoom="off"].
	 */
	const SKIP = '.head, a, button, [data-zoom="off"]';
	const MIN_W = 120;
	const ICON = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 8V2h6M12 2h6v6M18 12v6h-6M8 18H2v-6" /></svg>';

	const v = $derived(t().viewer);

	/** @type {HTMLDialogElement | undefined} */
	let dialog = $state();
	const list = $derived(viewer.items);
	const cur = $derived(list[viewer.i]);
	const many = $derived(list.length > 1);

	$effect(() => {
		if (!dialog) return;
		if (viewer.open && !dialog.open) {
			document.documentElement.style.overflow = 'hidden';
			dialog.showModal();
		} else if (!viewer.open && dialog.open) dialog.close();
	});
	function closed() {
		closeViewer();
		document.documentElement.style.removeProperty('overflow');
		takeOpener()?.focus({ preventScroll: true });
	}
	/* the same click as the other carousels, for arrows, ← → keys and swipe alike */
	/** @param {number} d */
	const step = (d) => {
		if (!many) return;
		slideClick();
		viewer.i = (viewer.i + d + list.length) % list.length;
	};

	/** @param {KeyboardEvent} e */
	function keys(e) {
		if (e.key === 'ArrowRight') (e.preventDefault(), step(1));
		else if (e.key === 'ArrowLeft') (e.preventDefault(), step(-1));
	}

	// swipe left/right on touch, unless the visitor has pinch-zoomed into the picture
	/** @type {{ x: number, y: number } | null} */
	let sw = null;
	/** @param {PointerEvent} e */
	const swStart = (e) => e.pointerType === 'touch' && (sw = { x: e.clientX, y: e.clientY });
	/** @param {PointerEvent} e */
	function swEnd(e) {
		if (!sw || e.pointerType !== 'touch') return;
		const dx = e.clientX - sw.x;
		const dy = e.clientY - sw.y;
		sw = null;
		if ((window.visualViewport?.scale ?? 1) > 1.01) return;
		if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
	}

	/** A single image opens alone. @param {HTMLImageElement} img @param {HTMLElement} from */
	const single = (img, from) =>
		openViewer([{ src: img.currentSrc || img.src, alt: img.alt, cap: img.closest('figure')?.querySelector('figcaption')?.textContent?.trim() }], 0, from);

	/** @type {Map<HTMLImageElement, HTMLButtonElement>} */
	const buttons = new Map();

	/** Corner button in the image's parent, pinned to the image's top-right corner. @param {HTMLImageElement} img */
	function enhance(img) {
		if (img.dataset.zoom || img.closest(SKIP) || img.getAttribute('alt') === '' || img.getAttribute('draggable') === 'false') return;
		const host = img.parentElement;
		if (!host) return;
		img.dataset.zoom = 'on';
		if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
		const b = document.createElement('button');
		b.type = 'button';
		b.className = 'zoom-btn';
		b.innerHTML = ICON;
		b.setAttribute('aria-label', v.open);
		b.addEventListener('click', () => single(img, b));
		host.append(b);
		buttons.set(img, b);
		img.addEventListener('click', () => single(img, b));
	}
	/** Follow the image when it moves or resizes; hide the button on images too small to need it. */
	function place() {
		for (const [img, b] of buttons) {
			if (!img.isConnected) {
				b.remove();
				buttons.delete(img);
				continue;
			}
			b.hidden = img.offsetWidth < MIN_W;
			b.style.top = img.offsetTop + 10 + 'px';
			b.style.left = img.offsetLeft + img.offsetWidth - b.offsetWidth - 10 + 'px';
		}
	}

	// (re)attach per case study: the article is new on every navigation
	$effect(() => {
		page.url.pathname;
		const art = document.querySelector('article.case');
		if (!(art instanceof HTMLElement)) return;
		const ro = new ResizeObserver(place);
		const scan = () => {
			art.querySelectorAll('img').forEach((img) => {
				if (img.dataset.zoom) return;
				enhance(/** @type {HTMLImageElement} */ (img));
				if (img.dataset.zoom === 'on') ro.observe(img);
			});
			place();
		};
		scan();
		const mo = new MutationObserver(scan);
		mo.observe(art, { childList: true, subtree: true });
		return () => {
			mo.disconnect();
			ro.disconnect();
			buttons.forEach((b) => b.remove());
			buttons.clear();
			closeViewer();
		};
	});
	// the auto-added buttons are plain DOM: give them the label in the current language
	$effect(() => {
		const label = v.open;
		buttons.forEach((b) => b.setAttribute('aria-label', label));
	});
</script>

<dialog bind:this={dialog} class="lb" aria-label={v.dialog} onclose={closed} onkeydown={keys} onclick={(e) => e.target === e.currentTarget && closeViewer()}>
	<div class="bar mono">
		<span class="count" aria-live="polite">{#if many}{String(viewer.i + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}{/if}</span>
		<button type="button" class="btn" onclick={closeViewer}>{v.close}</button>
	</div>

	<!-- clicks on the empty stage around the picture close, like the backdrop -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="stage" class:one={!many} onclick={(e) => e.target === e.currentTarget && closeViewer()} onpointerdown={swStart} onpointerup={swEnd} onpointercancel={() => (sw = null)}>
		{#if many}
			<button data-sfx="off" type="button" class="nav prev" aria-label={v.prev} onclick={() => step(-1)}>←</button>
		{/if}
		{#if cur}
			<figure>
				{#key cur.src}<img src={cur.src} alt={cur.alt} draggable="false" />{/key}
				{#if cur.cap}<figcaption class="mono">{cur.cap}</figcaption>{/if}
			</figure>
		{/if}
		{#if many}
			<button data-sfx="off" type="button" class="nav next" aria-label={v.next} onclick={() => step(1)}>→</button>
		{/if}
	</div>
</dialog>

<style>
	/* always the dark overlay (like the ticket), in both themes; tokens so game themes follow */
	.lb {
		padding: 0;
		border: 0;
		width: 100%;
		max-width: none;
		height: 100%;
		max-height: none;
		background: transparent;
		color: var(--paper-c);
		overflow: hidden;
	}
	.lb[open] {
		display: flex;
		flex-direction: column;
	}
	.lb::backdrop {
		background: rgba(10, 10, 10, 0.92);
	}
	.lb[open] .stage {
		animation: lb-in 0.22s cubic-bezier(0.2, 0.9, 0.2, 1);
	}
	@keyframes lb-in {
		from {
			opacity: 0;
			transform: scale(0.97);
		}
	}

	.bar {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 14px var(--gutter);
		font-size: 13px;
	}
	.btn,
	.nav {
		min-height: 44px;
		border: 2px solid var(--paper-c);
		background: var(--black);
		color: var(--paper-c);
		cursor: var(--cur-pointer, pointer);
	}
	.btn {
		padding: 0 16px;
		font: inherit;
		letter-spacing: inherit;
	}
	.btn:hover,
	.btn:focus-visible,
	.nav:hover,
	.nav:focus-visible {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--black);
	}

	.stage {
		position: relative;
		flex: 1;
		min-height: 0;
		display: grid;
		grid-template-columns: 56px minmax(0, 1fr) 56px;
		align-items: center;
		gap: 16px;
		padding: 0 var(--gutter) clamp(16px, 3vh, 32px);
	}
	figure {
		grid-column: 2;
		margin: 0;
		height: 100%;
		min-height: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 12px;
		pointer-events: none;
	}
	figure img {
		display: block;
		min-height: 0;
		max-width: 100%;
		max-height: 100%;
		width: auto;
		height: auto;
		object-fit: contain;
		border: 3px solid var(--paper-c);
		box-shadow: 8px 8px 0.6px var(--accent);
		pointer-events: auto;
		animation: lb-img 0.2s ease-out;
	}
	@keyframes lb-img {
		from {
			opacity: 0;
		}
	}
	figcaption {
		flex: none;
		max-width: 70ch;
		font-size: 12px;
		line-height: 1.5;
		text-align: center;
		text-transform: none;
		color: #cfcec8;
	}
	.nav {
		width: 56px;
		height: 56px;
		font-size: 22px;
		font-weight: 700;
	}
	.prev {
		grid-column: 1;
	}
	.next {
		grid-column: 3;
	}
	/* single picture: no arrows, it gets the full width */
	.stage.one {
		grid-template-columns: minmax(0, 1fr);
	}
	.stage.one figure {
		grid-column: 1;
	}

	/* phone: picture gets the full width, arrows move under it */
	@media (max-width: 760px) {
		.stage {
			grid-template-columns: 1fr 1fr;
			grid-template-rows: minmax(0, 1fr) auto;
			gap: 14px;
		}
		figure {
			grid-column: 1 / -1;
			grid-row: 1;
		}
		.nav {
			grid-row: 2;
			width: 100%;
		}
		.prev {
			grid-column: 1;
		}
		.next {
			grid-column: 2;
		}
		figure img {
			box-shadow: 5px 5px 0.6px var(--accent);
		}
		.stage.one {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: minmax(0, 1fr);
		}
	}
</style>
