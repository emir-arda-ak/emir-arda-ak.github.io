export const theme = $state({ mode: 'light' });

/** Browser chrome (mobile address bar) follows the page. @param {string} mode */
function paintChrome(mode) {
	document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'dark' ? '#0a0a0a' : '#f5f4ef');
}

export function initTheme() {
	if (typeof document === 'undefined') return;
	theme.mode = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
	paintChrome(theme.mode);
}

/** @param {'light'|'dark'} mode */
export function setTheme(mode) {
	theme.mode = mode;
	document.documentElement.dataset.theme = mode;
	paintChrome(mode);
	try {
		localStorage.setItem('ak-theme', mode);
	} catch {}
}

export function reducedMotion() {
	return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
