/**
 * Every link that leaves this site opens in a new tab: http(s) links to another origin get
 * target="_blank" and rel="noopener noreferrer". One place for the whole site, so links inside
 * {@html} copy, case studies and anything added later are covered without touching each <a>.
 * mailto:, tel: and in-page/same-site links are left alone.
 * @returns {() => void} stop watching
 */
export function installExternalLinks() {
	const here = location.origin;

	/** @param {Element} a */
	const mark = (a) => {
		const href = a.getAttribute('href');
		if (!href || !/^https?:\/\//i.test(href)) return;
		let url;
		try {
			url = new URL(href, here);
		} catch {
			return;
		}
		if (url.origin === here) return;
		if (a.getAttribute('target') !== '_blank') a.setAttribute('target', '_blank');
		const rel = new Set((a.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
		rel.add('noopener');
		rel.add('noreferrer');
		a.setAttribute('rel', [...rel].join(' '));
	};
	/** @param {ParentNode} root */
	const scan = (root) => root.querySelectorAll('a[href]').forEach(mark);

	scan(document);
	const mo = new MutationObserver((records) => {
		for (const r of records) {
			if (r.type === 'attributes') mark(/** @type {Element} */ (r.target));
			else
				r.addedNodes.forEach((n) => {
					if (n.nodeType !== 1) return;
					const el = /** @type {Element} */ (n);
					if (el.matches('a[href]')) mark(el);
					scan(el);
				});
		}
	});
	mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
	return () => mo.disconnect();
}
