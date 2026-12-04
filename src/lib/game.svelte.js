/**
 * The game theme from the hobbies page ("Favourite games"), carried across the site.
 * Picked there, kept for this browser tab (sessionStorage), cleared by ejecting the game.
 * The layout mirrors it to <html data-game="…">; the themed pages style themselves from that
 * (see game-themes.css). app.html sets the attribute before first paint, so there is no flash.
 */
export const game = $state({ key: '' });

const KEY = 'ak-game';

export function initGame() {
	try {
		game.key = sessionStorage.getItem(KEY) ?? '';
	} catch {}
}

/** @param {string} key theme key from hobbies/data.js `games`, '' = no theme */
export function setGame(key) {
	game.key = key;
	try {
		if (key) sessionStorage.setItem(KEY, key);
		else sessionStorage.removeItem(KEY);
	} catch {}
}
