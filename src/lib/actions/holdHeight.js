/**
 * Svelte action: the element may grow, but never shrinks back while the visitor is on the page.
 * For boxes whose content changes on interaction (a game theme swaps fonts, a longer text comes in):
 * a box that shrinks pulls everything below it upwards, which feels like the page scrolling by itself.
 * When the window width changes (rotation, resize) it lets go and measures again. (Not the element's
 * own width: a theme may change the padding around it by a few pixels, that must not reset it.)
 *
 * Do not use it on an element with a Svelte-managed style attribute: an update rewrites the
 * attribute and drops the min-height.
 * `skip()`: while it returns true the box follows its content (e.g. on phones, where the page
 * compensates the scroll position instead).
 * @param {HTMLElement} node
 * @param {{ skip?: () => boolean }} [opts]
 */
export function holdHeight(node, opts = {}) {
	let max = 0;
	let w = innerWidth;
	const ro = new ResizeObserver(() => {
		if (opts.skip?.()) {
			max = 0;
			node.style.minHeight = '';
			return;
		}
		const cw = innerWidth;
		if (cw !== w) {
			w = cw;
			max = 0;
			node.style.minHeight = '';
		}
		const h = node.offsetHeight;
		if (h > max) {
			max = h;
			const cs = getComputedStyle(node);
			// min-height counts the content box unless box-sizing is border-box
			const edge = cs.boxSizing === 'border-box' ? 0 : ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce((a, k) => a + (parseFloat(/** @type {any} */ (cs)[k]) || 0), 0);
			node.style.minHeight = `${h - edge}px`;
		}
	});
	ro.observe(node);
	return { destroy: () => ro.disconnect() };
}
