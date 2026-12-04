/**
 * Pressed state for the custom cursors (lib/cursors.css): while the left mouse button is down,
 * <html> gets .cur-down and the arrow / target swap to their shadowless "pushed in" versions.
 * Two listeners, no per-frame work. Mouse only: touch has no cursor.
 * @returns {() => void} remove the listeners
 */
export function installCursorPress() {
	const root = document.documentElement;
	/** @param {PointerEvent} e */
	const down = (e) => {
		if (e.pointerType === 'mouse' && e.button === 0) root.classList.add('cur-down');
	};
	const up = () => root.classList.remove('cur-down');
	const opts = { passive: true };
	window.addEventListener('pointerdown', down, opts);
	window.addEventListener('pointerup', up, opts);
	window.addEventListener('pointercancel', up, opts);
	window.addEventListener('blur', up);
	window.addEventListener('dragend', up);
	return () => {
		up();
		window.removeEventListener('pointerdown', down);
		window.removeEventListener('pointerup', up);
		window.removeEventListener('pointercancel', up);
		window.removeEventListener('blur', up);
		window.removeEventListener('dragend', up);
	};
}
