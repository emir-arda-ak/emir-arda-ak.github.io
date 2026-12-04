import { penStart, penMove, penStop } from './flipSound.js';

/**
 * Scribbling in the manual: the notes page and the signature line under the safety warnings.
 * Strokes live in memory for the visit (nothing is stored, as the page says) and survive page
 * turns and the phone/desktop layout switch, because every pad redraws from its sheet's list.
 * Points are normalised to the pad width, so a drawing scales with the zoom.
 */
/** @type {Record<'notes' | 'sign', number[][][]>} */
const strokes = { notes: [], sign: [] };
/** @type {Record<'notes' | 'sign', Set<() => void>>} */
const pads = { notes: new Set(), sign: new Set() };
const INK = '#1f3fbf';

/** Reactive bits for the buttons and the keyboard paths (typed notes, the acknowledgement box). */
export const notes = $state({ n: 0, text: '' });
export const sign = $state({ n: 0, ok: false });

/** @param {'notes' | 'sign'} key */
function changed(key) {
	(key === 'notes' ? notes : sign).n = strokes[key].length;
	pads[key].forEach((redraw) => redraw());
}
export function undo() {
	strokes.notes.pop();
	changed('notes');
}
export function clearNotes() {
	strokes.notes.length = 0;
	notes.text = '';
	changed('notes');
}
/**
 * Keyboard path for the signature: draws one generated loop-and-tail scribble on the line.
 * @param {number} aspect the pad's height / width (points are normalised to the width)
 */
export function autoSign(aspect) {
	const s = [];
	for (let i = 0; i <= 60; i++) {
		const t = i / 60;
		const x = 0.06 + 0.32 * t + 0.025 * Math.sin(t * Math.PI * 7);
		const y = aspect * (0.62 - 0.3 * Math.sin(t * Math.PI * 7) * (1 - 0.6 * t) - 0.12 * t);
		s.push([x, y]);
	}
	strokes.sign.push(s);
	changed('sign');
}
export function clearSign() {
	strokes.sign.length = 0;
	sign.ok = false;
	changed('sign');
}

/**
 * Svelte action for a <canvas> to draw on.
 * @param {HTMLCanvasElement} canvas
 * @param {'notes' | 'sign'} [key] which sheet it draws on
 */
export function pad(canvas, key = 'notes') {
	const list = strokes[key];
	const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
	/** @type {number[][] | null} */
	let cur = null;
	let lx = 0, ly = 0, lt = 0;

	const style = () => {
		ctx.strokeStyle = INK;
		ctx.fillStyle = INK;
		ctx.lineWidth = key === 'sign' ? 2.4 * (canvas.width / (canvas.offsetWidth || 1)) : Math.max(1.5, canvas.width * 0.0045);
		ctx.lineCap = 'round';
		ctx.lineJoin = 'round';
	};
	/** @param {number[][]} s */
	function drawStroke(s) {
		const W = canvas.width;
		if (s.length === 1) {
			ctx.beginPath();
			ctx.arc(s[0][0] * W, s[0][1] * W, ctx.lineWidth / 2, 0, Math.PI * 2);
			ctx.fill();
			return;
		}
		ctx.beginPath();
		ctx.moveTo(s[0][0] * W, s[0][1] * W);
		for (let i = 1; i < s.length - 1; i++) {
			const mx = (s[i][0] + s[i + 1][0]) / 2, my = (s[i][1] + s[i + 1][1]) / 2;
			ctx.quadraticCurveTo(s[i][0] * W, s[i][1] * W, mx * W, my * W);
		}
		const e = s[s.length - 1];
		ctx.lineTo(e[0] * W, e[1] * W);
		ctx.stroke();
	}
	function redraw() {
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		style();
		list.forEach(drawStroke);
	}
	function size() {
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		const w = Math.round(canvas.offsetWidth * dpr), h = Math.round(canvas.offsetHeight * dpr);
		if (!w || !h || (w === canvas.width && h === canvas.height)) return;
		canvas.width = w;
		canvas.height = h;
		redraw();
	}
	/** @param {PointerEvent} e */
	function point(e) {
		const r = canvas.getBoundingClientRect(); // visual box: right under CSS zoom too
		return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width];
	}

	/** @param {PointerEvent} e */
	function down(e) {
		if (e.button > 0) return;
		e.preventDefault();
		try {
			canvas.setPointerCapture(e.pointerId); // keep the stroke when the pen leaves the pad
		} catch {}
		cur = [point(e)];
		list.push(cur);
		(key === 'notes' ? notes : sign).n = list.length;
		lx = e.clientX;
		ly = e.clientY;
		lt = e.timeStamp;
		style();
		drawStroke(cur);
		penStart();
	}
	/** @param {PointerEvent} e */
	function move(e) {
		if (!cur) return;
		const evs = e.getCoalescedEvents?.() ?? [e];
		const W = canvas.width;
		style();
		ctx.beginPath();
		const prev = cur[cur.length - 1];
		ctx.moveTo(prev[0] * W, prev[1] * W);
		for (const ev of evs) {
			const p = point(ev);
			cur.push(p);
			ctx.lineTo(p[0] * W, p[1] * W);
		}
		ctx.stroke();
		const dt = Math.max(1, e.timeStamp - lt);
		penMove(Math.hypot(e.clientX - lx, e.clientY - ly) / dt);
		lx = e.clientX;
		ly = e.clientY;
		lt = e.timeStamp;
	}
	function up() {
		if (!cur) return;
		cur = null;
		penStop();
		redraw(); // swap the quick live line for the smoothed curve
	}

	canvas.addEventListener('pointerdown', down);
	canvas.addEventListener('pointermove', move);
	canvas.addEventListener('pointerup', up);
	canvas.addEventListener('pointercancel', up);
	const ro = new ResizeObserver(size);
	ro.observe(canvas);
	pads[key].add(redraw);
	size();

	return {
		destroy() {
			ro.disconnect();
			pads[key].delete(redraw);
			canvas.removeEventListener('pointerdown', down);
			canvas.removeEventListener('pointermove', move);
			canvas.removeEventListener('pointerup', up);
			canvas.removeEventListener('pointercancel', up);
			if (cur) penStop();
		}
	};
}
