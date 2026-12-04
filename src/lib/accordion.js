import { reducedMotion } from '$lib/theme.svelte.js';

/**
 * Accordions (<details>) open and close like shadcn's: the box animates its height from the summary
 * to the measured full height (and back), ease-out, the content is clipped while it moves. Works in
 * every browser (Web Animations), also mid-animation (a second click reverses from where it is).
 * Keyboard: Enter / Space on a summary fire the same click. Reduced motion: native instant toggle.
 * While closing, the box carries `data-closing`, so a +/× icon can turn back right away.
 * Opt out per element with `data-accordion="off"`.
 * @returns {() => void} uninstall
 */
export function installAccordions() {
	/** @type {WeakMap<HTMLDetailsElement, { anim: Animation, open: boolean }>} */
	const running = new WeakMap();

	/** @param {MouseEvent} e */
	function onClick(e) {
		const summary = /** @type {Element | null} */ (e.target)?.closest?.('summary');
		const d = summary?.parentElement;
		if (!summary || !(d instanceof HTMLDetailsElement) || d.dataset.accordion === 'off') return;
		if (summary !== d.querySelector(':scope > summary') || reducedMotion()) return;
		e.preventDefault();

		const prev = running.get(d);
		const open = prev ? !prev.open : !d.open; // where it is heading now
		const from = d.getBoundingClientRect().height;
		prev?.anim.cancel();

		const cs = getComputedStyle(d);
		const chrome = ['borderTopWidth', 'borderBottomWidth', 'paddingTop', 'paddingBottom'].reduce((s, k) => s + (parseFloat(cs[/** @type {any} */ (k)]) || 0), 0);
		const closed = summary.getBoundingClientRect().height + chrome;
		d.open = true;
		d.style.height = '';
		const full = d.getBoundingClientRect().height;
		const to = open ? full : closed;

		d.toggleAttribute('data-closing', !open);
		d.style.overflow = 'clip';
		// the same feel at any size: about 200 ms for a short panel, up to 360 ms for a long one
		const duration = Math.min(360, Math.max(200, Math.abs(to - from) * 0.6));
		const anim = d.animate({ height: [`${from}px`, `${to}px`] }, { duration, easing: 'cubic-bezier(0.25, 0.8, 0.25, 1)' });
		running.set(d, { anim, open });
		anim.onfinish = () => {
			running.delete(d);
			if (!open) d.open = false;
			d.removeAttribute('data-closing');
			d.style.overflow = '';
		};
	}

	document.addEventListener('click', onClick);
	return () => document.removeEventListener('click', onClick);
}
