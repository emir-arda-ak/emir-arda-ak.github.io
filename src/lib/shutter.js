/**
 * The page transition (PageShutter.svelte) skips a navigation that already has its own
 * animation, e.g. a poster that was just torn off. Call skipShutter() right before that goto().
 */
let skip = false;

export function skipShutter() {
	skip = true;
}

/** read once by the shutter: true if the coming navigation should go without it */
export function takeSkip() {
	const s = skip;
	skip = false;
	return s;
}

let mirror = false;

/** the coming navigation comes in from the right (TL;DR sits on the right of the mode menu) */
export function mirrorShutter() {
	mirror = true;
}

/** read once by the shutter */
export function takeMirror() {
	const m = mirror;
	mirror = false;
	return m;
}

/**
 * A change without a navigation, e.g. fun mode in the mode menu (it lies on top of /): the shutter
 * covers, `swap` runs underneath, the shutter leaves.
 * @type {((label: ShutterLabel, swap: () => void) => void) | null}
 */
let swapRunner = null;

/** @param {(label: ShutterLabel, swap: () => void) => void} fn */
export function setSwapShutter(fn) {
	swapRunner = fn;
	return () => {
		if (swapRunner === fn) swapRunner = null;
	};
}

/** swaps right away if no shutter is mounted @param {ShutterLabel} label @param {() => void} swap */
export function swapShutter(label, swap) {
	if (swapRunner) swapRunner(label, swap);
	else swap();
}

/**
 * Language switch: PageShutter registers itself here, pickLang() (i18n) runs it. The shutter
 * slams in with the new language on it, the copy swaps while it covers, then it leaves.
 * @typedef {{ n: string, kicker: string, name: string }} ShutterLabel
 * @type {((label: ShutterLabel, swap: () => void) => void) | null}
 */
let langRunner = null;

/** @param {(label: ShutterLabel, swap: () => void) => void} fn */
export function setLangShutter(fn) {
	langRunner = fn;
	return () => {
		if (langRunner === fn) langRunner = null;
	};
}

/** false if no shutter is mounted (then the caller swaps right away) @param {ShutterLabel} label @param {() => void} swap */
export function langShutter(label, swap) {
	if (!langRunner) return false;
	langRunner(label, swap);
	return true;
}
