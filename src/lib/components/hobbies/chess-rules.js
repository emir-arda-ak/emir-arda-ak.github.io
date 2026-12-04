/**
 * Just enough chess for a mate-in-2 puzzle: legal moves (no castling, no en passant),
 * check, checkmate, promotion to a queen, and a short move name.
 * Board = array of 64, index 0 = a8 … 63 = h1. White pieces upper case, black lower case, '' empty.
 */

/** @typedef {string[]} Board */
/** @typedef {{ from:number, to:number, promo?:string }} Move */

/** @param {string} fen @returns {Board} */
export function fromFen(fen) {
	/** @type {Board} */
	const b = [];
	for (const ch of fen.split(' ')[0].replaceAll('/', '')) {
		if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) b.push('');
		else b.push(ch);
	}
	return b;
}

export const fileOf = (/** @type {number} */ sq) => sq % 8;
export const rowOf = (/** @type {number} */ sq) => Math.floor(sq / 8);
/** 'a8' style name */
export const sqName = (/** @type {number} */ sq) => 'abcdefgh'[fileOf(sq)] + (8 - rowOf(sq));
export const isWhite = (/** @type {string} */ p) => p !== '' && p === p.toUpperCase();
const own = (/** @type {string} */ p, /** @type {boolean} */ white) => p !== '' && isWhite(p) === white;

const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];

/** squares a piece on `sq` moves to, ignoring checks */
function pseudo(/** @type {Board} */ b, /** @type {number} */ sq) {
	const p = b[sq];
	if (!p) return [];
	const white = isWhite(p);
	const t = p.toUpperCase();
	const r = rowOf(sq),
		f = fileOf(sq);
	/** @type {Move[]} */
	const out = [];
	const at = (/** @type {number} */ rr, /** @type {number} */ ff) => (rr < 0 || rr > 7 || ff < 0 || ff > 7 ? -1 : rr * 8 + ff);
	const add = (/** @type {number} */ to) => {
		const last = white ? 0 : 7;
		if (t === 'P' && rowOf(to) === last) out.push({ from: sq, to, promo: white ? 'Q' : 'q' });
		else out.push({ from: sq, to });
	};
	if (t === 'P') {
		const dir = white ? -1 : 1;
		const one = at(r + dir, f);
		if (one >= 0 && !b[one]) {
			add(one);
			const start = white ? 6 : 1;
			const two = at(r + 2 * dir, f);
			if (r === start && two >= 0 && !b[two]) add(two);
		}
		for (const df of [-1, 1]) {
			const c = at(r + dir, f + df);
			if (c >= 0 && b[c] && !own(b[c], white)) add(c);
		}
		return out;
	}
	const steps = t === 'N' ? KN : t === 'K' ? KG : null;
	if (steps) {
		for (const [dr, df] of steps) {
			const to = at(r + dr, f + df);
			if (to >= 0 && !own(b[to], white)) add(to);
		}
		return out;
	}
	const dirs = t === 'B' ? DIAG : t === 'R' ? ORTH : [...DIAG, ...ORTH];
	for (const [dr, df] of dirs) {
		let rr = r + dr,
			ff = f + df;
		while (at(rr, ff) >= 0) {
			const to = at(rr, ff);
			if (own(b[to], white)) break;
			add(to);
			if (b[to]) break;
			rr += dr;
			ff += df;
		}
	}
	return out;
}

/** @param {Board} b @param {Move} m @returns {Board} */
export function play(b, m) {
	const n = b.slice();
	n[m.to] = m.promo ?? n[m.from];
	n[m.from] = '';
	return n;
}

/** is square `sq` attacked by side `byWhite` */
function attacked(/** @type {Board} */ b, /** @type {number} */ sq, /** @type {boolean} */ byWhite) {
	for (let i = 0; i < 64; i++) {
		if (!own(b[i], byWhite)) continue;
		if (b[i].toUpperCase() === 'P') {
			const dir = byWhite ? -1 : 1;
			if (rowOf(i) + dir === rowOf(sq) && Math.abs(fileOf(i) - fileOf(sq)) === 1) return true;
			continue;
		}
		if (pseudo(b, i).some((m) => m.to === sq)) return true;
	}
	return false;
}

/** @param {Board} b @param {boolean} white */
export function inCheck(b, white) {
	const k = b.indexOf(white ? 'K' : 'k');
	return k >= 0 && attacked(b, k, !white);
}

/** legal moves for one side, or only from one square */
export function legal(/** @type {Board} */ b, /** @type {boolean} */ white, /** @type {number} */ from = -1) {
	/** @type {Move[]} */
	const out = [];
	for (let i = 0; i < 64; i++) {
		if (!own(b[i], white) || (from >= 0 && i !== from)) continue;
		for (const m of pseudo(b, i)) if (!inCheck(play(b, m), white)) out.push(m);
	}
	return out;
}

/** @param {Board} b @param {boolean} white side to move */
export const isMate = (b, white) => inCheck(b, white) && legal(b, white).length === 0;

/** Short algebraic name, e.g. Kc3, g1=Q, Qb3#. Disambiguation is not needed for this puzzle. */
export function moveName(/** @type {Board} */ b, /** @type {Move} */ m) {
	const p = b[m.from];
	const t = p.toUpperCase();
	const cap = b[m.to] !== '';
	let s = t === 'P' ? (cap ? 'abcdefgh'[fileOf(m.from)] + 'x' : '') : t + (cap ? 'x' : '');
	s += sqName(m.to);
	if (m.promo) s += '=' + m.promo.toUpperCase();
	const after = play(b, m);
	const white = isWhite(p);
	if (isMate(after, !white)) s += '#';
	else if (inCheck(after, !white)) s += '+';
	return s;
}
