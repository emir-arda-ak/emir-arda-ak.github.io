/**
 * Skeleton for images that are still loading: every <img> that is not complete yet gets
 * `data-loading` (styled in app.css: a flat tinted block that pulses) until it loads or fails.
 * One place for the whole site, so images in case studies, hobby modules and anything added later
 * are covered without touching each <img>. A new src on an existing image counts as loading again.
 * Only images with a reserved size show the block (width/height attributes or CSS), the rest just
 * stay empty until they arrive, as before.
 * @returns {() => void} stop watching
 */
export function installImageSkeletons() {
	/** @param {Event} e */
	const done = (e) => /** @type {HTMLImageElement} */ (e.target).removeAttribute('data-loading');

	/** @param {HTMLImageElement} img */
	const mark = (img) => {
		if (img.complete && img.naturalWidth > 0) {
			img.removeAttribute('data-loading');
			return;
		}
		if (img.complete) return; // failed already: no endless skeleton
		img.setAttribute('data-loading', '');
		img.addEventListener('load', done, { once: true });
		img.addEventListener('error', done, { once: true });
	};
	/** @param {ParentNode} root */
	const scan = (root) => root.querySelectorAll('img').forEach((i) => mark(/** @type {HTMLImageElement} */ (i)));

	scan(document);
	const mo = new MutationObserver((records) => {
		for (const r of records) {
			if (r.type === 'attributes') mark(/** @type {HTMLImageElement} */ (r.target));
			else
				r.addedNodes.forEach((n) => {
					if (n.nodeType !== 1) return;
					const el = /** @type {Element} */ (n);
					if (el instanceof HTMLImageElement) mark(el);
					else scan(el);
				});
		}
	});
	mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset'] });
	return () => mo.disconnect();
}
