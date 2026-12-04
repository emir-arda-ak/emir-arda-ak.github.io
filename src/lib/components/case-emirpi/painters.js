/**
 * Canvas ports of the Flutter app's CustomPainters (pipboy_pi/lib/screens), drawn on the same
 * logical sizes, so the web device shows the same pixel art as the real one.
 * Each function takes a 2D context already scaled to logical pixels, the logical size and animT (0–1, looping).
 */

export const C = {
	bg: '#0a1a0a',
	primary: '#39ff14',
	dim: '#1a5c1a',
	orange: '#ff8c00',
	red: '#ff4444',
	blue: '#4fc3f7'
};

/** '#rrggbb' + alpha 0–255 → rgba() */
const a = (hex, al) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${al / 255})`;

/* ───────────── weather (weather_screen.dart · _WeatherPainter) ───────────── */

const SNOW_P = Array.from({ length: 10 }, (_, i) => (i * 0.37 + 0.05) % 1);
const SNOW_X = Array.from({ length: 10 }, (_, i) => (i * 0.618) % 1);

/** @param {CanvasRenderingContext2D} g */
export function drawWeather(g, w, h, code, isDay, t) {
	const u = Math.max(4, Math.min(14, w / 20));
	g.fillStyle = C.bg;
	g.fillRect(0, 0, w, h);
	const rect = (x, y, rw, rh, col) => ((g.fillStyle = col), g.fillRect(x, y, rw, rh));

	const sun = (col) => {
		const cx = w / 2, cy = h / 2, p = Math.sin(t * 2 * Math.PI) * 0.3, s = u + p;
		const body = [[0, -2], [1, -2], [-1, -2], [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [-1, 2]];
		for (const [x, y] of body) rect(cx + x * s - s / 2, cy + y * s - s / 2, s - 1, s - 1, col);
		for (let i = 0; i < 8; i++) {
			const ang = (i * Math.PI) / 4 + (t * Math.PI) / 4;
			const dist = (4.5 + Math.sin(t * 2 * Math.PI + i) * 0.4) * u;
			rect(cx + Math.cos(ang) * dist - u / 2, cy + Math.sin(ang) * dist - u / 2, u - 1, u - 1, col);
			if (!(i === 0 || i === 4)) rect(cx + Math.cos(ang) * (dist + u * 0.9) - u / 2, cy + Math.sin(ang) * (dist + u * 0.9) - u / 2, u - 1, u - 1, col);
		}
	};
	const night = () => {
		const cx = w * 0.45, cy = h * 0.42, r = 3.5 * u;
		const moon = [[0, -3], [1, -3], [-1, -3], [-2, -2], [-1, -2], [0, -2], [1, -2], [2, -2], [-3, -1], [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1], [3, -1], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [-3, 1], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 1], [-2, 2], [-1, 2], [0, 2], [1, 2], [2, 2], [0, 3], [1, 3], [-1, 3]];
		for (const [x, y] of moon) rect(cx + x * u - u / 2, cy + y * u - u / 2, u - 1, u - 1, C.primary);
		for (const [x, y] of moon) {
			const ox = x - 1.8, oy = y - 1.8;
			if (ox * ox + oy * oy <= (r * r) / (u * u)) rect(cx + x * u - u / 2, cy + y * u - u / 2, u - 1, u - 1, C.bg);
		}
		[[0.75, 0.2], [0.85, 0.5], [0.6, 0.15], [0.2, 0.25], [0.15, 0.6]].forEach(([sx, sy], i) => {
			const al = Math.round(((Math.sin(t * 2 * Math.PI + i * 1.3) + 1) / 2) * 180 + 75);
			rect(w * sx, h * sy, u * 0.8, u * 0.8, a(C.primary, al));
		});
	};
	const cloud = (cx, cy, fill, accent) => {
		for (let col = -5; col <= 5; col++) for (let row = -1; row <= 1; row++) rect(cx + col * u - u / 2, cy + row * u - u / 2, u - 1, u - 1, fill);
		for (const bc of [-3, 0, 3]) for (let row = -3; row <= -1; row++) rect(cx + (bc - 1) * u - u / 2, cy + row * u - u / 2, 3 * u - 1, u - 1, row === -3 ? accent : fill);
	};
	const rain = (col) => {
		const dropH = u * 1.8, startY = h * 0.45, total = h - startY;
		for (let i = 0; i < 2; i++) rect(w * (i === 0 ? 0.33 : 0.67), startY + ((t * 2 + i * 0.5) % 1) * total, u * 0.5, dropH, col);
	};
	const snow = (col) => {
		const startY = h * 0.42, total = h - startY;
		for (let i = 0; i < SNOW_P.length; i++) {
			const x = SNOW_X[i] * w + Math.sin(t * 2 * Math.PI + i * 0.8) * u * 1.5;
			const y = startY + ((t * 0.5 + SNOW_P[i]) % 1) * total;
			[[0, -u / 2], [0, 0], [0, u / 2], [-u / 2, 0], [u / 2, 0]].forEach(([dx, dy]) => rect(x + dx, y + dy, u - 1, u - 1, col));
		}
	};
	const fog = () => {
		for (let row = 0; row < 5; row++) {
			const y = h * (0.25 + row * 0.12);
			const al = Math.round(((Math.sin(t * 2 * Math.PI + row * 0.7) + 1) / 2) * 120 + 60);
			const drift = Math.sin(t * 2 * Math.PI + row) * u * 2;
			for (let col = 0; col < 18; col++) if (col % 3) rect(col * u + drift, y, u * 1.8, u * 0.6, a(C.dim, al));
		}
		g.fillStyle = a(C.dim, 180);
		g.font = `${u * 2.5}px monospace`;
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.fillText('F O G', w / 2, h / 2);
	};
	const bolt = () => {
		const fl = Math.pow(Math.max(0, Math.sin(t * 4 * Math.PI)), 8);
		const col = a(C.primary, Math.round(30 + fl * 225));
		const cx = w * 0.52, top = h * 0.48;
		for (const [x, y] of [[0, 0], [1, 0], [2, 0], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2], [-1, 3], [-1, 4], [0, 4]]) rect(cx + x * u, top + y * u * 1.2, u - 1, u - 1, col);
	};

	if (code === 0) isDay ? sun(C.primary) : night();
	else if (code <= 3) {
		isDay ? sun(C.dim) : night();
		const col = code >= 3 ? C.dim : C.primary;
		cloud(w / 2 + Math.sin(t * 2 * Math.PI) * u * 0.5, h * 0.35, col, col);
	} else if (code <= 48) fog();
	else if (code <= 57) (cloud(w / 2, h * 0.28, C.primary, C.primary), rain(C.dim));
	else if (code <= 67) (cloud(w / 2, h * 0.25, C.primary, C.primary), rain(C.primary));
	else if (code <= 77) (cloud(w / 2, h * 0.28, C.primary, C.primary), snow(C.primary));
	else if (code <= 82) (cloud(w / 2, h * 0.22, C.primary, C.primary), rain(C.primary));
	else if (code <= 86) (cloud(w / 2, h * 0.25, C.primary, C.primary), snow(C.primary));
	else (cloud(w / 2, h * 0.22, C.primary, C.primary), rain(C.dim), bolt());
}

/* ───────────── pet (pet_screen.dart · _CreaturePainter, 12 × 16 grid) ───────────── */

/** @param {CanvasRenderingContext2D} g @param {'happy'|'neutral'|'hungry'|'sad'|'tired'|'dead'|'sleeping'} mood */
export function drawCreature(g, w, h, mood, t, blinking) {
	g.fillStyle = C.bg;
	g.fillRect(0, 0, w, h);
	const dead = mood === 'dead', sleeping = mood === 'sleeping';
	const u = Math.max(3, Math.min(10, w / 14));
	const offX = (w - 12 * u) / 2, offY = (h - 16 * u) / 2;
	const bob = dead || sleeping ? 0 : Math.sin(t * 2 * Math.PI) * u * 0.4;
	const body = dead ? C.dim : C.primary;
	const px = (c, r, col = body) => ((g.fillStyle = col), g.fillRect(offX + c * u, offY + r * u + bob, u - 1, u - 1));

	for (let c = 3; c <= 8; c++) px(c, 0);
	for (let c = 2; c <= 9; c++) px(c, 1);
	for (let c = 1; c <= 10; c++) px(c, 2);
	for (let r = 3; r <= 10; r++) for (let c = 0; c <= 11; c++) px(c, r);
	for (let c = 1; c <= 10; c++) px(c, 11);
	for (let c = 2; c <= 9; c++) px(c, 12);
	[3, 4, 7, 8].forEach((c) => px(c, 13));
	for (let c = 2; c <= 9; c++) px(c, 14);

	if (dead) {
		for (const x0 of [1, 8]) {
			for (let r = 4; r <= 6; r++) for (let c = x0; c <= x0 + 2; c++) px(c, r, C.bg);
			px(x0, 4), px(x0 + 2, 4), px(x0 + 1, 5), px(x0, 6), px(x0 + 2, 6);
		}
	} else if (sleeping || blinking) {
		[2, 3, 8, 9].forEach((c) => px(c, 6, C.bg));
	} else {
		[2, 3, 8, 9].forEach((c) => (px(c, 5, C.bg), px(c, 6, C.bg)));
	}

	if (mood === 'happy') {
		for (let c = 4; c <= 7; c++) px(c, 9, C.bg);
		px(3, 8, C.bg), px(8, 8, C.bg);
	} else if (mood === 'hungry' || mood === 'sad') {
		for (let c = 4; c <= 7; c++) px(c, 8, C.bg);
		px(3, 9, C.bg), px(8, 9, C.bg);
	} else {
		for (let c = 4; c <= 7; c++) px(c, 9, C.bg);
	}

	if (sleeping) {
		const zY = offY + (5.5 - t * 3.5) * u + bob;
		const fr = t < 0.25 ? t / 0.25 : (1 - t) / 0.75;
		const al = Math.max(0, Math.min(220, Math.round(fr * 220)));
		if (al > 0) {
			const zu = u * 0.85, x = offX + 10 * u;
			g.fillStyle = a(body, al);
			g.fillRect(x, zY, zu * 3, zu * 0.7);
			g.fillRect(x + zu, zY + zu, zu, zu * 0.7);
			g.fillRect(x, zY + 2 * zu, zu * 3, zu * 0.7);
		}
	}
	if (mood === 'hungry') {
		g.fillStyle = C.blue;
		g.fillRect(offX + 10 * u, offY + 4 * u + bob, u * 0.6, u);
		g.fillRect(offX + 10.1 * u, offY + 5 * u + bob, u * 0.4, u * 0.5);
	}
	if (mood === 'sad') {
		g.fillStyle = C.blue;
		g.fillRect(offX + 2.3 * u, offY + 7 * u + bob, u * 0.4, u * 0.9);
		g.fillRect(offX + 8.9 * u, offY + 7 * u + bob, u * 0.4, u * 0.9);
	}
	if (mood === 'tired' && !blinking) {
		[2, 3, 8, 9].forEach((c) => (px(c, 5), px(c, 6, C.bg)));
	}
}

/* ───────────── radio (radio_screen.dart · _WavePainter, 18 bars) ───────────── */

export const WAVE_PHASES = Array.from({ length: 18 }, () => Math.random() * 2 * Math.PI);

/** @param {CanvasRenderingContext2D} g */
export function drawWave(g, w, h, t, playing) {
	g.fillStyle = C.bg;
	g.fillRect(0, 0, w, h);
	const n = WAVE_PHASES.length, gap = w / n, bw = gap * 0.65;
	for (let i = 0; i < n; i++) {
		const p = WAVE_PHASES[i];
		const bh = playing ? (((Math.sin(t * 2 * Math.PI + p) + Math.sin(t * 3.7 * Math.PI + p * 1.3) * 0.4 + 1.6) / 3.2) * 0.85 + 0.06) * h : 2;
		g.fillStyle = i % 5 === 0 ? C.dim : C.primary;
		g.fillRect(i * gap + (gap - bw) / 2, h - bh, bw, bh);
	}
}
