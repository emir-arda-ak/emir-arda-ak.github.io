const REFIT = 'ak:refit';

/** Ask every fitted element to measure again (call after a font swap). */
export const refit = () => requestAnimationFrame(() => window.dispatchEvent(new Event(REFIT)));

/**
 * Svelte action: shrink display type until its text fits its own box. Never grows past the CSS size.
 *
 * For headings in fixed boxes where a long word, a translation or a hobby theme font would spill
 * out (e.g. "SCHAFFST" on the chess sticky note). The CSS font-size stays the design size; this
 * only steps down when the text is wider than the element (scrollWidth > clientWidth).
 *
 * Re-fits when the element's size changes, when its text changes, after web fonts finish loading
 * and on a window `ak:refit` event (dispatch it after swapping fonts, e.g. a hobbies game theme).
 *
 * @param {HTMLElement} node
 * @param {{ min?: number }} [opts] smallest scale relative to the CSS size (default 0.55)
 */
export function fit(node, opts = {}) {
	let min = opts.min ?? 0.55;
	let raf = 0;

	function measure() {
		raf = 0;
		node.style.removeProperty('font-size');
		// Measure whole words: the global overflow-wrap safety net would otherwise split "SCHAFF-ST".
		node.style.overflowWrap = 'normal';
		const base = parseFloat(getComputedStyle(node).fontSize);
		if (!base || !node.clientWidth) return;
		let size = base;
		for (let i = 0; i < 8 && node.scrollWidth > node.clientWidth; i++) {
			// 2 px slack for glyph overhang (serif and pixel theme fonts paint past their advance)
			const next = Math.max(base * min, (size * (node.clientWidth - 2)) / node.scrollWidth);
			if (next >= size) break;
			size = next;
			// important: beats theme rules that pin headline sizes with !important
			node.style.setProperty('font-size', `${size.toFixed(2)}px`, 'important');
		}
		// Still too wide at the smallest size: let the word break rather than spill.
		if (node.scrollWidth > node.clientWidth) node.style.removeProperty('overflow-wrap');
	}
	const schedule = () => {
		if (!raf) raf = requestAnimationFrame(measure);
	};

	// The re-fit itself settles in one pass, so the size observer does not loop.
	const ro = new ResizeObserver(schedule);
	ro.observe(node);
	const mo = new MutationObserver(schedule);
	mo.observe(node, { childList: true, characterData: true, subtree: true });
	document.fonts?.ready.then(schedule);
	document.fonts?.addEventListener('loadingdone', schedule);
	window.addEventListener(REFIT, schedule);
	// An intrinsic-width heading can keep its fitted width even as its container grows.
	window.addEventListener('resize', schedule);

	return {
		/** @param {{ min?: number }} [o] */
		update(o = {}) {
			min = o.min ?? 0.55;
			schedule();
		},
		destroy() {
			ro.disconnect();
			mo.disconnect();
			cancelAnimationFrame(raf);
			document.fonts?.removeEventListener('loadingdone', schedule);
			window.removeEventListener(REFIT, schedule);
			window.removeEventListener('resize', schedule);
		}
	};
}
