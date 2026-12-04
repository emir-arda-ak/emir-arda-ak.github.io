/**
 * Shared state of the full-screen image viewer (Lightbox.svelte, mounted once in work/+layout).
 * Carousels open it with all their slides (paging on), single images with a list of one (no paging).
 * @typedef {{ src: string, alt: string, cap?: string }} ViewerItem
 */
export const viewer = $state({ /** @type {ViewerItem[]} */ items: [], i: 0, open: false });

/** @type {HTMLElement | null} */
let opener = null;

/**
 * @param {ViewerItem[]} items
 * @param {number} [i] slide to start on
 * @param {HTMLElement | null} [from] gets focus back on close (default: the focused element)
 */
export function openViewer(items, i = 0, from = null) {
	if (!items.length) return;
	opener = from ?? /** @type {HTMLElement | null} */ (document.activeElement);
	viewer.items = items;
	viewer.i = Math.max(0, Math.min(items.length - 1, i));
	viewer.open = true;
}

export function closeViewer() {
	viewer.open = false;
}

/** The element that opened the viewer, once (for returning focus). */
export function takeOpener() {
	const o = opener;
	opener = null;
	return o;
}
