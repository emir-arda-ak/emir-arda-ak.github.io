/**
 * The EmirPoints claw machine, for the visit only (gone on reload, like the mute and the game theme).
 * A jackpot puts the offer under the knob; the next spin withdraws it. Redeeming buys 3 tries.
 * The machine is rigged on purpose: the first two tries of every redeem slip just before the chute,
 * the third always wins (the perfectionist recalibrated). Won plush leave the machine and sit next to
 * the knob until reload.
 */
export const PRIZES = /** @type {const} */ (['emir', 'level', 'pawn', 'dumbbell', 'keycap', 'ak']);
/** @typedef {typeof PRIZES[number]} Prize */

export const claw = $state({
	offer: false,
	/** "Offer expired." shows briefly after a spin withdrew the offer */
	expired: false,
	open: false,
	tries: 0,
	/** tries used since the last redeem: 1 and 2 slip, 3 wins */
	attempt: 0,
	/** @type {Prize[]} won this visit (gone from the machine) */
	won: [],
	/** @type {Prize[]} still sitting next to the knob */
	shelf: []
});

/** @type {ReturnType<typeof setTimeout> | undefined} */
let expT;

export function jackpotHit() {
	clearTimeout(expT);
	claw.expired = false;
	claw.offer = true;
}

/** a new spin: an open offer runs out */
export function spinStarted() {
	if (!claw.offer) return;
	claw.offer = false;
	claw.expired = true;
	clearTimeout(expT);
	expT = setTimeout(() => (claw.expired = false), 2400);
}

/** 6 200 EP in, 3 tries out */
export function redeem() {
	claw.offer = false;
	claw.tries = 3;
	claw.attempt = 0;
	claw.open = true;
}

/** @param {Prize} p */
export function win(p) {
	if (!claw.won.includes(p)) claw.won.push(p);
	if (!claw.shelf.includes(p)) claw.shelf.push(p);
}
