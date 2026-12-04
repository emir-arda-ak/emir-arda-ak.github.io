import { reducedMotion } from '$lib/theme.svelte.js';

/** Plays an entrance once, when the element scrolls into view: adds .armed right away, then .in.
 *  The CSS styles .armed (start) and .armed.in (end). Without JS or with reduced motion neither class
 *  is added, so the element simply shows its final state. Used by the closing band (.cs-band) and the avatar stamps. */
export function inView(/** @type {HTMLElement} */ node) {
	if (reducedMotion() || !('IntersectionObserver' in window)) return;
	node.classList.add('armed');
	const io = new IntersectionObserver(
		([e]) => {
			if (!e.isIntersecting) return;
			node.classList.add('in');
			io.disconnect();
		},
		{ threshold: 0.5 }
	);
	io.observe(node);
	return { destroy: () => io.disconnect() };
}
