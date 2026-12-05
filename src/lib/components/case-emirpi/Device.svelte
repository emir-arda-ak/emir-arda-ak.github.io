<script>
	import { onMount } from 'svelte';
	import { knobClick } from '$lib/sfx.js';
	import { C, drawWeather, drawCreature, drawWave } from './painters.js';
	import { chirp, createPlayer, STATIONS } from './audio.js';
	import '@fontsource/share-tech-mono/latin-400.css';

	/**
	 * The EmirPi-Boy, playable: a port of the Flutter app (pipboy_pi) with both rotary encoders and
	 * the UPS power switch. The screen is the app's own 480 × 320 layout in its own colours and font
	 * (Share Tech Mono, phosphor green with glow and scanlines), scaled to fit; the boot log types itself,
	 * tabs collapse like a CRT, the pixel art (weather, pet, radio bars) is drawn by ports of the app's painters.
	 * Input like the app: top knob = left/right (tabs), side knob = up/down, pressing it = X.
	 * Data is the app's dummy mode (as on macOS), weather is fixed sample data.
	 * Desktop (≥ 1000px): the full hardware scene, scaled to fit.
	 * Smaller: the stacked mobile layout with tap buttons only (no knobs: they were fiddly on a phone).
	 * Keyboard: focus a knob, arrows turn it, Enter presses the side knob.
	 * Reduced motion: no CRT collapse, no typing, no idle animation; the content just swaps.
	 * @type {{ t: Record<string, any> }}
	 */
	let { t } = $props();

	const TABS = ['SYS', 'WX', 'DATA', 'RADIO', 'PET'];

	/* boot_screen.dart */
	const BOOT_ART = [' _____  __  __ ___ ____', '| ____|  \\/  |_ _|  _ \\', '|  _| | |\\/| || || |_) |', '| |___| |  | || ||  _ <', '|_____|_|  |_|___|_| \\_\\', '        -B0Y', '', '4K INDUSTRIES (TM)', '3M1R-B0Y PERSONAL INTERFACE v2.0.77'].join('\n');
	const BOOT_LOG = ['POST CHECK ..................... OK', 'MAIN MEMORY .................... 64K', 'I/O BUS ........................ ACTIVE', 'PIP-BOY LINK ................... DETECTED', 'GEIGER SENSOR .................. ONLINE', 'MAP MODULE ..................... READY', 'LOADING USER PROFILE ........... SOLE SURVIVOR', 'SYNCING INVENTORY .............. DONE', '*** SYSTEM READY ***'];

	/* data_screen.dart: the MA Digital Ideation modules */
	const ENTRIES = [
		['6 ECTS', 'CORE', 'CORE MODULE', 'MA-specific subject matter, methods, and collaboration competencies. Delivered in two sequential modules across semesters 1–2, with a third research-oriented phase in semesters 3–4.'],
		['4 / 3 ECTS', 'PROJECT', 'PROJECT MODULE', 'Supports development of individual or collaborative thesis projects. Includes the introductory project week and weekly coaching sessions. Individual mentoring is central. Wednesday is the coaching day.'],
		['9 / 3 ECTS', 'THEME', 'FOCUS MODULE', 'Short 2-day classes and workshops from a pool of 20 offerings per semester. Covers research, design, futures, services, interactions, and sustainability. Full-time: 6 modules/semester; part-time: 3.'],
		['3 ECTS', 'WORKSHOP', 'PROTOTYPING MODULE', 'Hands-on workshop practice: material sampling, solution-oriented prototyping, 3D mock-ups, digital experimentation, physical computing, and visual narratives. Fridays, twice per month.'],
		['3 ECTS', 'DISCUSS', 'DESIGN PERSPECTIVES', 'Examines the scope of what is considered designable today. Covers frameworks, methodologies, and case studies, drawing on insights from design professionals and educators. Wednesdays, year 1.'],
		['3 ECTS', 'DISCUSS', 'RESEARCH PERSPECTIVES', 'Explores advanced research methodologies and develops academic writing skills. Led by faculty and external experts through lectures, workshops, peer feedback, and writing clinics.'],
		['3 ECTS', 'PROJECT', 'CONNECT PROJECTS', 'Two-week agile design sprints mid-semester. Groups respond to a brief from external partners in business, research, society, or politics. Week 1: ideation. Week 2: prototyping.'],
		['3 ECTS', 'PROJECT', 'INNOVATORS MODULE', 'Connects students with local industry partners, start-ups, and researchers via guest lectures, work observations, and site visits. Thesis hypothesis evaluation. Bi-weekly Wednesdays, year 2.'],
		['2 ECTS', 'NETWORK', '+NETWORK DESIGN', 'Interdisciplinary networking combining art, film, and design with connections to practice partners. Study trips, lectures, workshops, and excursions to exhibitions deepen theory and practice.'],
		['2 ECTS', 'NETWORK', '+RESEARCH DESIGN', 'Interdisciplinary networking module connecting students across art, film, and design disciplines. Projects, discussions, and guest lectures foster exchange of ideas and experiences.'],
		['3 ECTS', 'THEME', 'INDEPENDENT STUDY', 'Deep dive into a specific thesis aspect with a faculty member. Students propose a research focus, identify a mentor, and develop targeted design research insights across HSLU research partners.'],
		['3 ECTS', 'INTERDIS', 'ISA MODULE', 'Inter- and transdisciplinary courses offered jointly by HSLU, University of Lucerne, and PH Luzern. Open to all study areas; builds skills for cross-disciplinary professional practice.'],
		['3 ECTS', 'ELECTIVE', 'OPEN MODULE', 'Students choose one from: Connect Projects 3, Focus Module 3, Independent Study, or ISA Module. Completes the curriculum in semester 3 (full-time) or semester 3/6 (part-time).'],
		['6 + 3 ECTS', 'THESIS', 'RESEARCH THESIS', 'Self-selected research topic within contemporary issues context. Includes comprehensive examination of the thesis, detailed project overview, and reflections on process and impact. EN or DE.'],
		['3 ECTS', 'REFLECT', 'THESIS COLLOQUIUM', 'Seminars fostering reflection and discussion within the cohort. Work methodologies and thesis topics refined through peer feedback, readings, and exercises. Bi-weekly Wednesdays, year 2/3.'],
		['21 ECTS', 'THESIS', 'DESIGN THESIS', 'Culminating project building on Research Thesis findings to address contemporary issues through design. Solo or collaborative. Concludes with presentation and exhibition at Werkschau.']
	];

	/* weather_screen.dart, with fixed sample data instead of the live IP lookup + open-meteo call */
	const WX = { tempC: 14.2, feelsC: 12, code: 3, windKph: 9, humidity: 71, uv: 2.1, location: 'LUZERN, SWITZERLAND' };
	const HOUR_T = [14.2, 14.8, 15.1, 14.6, 13.9, 13.1, 12.4, 11.8, 11.2, 10.7, 10.3, 9.9];
	const HOUR_C = [3, 3, 2, 2, 61, 61, 3, 2, 0, 0, 0, 3];
	const DAY = [[9, 15, 3], [8, 13, 61], [6, 11, 63], [5, 12, 2], [7, 14, 0], [4, 9, 71], [6, 12, 3]];
	const WEEK = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
	const condLabel = (/** @type {number} */ c) => (c === 0 ? 'CLEAR' : c <= 3 ? 'CLOUDY' : c <= 48 ? 'FOG' : c <= 57 ? 'DRIZZLE' : c <= 67 ? 'RAIN' : c <= 77 ? 'SNOW' : c <= 82 ? 'SHOWERS' : c <= 86 ? 'SNOW SHW' : 'STORM');
	const condIcon = (/** @type {number} */ c) => (c === 0 ? 'SUN' : c <= 3 ? 'CLD' : c <= 48 ? 'FOG' : c <= 57 ? 'DRZ' : c <= 67 ? 'RAN' : c <= 77 ? 'SNW' : c <= 82 ? 'SHW' : c <= 86 ? 'SNW' : 'STM');
	const tempColor = (/** @type {number} */ c) => (c < 0 ? '#4fc3f7' : c < 10 ? '#81d4fa' : c > 35 ? C.red : c > 25 ? C.orange : C.primary);

	/* ── device state ── */
	/* The device starts off: pressing PWR is the first step of the guided sequence. */
	let on = $state(false);
	/** -1 = boot log, 0–4 = tabs */
	let tab = $state(-1);
	let bootLines = $state(0);
	let bootChars = $state(0);
	let bootFade = $state(false);
	/* which knob the visitor has already used — drives the step strip and the cue rings */
	let usedK1 = $state(false);
	let usedK2 = $state(false);
	let k1 = $state(0);
	let k2 = $state(0);
	let crt = $state(false);
	let clock = $state('--:--:--');
	let now = $state(Date.now());

	/** The one thing to do next: 1 PWR · 2 top knob · 3 side knob · 0 nothing left. */
	const step = $derived(!on ? 1 : !usedK1 ? 2 : !usedK2 ? 3 : 0);

	/* what the knobs can do right now: nothing while off or booting; the side knob also has
	   nothing to move on SYS, and pressing it does nothing on SYS and DATA (disabled state) */
	const live = $derived(on && tab >= 0);
	const sideTurns = $derived(live && tab !== 0);
	const sidePress = $derived(live && (tab === 1 || tab === 3 || tab === 4));
	/** tooltip for a knob that can't do anything right now @param {string} tip @param {boolean} ok */
	const tipFor = (tip, ok) => (ok ? tip : !on ? t.tipNoPower : t.tipIdle);

	/* per-screen state: like the app's widgets, it starts fresh every time a tab is opened */
	let sys = $state({ cpu: 0.24, ram: 0.41, temp: 47.5, bat: 0.82, start: Date.now() });
	let wxIdx = $state(0);
	let wxDaily = $state(false);
	let dataIdx = $state(0);
	let radioIdx = $state(0);
	/** @type {'stopped' | 'playing' | 'paused'} */
	let radioState = $state('stopped');
	let radioSecs = $state(0);
	let petIdx = $state(0);
	/* the pet itself lives on (the app saves it to ~/.pipboy_pet.json) */
	let pet = $state({ hunger: 0.85, happiness: 0.85, energy: 0.9, sleeping: false, alive: true, age: 0 });
	let blinking = $state(false);
	/** @type {string | null} */
	let flash = $state(null);
	/* the side knob and the X buttons press in together, whichever was used (teaches that they're one input) */
	let pushed = $state(false);
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let pushT;

	const hourly = $derived.by(() => {
		const h0 = new Date(now).getHours();
		return HOUR_T.map((v, i) => [String((h0 + i) % 24).padStart(2, '0') + ':00', v, HOUR_C[i]]);
	});
	const daily = $derived.by(() => {
		const d0 = (new Date(now).getDay() + 6) % 7;
		return DAY.map(([lo, hi, c], i) => [WEEK[(d0 + i) % 7], lo, hi, c]);
	});
	const wxList = $derived(wxDaily ? daily : hourly);
	const wxStart = $derived(Math.max(0, Math.min(wxList.length - 5, wxIdx - 2)));
	const wxCode = $derived(/** @type {number} */ (wxDaily ? daily[wxIdx][3] : hourly[wxIdx][2]));
	const wxDay = $derived.by(() => {
		if (wxDaily) return true;
		const h = parseInt(String(hourly[wxIdx][0]), 10);
		return h >= 6 && h < 21;
	});

	const uptime = $derived.by(() => {
		const s = Math.floor((now - sys.start) / 1000) + 3 * 3600 + 1420;
		return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':');
	});
	const gauge = (/** @type {number} */ v) => (v > 0.85 ? C.red : v > 0.65 ? '#ffcc00' : C.primary);
	const batColor = (/** @type {number} */ v) => (v < 0.2 ? C.red : v < 0.5 ? '#ffcc00' : C.primary);
	const tempCol = $derived(sys.temp > 70 ? C.red : sys.temp > 55 ? '#ffcc00' : C.primary);

	const mood = $derived(!pet.alive ? 'dead' : pet.sleeping ? 'sleeping' : pet.hunger < 0.25 ? 'hungry' : pet.happiness < 0.25 ? 'sad' : pet.energy < 0.2 ? 'tired' : pet.hunger > 0.6 && pet.happiness > 0.6 && pet.energy > 0.5 ? 'happy' : 'neutral');
	const MOOD_LABEL = { happy: 'HAPPY :)', neutral: 'OKAY', hungry: 'HUNGRY...', sad: 'SAD :(', tired: 'TIRED...', dead: '*** DEAD ***', sleeping: 'SLEEPING ZZZ' };
	const MOOD_COLOR = { happy: C.primary, neutral: C.primary, hungry: C.orange, sad: C.orange, tired: C.dim, dead: C.red, sleeping: C.dim };
	const acts = $derived(!pet.alive ? ['NEW PET'] : pet.sleeping ? ['WAKE UP'] : ['FEED', 'PLAY', 'SLEEP']);
	const petSel = $derived(Math.min(petIdx, acts.length - 1));
	const statColor = (/** @type {number} */ v) => (v < 0.2 ? C.red : v < 0.4 ? C.orange : C.primary);

	let reduced = false;
	/** @type {ReturnType<typeof setTimeout>[]} */
	let timers = [];
	const later = (/** @type {() => void} */ fn, /** @type {number} */ ms) => timers.push(setTimeout(fn, ms));
	function clearTimers() {
		timers.forEach(clearTimeout);
		timers = [];
	}

	const player = createPlayer(() => {
		radioState = 'stopped';
	});

	/** a screen opens fresh, like a new Flutter widget */
	function openTab(/** @type {number} */ i) {
		if (tab === 3 && i !== 3) player.stop();
		tab = i;
		wxIdx = 0;
		wxDaily = false;
		dataIdx = 0;
		radioIdx = 0;
		radioState = 'stopped';
		radioSecs = 0;
		petIdx = 0;
		if (i === 0) sys = { cpu: 0.24, ram: 0.41, temp: 47.5, bat: 0.82, start: Date.now() };
	}

	/* shell.dart: collapse 1 → 0.02 (40 %), hold (10 %), expand (50 %) over 380 ms; the tab swaps at 42 % */
	/** @type {number | null} */
	let pendingTab = null;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let crtT;
	function crtTo(/** @type {number} */ i) {
		if (reduced) return openTab(i);
		pendingTab = i;
		crt = false;
		clearTimeout(crtT);
		requestAnimationFrame(() => {
			crt = true;
			crtT = setTimeout(() => {
				if (pendingTab !== null) openTab(pendingTab);
				pendingTab = null;
				crtT = setTimeout(() => (crt = false), 220);
			}, 160);
		});
	}

	/* boot_screen.dart: lines type themselves (18–31 ms per character, 55–114 ms between lines), shell after 3 s */
	function boot() {
		clearTimers();
		tab = -1;
		bootFade = false;
		if (reduced) {
			bootLines = BOOT_LOG.length;
			bootChars = 0;
			later(() => openTab(0), 1200);
			return;
		}
		bootLines = 0;
		bootChars = 0;
		const typeLine = (/** @type {number} */ li) => {
			const delay = 18 + Math.floor(Math.random() * 14);
			const tick = () => {
				if (!on) return;
				bootChars++;
				if (bootChars >= BOOT_LOG[li].length) {
					bootLines = li + 1;
					bootChars = 0;
					if (li + 1 < BOOT_LOG.length) later(() => typeLine(li + 1), 55 + Math.floor(Math.random() * 60));
				} else later(tick, delay);
			};
			later(tick, delay);
		};
		typeLine(0);
		later(() => (bootFade = true), 3000);
		later(() => {
			bootFade = false;
			openTab(0);
		}, 3000 + 250);
	}

	/** top knob: PipButton.left / right */
	function turn1(/** @type {number} */ d) {
		if (!live) return;
		usedK1 = true;
		k1 += d;
		chirp();
		const base = pendingTab ?? tab;
		crtTo((base + d + 5) % 5);
	}
	/** side knob: PipButton.up / down */
	function turn2(/** @type {number} */ d) {
		if (!sideTurns) return;
		usedK2 = true;
		k2 += d;
		chirp();
		if (tab === 1) wxIdx = Math.max(0, Math.min(wxList.length - 1, wxIdx + d));
		if (tab === 2) dataIdx = (dataIdx + d + ENTRIES.length) % ENTRIES.length;
		if (tab === 3) {
			player.stop();
			radioState = 'stopped';
			radioSecs = 0;
			radioIdx = (radioIdx + d + STATIONS.length) % STATIONS.length;
		}
		if (tab === 4) petIdx = (petSel + d + acts.length) % acts.length;
	}
	/** pressing the side knob: PipButton.a (X) */
	function press() {
		if (!sidePress) return;
		usedK2 = true;
		chirp();
		pushed = true;
		clearTimeout(pushT);
		pushT = setTimeout(() => (pushed = false), 140);
		if (tab === 1) (wxDaily = !wxDaily), (wxIdx = 0);
		if (tab === 3) {
			const file = STATIONS[radioIdx][1];
			if (radioState === 'stopped') (player.play(file), (radioState = 'playing'), (radioSecs = 0));
			else if (radioState === 'playing') (player.pause(), (radioState = 'paused'));
			else (player.resume(), (radioState = 'playing'));
		}
		if (tab === 4) petAct(acts[petSel]);
	}

	/** @type {ReturnType<typeof setTimeout> | undefined} */
	let ft;
	const clamp = (/** @type {number} */ x) => Math.max(0, Math.min(1, x));
	function petAct(/** @type {string} */ a) {
		const p = { ...pet };
		let m = '';
		if (a === 'FEED') {
			if (p.hunger >= 0.99) m = 'NOT HUNGRY';
			else (p.hunger = clamp(p.hunger + 0.3)), (p.happiness = clamp(p.happiness + 0.05)), (m = 'NOM NOM!');
		}
		if (a === 'PLAY') {
			if (p.energy < 0.15) m = 'TOO TIRED!';
			else (p.happiness = clamp(p.happiness + 0.3)), (p.energy = clamp(p.energy - 0.15)), (m = 'YAY! :D');
		}
		if (a === 'SLEEP') (p.sleeping = true), (petIdx = 0), (m = 'ZZZ...');
		if (a === 'WAKE UP') (p.sleeping = false), (petIdx = 0), (m = 'GOOD MORNING!');
		if (a === 'NEW PET') (Object.assign(p, { hunger: 0.85, happiness: 0.85, energy: 0.9, sleeping: false, alive: true, age: 0 })), (petIdx = 0), (m = '** REBORN! **');
		pet = p;
		flash = m;
		clearTimeout(ft);
		ft = setTimeout(() => (flash = null), 2000);
	}

	function power() {
		knobClick();
		player.stop();
		radioState = 'stopped';
		clearTimers();
		pendingTab = null;
		on = !on;
		if (on) boot();
		else tab = -1;
	}
	/* pointer drags on the knobs: 24px of travel = one detent */
	/** @type {{ x: number } | null} */
	let d1 = null;
	/** @type {{ y: number, moved: boolean } | null} */
	let d2 = null;
	/** @param {PointerEvent} e */
	function k1Down(e) {
		d1 = { x: e.clientX };
		/** @type {HTMLElement} */ (e.currentTarget).setPointerCapture?.(e.pointerId);
	}
	/** @param {PointerEvent} e */
	function k1Move(e) {
		if (!d1) return;
		const dx = e.clientX - d1.x;
		if (Math.abs(dx) >= 24) (d1.x = e.clientX), turn1(dx > 0 ? 1 : -1);
	}
	/** @param {KeyboardEvent} e */
	function k1Key(e) {
		if (e.key === 'ArrowRight' || e.key === 'ArrowUp') (e.preventDefault(), turn1(1));
		else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') (e.preventDefault(), turn1(-1));
	}
	/** @param {PointerEvent} e */
	function k2Down(e) {
		d2 = { y: e.clientY, moved: false };
		/** @type {HTMLElement} */ (e.currentTarget).setPointerCapture?.(e.pointerId);
	}
	/** @param {PointerEvent} e */
	function k2Move(e) {
		if (!d2) return;
		const dy = e.clientY - d2.y;
		if (Math.abs(dy) >= 24) (d2.y = e.clientY), (d2.moved = true), turn2(dy > 0 ? 1 : -1);
	}
	function k2Up() {
		const d = d2;
		d2 = null;
		if (d && !d.moved) press();
	}
	/** @param {KeyboardEvent} e */
	function k2Key(e) {
		if (e.key === 'ArrowDown') (e.preventDefault(), turn2(1));
		else if (e.key === 'ArrowUp') (e.preventDefault(), turn2(-1));
	}
	/** @param {MouseEvent} e  keyboard Enter/Space on a button fires click with detail 0 */
	function k2Click(e) {
		if (e.detail === 0) press();
	}

	/* desktop scene: a fixed 1200 × 740 drawing, scaled to the column */
	let wrapW = $state(1200);
	const k = $derived(Math.min(1, wrapW / 1200));

	/* DATA description: show only whole lines (ellipsis on the last) instead of a half-cut line
	   running into the footer. Re-measured per entry (the title may wrap) and on resize. */
	function wholeLines(/** @type {HTMLElement} */ node, /** @type {unknown} */ _key) {
		const run = () => {
			node.style.maxHeight = '';
			node.style.webkitLineClamp = '';
			const lh = parseFloat(getComputedStyle(node).lineHeight);
			if (!lh) return;
			const n = Math.max(1, Math.floor((node.clientHeight + 0.5) / lh));
			node.style.webkitLineClamp = String(n);
			node.style.maxHeight = `${n * lh}px`;
		};
		run();
		const ro = new ResizeObserver(run);
		if (node.parentElement) ro.observe(node.parentElement);
		return { update: run, destroy: () => ro.disconnect() };
	}

	/* the app's own 480 × 320 screen, scaled into whatever bezel it sits in */
	function fit(/** @type {HTMLElement} */ node) {
		const ro = new ResizeObserver(() => node.style.setProperty('--z', String(Math.min(node.clientWidth / 480, node.clientHeight / 320))));
		ro.observe(node);
		return { destroy: () => ro.disconnect() };
	}

	/* one animation loop for every canvas on the screen (weather icon, pet, radio bars), like the painters' AnimationControllers */
	/** @type {Set<{ node: HTMLCanvasElement, draw: (g: CanvasRenderingContext2D, w: number, h: number, ms: number) => void }>} */
	const canvases = new Set();
	let raf = 0;
	function frame(/** @type {number} */ ms) {
		raf = 0;
		for (const c of canvases) {
			const w = c.node.clientWidth, h = c.node.clientHeight;
			if (!w || !h) continue;
			const s = Math.min(4, 2 * (devicePixelRatio || 1));
			if (c.node.width !== Math.round(w * s)) (c.node.width = Math.round(w * s)), (c.node.height = Math.round(h * s));
			const g = c.node.getContext('2d');
			if (!g) continue;
			g.setTransform(s, 0, 0, s, 0, 0);
			c.draw(g, w, h, reduced ? 600 : ms);
		}
		if (canvases.size && !reduced) raf = requestAnimationFrame(frame);
	}
	/** @param {HTMLCanvasElement} node @param {(g: CanvasRenderingContext2D, w: number, h: number, ms: number) => void} draw */
	function paint(node, draw) {
		const c = { node, draw };
		canvases.add(c);
		raf ||= requestAnimationFrame(frame);
		return {
			update(/** @type {typeof draw} */ d) {
				c.draw = d;
				raf ||= requestAnimationFrame(frame);
			},
			destroy: () => canvases.delete(c)
		};
	}
	/* reduced motion: no loop, so redraw once whenever what the canvases show changes */
	$effect(() => {
		void [wxCode, wxDay, mood, blinking, radioState, tab];
		if (reduced) raf ||= requestAnimationFrame(frame);
	});

	/* keep the selected row in view (DATA scrolls it to the top like the app, RADIO just keeps it visible) */
	function follow(/** @type {HTMLElement} */ node, /** @type {{ i: number, row: number, top?: boolean }} */ p) {
		const go = (/** @type {typeof p} */ q) => {
			const y = q.i * q.row;
			const st = node.scrollTop;
			const top = q.top || y < st ? y : y + q.row > st + node.clientHeight ? y + q.row - node.clientHeight : st;
			node.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
		};
		go(p);
		return { update: go };
	}

	onMount(() => {
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const tick = () => {
			const d = new Date();
			now = d.getTime();
			clock = [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
		};
		tick();
		const iv = setInterval(tick, 1000);
		/* sys_screen.dart, dummy mode: a random walk every 2 s */
		const drift = (/** @type {number} */ v, /** @type {number} */ st, /** @type {number} */ lo, /** @type {number} */ hi) => Math.max(lo, Math.min(hi, v + (Math.random() * 2 - 1) * st));
		const sysIv = setInterval(() => {
			if (!on || tab !== 0) return;
			sys = { ...sys, cpu: drift(sys.cpu, 0.08, 0.05, 0.75), ram: drift(sys.ram, 0.02, 0.3, 0.6), temp: drift(sys.temp, 0.8, 42, 58), bat: Math.max(0.15, sys.bat - 0.001) };
		}, 2000);
		/* radio_screen.dart: elapsed time while playing */
		const radioIv = setInterval(() => {
			if (radioState === 'playing') radioSecs++;
		}, 1000);
		/* pet_screen.dart: vitals drain every 5 s (empty in 2–4 h), a blink every 4 s */
		const petIv = setInterval(() => {
			const s = 5;
			const p = { ...pet };
			if (!p.alive) return;
			p.hunger = clamp(p.hunger - s / 7200);
			p.happiness = clamp(p.happiness - s / 10800);
			p.energy = clamp(p.sleeping ? p.energy + s / 7200 : p.energy - s / 14400);
			if (p.hunger <= 0 || p.happiness <= 0) p.alive = false;
			pet = p;
		}, 5000);
		const blinkIv = setInterval(() => {
			blinking = true;
			setTimeout(() => (blinking = false), 150);
		}, 4000);
		return () => {
			[iv, sysIv, radioIv, petIv, blinkIv].forEach(clearInterval);
			clearTimers();
			clearTimeout(ft);
			clearTimeout(crtT);
			cancelAnimationFrame(raf);
			player.stop();
		};
	});

	const pad2 = (/** @type {number} */ n) => String(n).padStart(2, '0');
	const segs = (/** @type {number} */ v, /** @type {number} */ n) => Array.from({ length: n }, (_, i) => i < Math.round(v * n));
</script>

{#snippet screen()}
	<div class="scr" role="img" aria-label={t.screenAria}>
		<div class="vp" use:fit>
			<div class="lcd" class:fade={bootFade}>
				{#if !on}
					<div class="off">PRESS PWR</div>
				{:else if tab < 0}
					<!-- boot_screen.dart -->
					<div class="boot">
						<pre class="art">{BOOT_ART}</pre>
						{#each BOOT_LOG.slice(0, bootLines) as l (l)}<div class:dim={!l.startsWith('***')}>{l}</div>{/each}
						{#if bootLines < BOOT_LOG.length}<div>{BOOT_LOG[bootLines].slice(0, bootChars)}<span class="cur">█</span></div>{/if}
					</div>
				{:else}
					<div class="shell" class:crt>
						<!-- shell.dart: top bar (clock; BAT and CPU only show on the Pi) and tab bar -->
						<div class="top f12">{clock}</div>
						<div class="tabbar">
							{#each TABS as l, i (l)}<span class:on={i === tab}>{l}</span>{/each}
						</div>
						<div class="body">
							{#if tab === 0}
								<!-- sys_screen.dart -->
								<div class="sys">
									<div class="f11"><span class="dim">HOST&nbsp;&nbsp;</span>PIPBOY-DEV</div>
									{#each [['CPU', sys.cpu, gauge(sys.cpu), (sys.cpu * 100).toFixed(1) + '%'], ['RAM', sys.ram, gauge(sys.ram), (sys.ram * 100).toFixed(1) + '%'], ['DISK', 0.37, gauge(0.37), '11.8G/32.0G'], ['BAT', sys.bat, batColor(sys.bat), (sys.bat * 100).toFixed(0) + '% DSC']] as [l, v, col, tr] (l)}
										<div class="gauge">
											<span class="gl f11 dim">{l}</span>
											<span class="seg22">{#each segs(Number(v), 22) as f, i (i)}<i class:f style={f ? `background:${col}` : ''}></i>{/each}</span>
											<span class="gt f10">{tr}</span>
										</div>
									{/each}
									<div class="info">
										<div><div class="f9 dim">CORE TEMP</div><div class="f16" style="color:{tempCol}">{sys.temp.toFixed(1)}°C</div></div>
										<div><div class="f9 dim">UPTIME</div><div class="f16">{uptime}</div></div>
									</div>
									<div class="f9 dim sysfoot">DUMMY DATA&nbsp; —&nbsp; REFRESH: 2s</div>
								</div>
							{:else if tab === 1}
								<!-- weather_screen.dart (sample data) -->
								<div class="cols c55">
									<div class="col">
										<div class="hd f11 dim"><span>{WX.location}</span><span>SAMPLE</span></div>
										<canvas class="cv" use:paint={(g, w, h, ms) => drawWeather(g, w, h, wxCode, wxDay, (ms % 3000) / 3000)}></canvas>
										<div class="ft"><b class="f16" style="color:{tempColor(WX.tempC)}">{WX.tempC.toFixed(1)}°C</b><span class="f12">{condLabel(WX.code)}</span></div>
									</div>
									<div class="col pad">
										{#each [['FEEL', WX.feelsC + '°'], ['WIND', WX.windKph + 'km/h'], ['HUM', WX.humidity + '%'], ['UV', WX.uv.toFixed(1)]] as [l, v] (l)}
											<div class="kv"><span class="f11 dim">{l}</span><span class="f12">{v}</span></div>
										{/each}
										<div class="grow"></div>
										<div class="rule"></div>
										<div class="kvh"><span class="f11 dim">{wxDaily ? '7-DAY' : 'HOURLY'}</span><span class="f10 dim">[X] TOGGLE</span></div>
										{#each wxList.slice(wxStart, wxStart + 5) as it, j (it[0])}
											{@const s = wxStart + j === wxIdx}
											<div class="fc" class:s>
												<span class="f11">{s ? '>' : ''}</span>
												<span class="f11">{it[0]}</span>
												<span class="f11">{wxDaily ? `${it[1]}-${it[2]}°` : `${Math.round(Number(it[1]))}°`}</span>
												<span class="f10 dim">{condIcon(Number(wxDaily ? it[3] : it[2]))}</span>
											</div>
										{/each}
										<div class="grow"></div>
										<div class="f11 dim">[TURN] SCROLL</div>
									</div>
								</div>
							{:else if tab === 2}
								<!-- data_screen.dart -->
								<div class="cols c54">
									<div class="col">
										<div class="dhd f11 dim"><span>TITLE</span><span>CAT</span></div>
										<div class="list" use:follow={{ i: dataIdx, row: 55, top: true }}>
											{#each ENTRIES as [ects, cat, title], i (title)}
												<div class="drow" class:s={i === dataIdx}>
													<span class="f10">{i === dataIdx ? '>' : ''}</span>
													<span class="dt"><span class="f11 ell">{title}</span><span class="f10 dim">{ects}</span></span>
													<span class="f10 dc">{cat}</span>
												</div>
											{/each}
										</div>
										<div class="lf f11 dim">{dataIdx + 1} / {ENTRIES.length}</div>
									</div>
									<div class="col pad8">
										<span class="dchip f11">{ENTRIES[dataIdx][1]}</span>
										<div class="f13 dtt">{ENTRIES[dataIdx][2]}</div>
										<div class="f11 dim">{ENTRIES[dataIdx][0]}</div>
										<div class="rule faint"></div>
										<div class="f11 dim dbody" use:wholeLines={dataIdx}>{ENTRIES[dataIdx][3]}</div>
										<div class="f10 dim">[TURN] NAVIGATE</div>
									</div>
								</div>
							{:else if tab === 3}
								<!-- radio_screen.dart -->
								<div class="cols c64">
									<div class="col">
										<div class="hd f12 dim">TRACKS</div>
										<div class="list" use:follow={{ i: radioIdx, row: 36 }}>
											{#each STATIONS as [name], i (name)}
												{@const s = i === radioIdx}
												<div class="rrow" class:s>
													<span class="f11">{s ? (radioState === 'playing' ? '♪' : radioState === 'paused' ? '||' : '>') : ''}</span>
													<span class="f12 ell">{name}</span>
												</div>
											{/each}
										</div>
										<div class="lf f11 dim">{radioIdx + 1} / {STATIONS.length}</div>
									</div>
									<div class="col pad8">
										<div class="f12">{radioState === 'playing' ? '>> PLAYING' : radioState === 'paused' ? '|| PAUSED' : '-- STOPPED'}</div>
										<div class="f11 rname">{STATIONS[radioIdx][0]}</div>
										<div class="f11 dim">{pad2(Math.floor(radioSecs / 60) % 60)}:{pad2(radioSecs % 60)}</div>
										<canvas class="cv wave" use:paint={(g, w, h, ms) => drawWave(g, w, h, (ms % 1200) / 1200, radioState === 'playing')}></canvas>
										<div class="f11 dim">[X] PLAY/PAUSE</div>
										<div class="f11 dim">[TURN] SELECT</div>
									</div>
								</div>
							{:else}
								<!-- pet_screen.dart -->
								<div class="cols c55">
									<div class="col">
										<div class="hd f12 dim">VAULT PET</div>
										<canvas class="cv" use:paint={(g, w, h, ms) => drawCreature(g, w, h, mood, (ms % 2000) / 2000, blinking)}></canvas>
										<div class="ft sb"><span class="f12" style="color:{flash ? C.primary : MOOD_COLOR[mood]}">{flash ?? MOOD_LABEL[mood]}</span><span class="f11 dim">AGE {pet.age}D</span></div>
									</div>
									<div class="col pad">
										<div class="f11 dim">VITALS</div>
										{#each [['HNG', pet.hunger], ['HPS', pet.happiness], ['NRG', pet.energy]] as [l, v] (l)}
											<div class="stat"><span class="f11 dim">{l}</span><span class="seg8">{#each segs(Number(v), 8) as f, i (i)}<i style={f ? `background:${statColor(Number(v))}` : ''}></i>{/each}</span></div>
										{/each}
										<div class="grow"></div>
										<div class="rule"></div>
										<div class="f11 dim acth">ACTIONS</div>
										{#each acts as a, i (a)}
											<div class="act" class:s={i === petSel}><span class="f11">{i === petSel ? '>' : ''}</span><span class="f13">{a}</span></div>
										{/each}
										<div class="f11 dim">[X] SELECT</div>
										<div class="f11 dim">[TURN] CYCLE</div>
									</div>
								</div>
							{/if}
						</div>
					</div>
				{/if}
				<div class="scan" aria-hidden="true"></div>
			</div>
		</div>
	</div>
{/snippet}

{#snippet knob1(cls = '')}
	<button type="button" class="pk k1 {cls}" class:cue={step === 2 && live} aria-disabled={!live} data-tip={tipFor(t.tipK1, live)} aria-label={t.k1Aria} data-sfx="off" style="--off:{k1 * 7}px;--rot:{k1 * 30}deg" onpointerdown={k1Down} onpointermove={k1Move} onpointerup={() => (d1 = null)} onpointercancel={() => (d1 = null)} onkeydown={k1Key}>
		<span class="cap" aria-hidden="true"><span></span></span>
	</button>
{/snippet}
{#snippet knob2(cls = '')}
	<button type="button" class="pk k2 {cls}" class:pushed class:cue={step === 3 && sideTurns} aria-disabled={!sideTurns} data-tip={tipFor(t.tipK2, sideTurns)} aria-label={t.k2Aria} data-sfx="off" style="--off:{k2 * 7}px;--rot:{k2 * 30}deg" onpointerdown={k2Down} onpointermove={k2Move} onpointerup={k2Up} onpointercancel={() => (d2 = null)} onkeydown={k2Key} onclick={k2Click}>
		<span class="cap" aria-hidden="true"><span></span></span>
	</button>
{/snippet}

<!-- ── guided sequence: one highlighted step at a time, matched by the cue rings.
     Progress, not controls (like the keyboard module): a thin segmented bar, plain labels under it ── -->
<ol class="guide mono">
	{#each t.steps as s, i (s)}
		{@const done = step === 0 || step > i + 1}
		<li class:now={step === i + 1} class:done aria-current={step === i + 1 ? 'step' : undefined}>
			<span class="seg" aria-hidden="true"></span>
			<span class="nm">{#if done}<span class="tick" aria-hidden="true">✓&nbsp;</span>{/if}<span class="sd">{s}</span><span class="sm">{t.stepsMob[i]}</span>{#if done}<span class="sr-only"> ({t.stepDone})</span>{/if}</span>
		</li>
	{/each}
	<li class="all" class:now={step === 0} aria-hidden={step !== 0}>{t.stepsDone}</li>
</ol>

<!-- ── desktop: the whole build, drawn to scale ── -->
<div class="desk" bind:clientWidth={wrapW} style="height:{740 * k}px">
	<div class="scene" style="transform:scale({k})">
		<div class="rig">
			<div class="plate" aria-hidden="true"></div>
			<svg class="cables" aria-hidden="true" width="1140" height="200" viewBox="0 -130 1140 200">
				<path d="M160 88 C150 -40, 300 -60, 470 60" stroke="#E30613" /><path d="M182 88 C180 -70, 420 -90, 560 60" stroke="#3c3c3c" /><path d="M204 88 C210 -30, 380 -40, 640 60" stroke="#ececec" /><path d="M226 88 C240 -90, 700 -110, 900 42" stroke="#7a5cc7" /><path d="M248 88 C270 -60, 760 -80, 918 42" stroke="#f08a24" /><path d="M270 88 C300 -120, 980 -110, 1020 104" stroke="#E30613" /><path d="M292 88 C330 -130, 1040 -100, 1022 124" stroke="#ececec" /><path d="M314 88 C330 -20, 420 -10, 720 60" stroke="#8a5a34" /><path d="M336 88 C360 -50, 840 -60, 936 42" stroke="#3c3c3c" />
			</svg>

			<!-- Pi, UPS HAT, cells -->
			<div class="pi" aria-hidden="true">
				<div class="usb u1"><i></i><i></i></div>
				<div class="usb u2"><i></i></div>
				<div class="pcb"><i class="chip"></i><i class="gold"></i></div>
				<div class="pins">{#each Array(20) as _, i (i)}<span></span>{/each}</div>
				<div class="hat mono">UPS HAT · 5V 3A</div>
				<div class="rail r1"></div>
				<div class="rail r2"></div>
				{#each [190, 290] as y (y)}
					<div class="cell" style="top:{y}px"><i></i><b class="mono">21700 · LI-ION</b><small class="mono">3.7 V · 4900 mAh · HANDLE WITH CARE</small></div>
				{/each}
				<div class="hat lo"></div>
			</div>
			<button type="button" class="pwr mono" class:cue={step === 1} data-tip={on ? t.tipPwrOff : t.tipPwrOn} aria-label={t.pwrAria} data-sfx="off" onclick={power}>PWR {on ? 'ON' : 'OFF'}</button>

			<!-- display case with the screen -->
			<div class="case-d">
				<i class="notch" aria-hidden="true"></i>
				{@render screen()}
			</div>

			<!-- top encoder -->
			<div class="mount m1" aria-hidden="true"><i></i><i></i></div>
			<div class="shaft h1" aria-hidden="true"></div>
			<div class="shaft h2" aria-hidden="true"></div>
			{@render knob1()}
			<div class="lbl l1 mono" class:off={!live} aria-hidden="true">{t.dragTabs}</div>

			<!-- side encoder -->
			<div class="mount m2" aria-hidden="true"></div>
			<div class="shaft v1" aria-hidden="true"></div>
			<div class="shaft v2" aria-hidden="true"></div>
			{@render knob2()}
			<!-- the press, made visible: user tests showed almost nobody finds the click on the knob -->
			<button type="button" class="tb x dx mono" class:pushed data-tip={t.select} aria-label={t.select} aria-disabled={!sidePress} data-sfx="off" onclick={press}>{t.clickBtn}</button>
			<div class="lbl l2 mono" class:off={!sideTurns} aria-hidden="true">{t.dragSide[0]}<br />{t.dragSide[1]}</div>
		</div>
	</div>
</div>

<!-- ── phone / tablet: stacked, the menu controls as tap buttons (no knobs) ── -->
<div class="mob">
	<div class="case-m">{@render screen()}</div>
	<div class="ctl">
		<div class="row1 mono"><span>UPS HAT · 5V 3A</span><button type="button" class="pwr pm mono" class:cue={step === 1} data-tip={on ? t.tipPwrOff : t.tipPwrOn} aria-label={t.pwrAria} data-sfx="off" onclick={power}>PWR {on ? 'ON' : 'OFF'}</button></div>
		<!-- tabs first, then the cursor: the order of the steps; the cue sits on the button to try next -->
		<div class="row2">
			<span class="mono" class:off={!live}>{t.tabsLabel}</span>
			<div class="tbs">
				<button type="button" class="tb" data-tip={t.prevTab} aria-label={t.prevTab} aria-disabled={!live} data-sfx="off" onclick={() => turn1(-1)}>◀</button>
				<button type="button" class="tb" class:cue={step === 2 && live} data-tip={t.nextTab} aria-label={t.nextTab} aria-disabled={!live} data-sfx="off" onclick={() => turn1(1)}>▶</button>
			</div>
		</div>
		<div class="row3">
			<span class="mono" class:off={!sideTurns}>{t.cursorLabel}</span>
			<div class="tbs">
				<button type="button" class="tb" data-tip={t.up} aria-label={t.up} aria-disabled={!sideTurns} data-sfx="off" onclick={() => turn2(-1)}>▲</button>
				<button type="button" class="tb" class:cue={step === 3 && sideTurns} data-tip={t.down} aria-label={t.down} aria-disabled={!sideTurns} data-sfx="off" onclick={() => turn2(1)}>▼</button>
				<button type="button" class="tb x mx mono" class:pushed data-tip={t.select} aria-label={t.select} aria-disabled={!sidePress} data-sfx="off" onclick={press}>{t.clickBtn}</button>
			</div>
		</div>
	</div>
	<div class="mcell mono" aria-hidden="true"><i></i><b>21700 · LI-ION ×2</b><small>3.7 V · 4900 mAh</small></div>
</div>

<style>
	/* ═════ the screen (shared): the app's 480 × 320 layout, in its own palette (theme.dart) ═════ */
	.scr {
		position: relative;
		box-sizing: border-box;
		border: 8px solid #000;
		background: #0a1a0a;
		overflow: hidden;
		user-select: none;
	}
	.vp {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}
	.lcd {
		--g: #39ff14;
		--d: #1a5c1a;
		--bg: #0a1a0a;
		position: absolute;
		left: 50%;
		top: 50%;
		width: 480px;
		height: 320px;
		transform: translate(-50%, -50%) scale(var(--z, 1));
		background: var(--bg);
		color: var(--g);
		font-family: 'Share Tech Mono', var(--mono);
		font-size: 16.9px; /* the app's 13 × fontScale 1.3 */
		line-height: 1.38; /* Flutter's default text height for this font */
		letter-spacing: 0;
		/* PipboyTextStyles: a tight inner glow and a wider halo, in the text's own colour */
		text-shadow: 0 0 4px color-mix(in srgb, currentColor 78%, transparent), 0 0 12px color-mix(in srgb, currentColor 31%, transparent);
		overflow: hidden;
		transition: opacity 0.25s;
	}
	.lcd.fade {
		opacity: 0;
	}
	/* ScanlineOverlay: a black line every 3px at 8 %, breathing very slightly */
	.scan {
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: repeating-linear-gradient(180deg, rgba(0, 0, 0, 0.08) 0 1px, transparent 1px 3px);
		animation: flicker 0.42s steps(4) infinite;
	}
	@keyframes flicker {
		50% { opacity: 0.85; }
	}
	/* font sizes as in the Dart code, × 1.3 */
	.f9 { font-size: 11.7px; }
	.f10 { font-size: 13px; }
	.f11 { font-size: 14.3px; }
	.f12 { font-size: 15.6px; }
	.f13 { font-size: 16.9px; }
	.f16 { font-size: 20.8px; }
	.dim { color: var(--d); }
	.ell { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; min-width: 0; }

	.off {
		height: 100%;
		display: grid;
		place-items: center;
		color: var(--d);
	}
	/* boot */
	.boot {
		padding: 10px;
		font-size: 13px;
		line-height: 1.25;
		white-space: pre;
	}
	.art {
		margin: 0 0 4px;
		font: inherit;
		font-size: 9.1px;
		line-height: 1.15;
	}
	.cur {
		animation: blink 1.06s steps(1) infinite;
	}
	@keyframes blink {
		50% { opacity: 0; }
	}

	/* shell: top bar, tab bar, divider, body; a tab change collapses it like a CRT */
	.shell {
		height: 100%;
		display: flex;
		flex-direction: column;
		transform-origin: 50% 50%;
	}
	.shell.crt {
		animation: crt 380ms ease-in-out;
	}
	@keyframes crt {
		0% { transform: scaleY(1); filter: blur(0); }
		40% { transform: scaleY(0.02); filter: blur(5px) brightness(1.6); }
		50% { transform: scaleY(0.02); filter: blur(5px) brightness(1.6); }
		100% { transform: scaleY(1); filter: blur(0); }
	}
	.top {
		padding: 4px 8px;
	}
	.tabbar {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		padding: 4px 8px;
		border-bottom: 1px solid var(--d);
		text-align: center;
	}
	.tabbar span {
		color: var(--d);
	}
	.tabbar .on {
		color: var(--g);
		animation: pulse 0.9s ease-in-out infinite alternate;
	}
	@keyframes pulse {
		from { opacity: 0.55; }
	}
	.body {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}
	.grow {
		flex: 1;
	}
	.rule {
		height: 1px;
		margin: 2px 0;
		background: var(--d);
	}
	.rule.faint {
		margin: 8px 0;
		background: rgba(26, 92, 26, 0.31);
	}

	/* SYS */
	.sys {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 8px 12px;
	}
	.sys > :first-child {
		margin-bottom: 4px;
	}
	.gauge {
		display: flex;
		align-items: center;
	}
	.gl {
		width: 40px;
		flex: none;
	}
	.seg22,
	.seg8 {
		display: flex;
	}
	.seg22 {
		flex: 1;
		gap: 1px;
	}
	.seg22 i {
		flex: 1;
		height: 11px;
		background: var(--bg);
		box-shadow: inset 0 0 0 1px rgba(26, 92, 26, 0.24);
	}
	.seg22 i.f {
		box-shadow: none;
	}
	.gt {
		width: 72px;
		flex: none;
		margin-left: 6px;
		text-align: right;
	}
	.info {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
		margin-top: 2px;
	}
	.info > div {
		padding: 8px;
		border: 1px solid var(--d);
	}
	.info .f16 {
		margin-top: 4px;
	}
	.sysfoot {
		margin-top: auto;
		text-align: center;
	}

	/* two columns with a 1px divider, as in WX / DATA / RADIO / PET */
	.cols {
		flex: 1;
		min-height: 0;
		display: grid;
	}
	.c55 { grid-template-columns: 55fr 45fr; }
	.c54 { grid-template-columns: 5fr 4fr; }
	.c64 { grid-template-columns: 6fr 4fr; }
	.col {
		min-width: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}
	.col + .col {
		border-left: 1px solid var(--d);
	}
	.pad {
		padding: 4px 8px;
	}
	.pad8 {
		padding: 8px;
	}
	.hd {
		display: flex;
		justify-content: space-between;
		padding: 4px 8px;
		border-bottom: 1px solid var(--d);
	}
	.ft {
		display: flex;
		align-items: baseline;
		gap: 8px;
		padding: 3px 8px;
		border-top: 1px solid var(--d);
	}
	.ft.sb {
		justify-content: space-between;
	}
	.cv {
		flex: 1;
		min-height: 0;
		width: 100%;
		display: block;
	}

	/* WX */
	.kv {
		display: flex;
		margin-bottom: 2px;
	}
	.kv > :first-child {
		width: 50px;
	}
	.kvh {
		display: flex;
		justify-content: space-between;
		margin: 2px 0;
	}
	.fc {
		display: grid;
		grid-template-columns: 20px 52px 1fr auto;
		color: var(--d);
	}
	.fc.s {
		color: var(--g);
	}

	/* DATA */
	.dhd {
		height: 34px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 8px;
		border-bottom: 1px solid var(--d);
	}
	.list {
		flex: 1;
		min-height: 0;
		overflow: hidden;
	}
	.drow {
		height: 54px;
		box-sizing: border-box;
		display: grid;
		grid-template-columns: 14px minmax(0, 1fr) 72px;
		align-items: center;
		padding: 3px 8px;
		border-bottom: 1px solid rgba(26, 92, 26, 0.24);
		color: var(--d);
	}
	.drow.s,
	.rrow.s {
		background: rgba(57, 255, 20, 0.1);
		box-shadow: inset 2px 0 0.6px var(--g);
		color: var(--g);
	}
	.dt {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.dc {
		text-align: right;
		white-space: nowrap;
	}
	.lf {
		padding: 3px 8px;
		border-top: 1px solid var(--d);
		text-align: center;
	}
	/* own name: the Pi board below has a .chip too, and its 46 × 24px box squeezed this badge */
	.dchip {
		align-self: flex-start;
		padding: 1px 5px;
		border: 1px solid var(--g);
	}
	.dtt {
		margin: 4px 0 3px;
	}
	.dbody {
		flex: 1;
		min-height: 0;
		overflow: hidden;
		display: -webkit-box;
		-webkit-box-orient: vertical;
	}

	/* RADIO */
	.rrow {
		height: 36px;
		display: grid;
		grid-template-columns: 18px minmax(0, 1fr);
		align-items: center;
		padding: 0 8px;
		color: var(--d);
	}
	.rname {
		margin: 6px 0;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.wave {
		margin: 8px 0 6px;
	}

	/* PET */
	.stat {
		display: flex;
		align-items: center;
		margin-top: 4px;
	}
	.stat > :first-child {
		width: 38px;
	}
	.seg8 i {
		width: 10px;
		height: 8px;
		margin: 0 1px;
		box-sizing: border-box;
		border: 1px solid var(--d);
	}
	.acth {
		margin: 4px 0 4px;
	}
	.act {
		display: grid;
		grid-template-columns: 16px 1fr;
		padding: 2px 0;
		color: var(--d);
	}
	.act.s {
		color: var(--g);
	}

	@media (prefers-reduced-motion: reduce) {
		.scan,
		.tabbar .on,
		.cur {
			animation: none;
		}
		.shell.crt {
			animation: none;
		}
	}

	/* ═════ guided sequence: step strip, cue rings, tooltips ═════ */
	.guide {
		position: relative;
		margin: 0 0 clamp(18px, 2vw, 28px);
		padding: 0;
		list-style: none;
		display: flex;
		align-items: flex-start;
		gap: 3px;
		max-width: 760px;
		font-family: var(--mono);
		font-size: 11px;
		letter-spacing: 0.08em;
	}
	/* The steps are a progress gauge, not buttons (user testing, same fix as the keyboard module):
	   no frames, no fills behind text. An 8px segmented bar (done = light, now = lime, to do = a
	   hatched empty track) and plain labels under it. Device greys stay in-world, as elsewhere here. */
	.guide li {
		flex: 1;
		min-width: 0;
		display: grid;
		gap: 6px;
		color: #6f7268;
	}
	.guide .seg {
		height: 8px;
		background: repeating-linear-gradient(-45deg, #3a3d36 0 0.5px, transparent 1.5px 4.5px, #3a3d36 5px);
	}
	.guide li.done .seg {
		background: #cfcec8;
	}
	.guide li.now .seg {
		background: var(--accent);
	}
	.guide .nm {
		font-weight: 700;
		line-height: 1.3;
	}
	.guide li.done,
	.guide li.now {
		color: #cfcec8;
	}
	/* the closing line only shows once all three steps are done: lime text after the full bar.
	   Its room is kept from the start (hidden, not display: none) and its line matches the labels
	   (8px bar + 6px gap, line-height 1.3), so nothing moves or wraps when it appears */
	.guide li.all {
		visibility: hidden;
		flex: none;
		padding-top: 14px;
		line-height: 1.3;
		color: var(--accent);
		font-weight: 700;
		white-space: nowrap;
	}
	.guide li.all.now {
		visibility: visible;
	}
	/* narrow: the light segment already says "done", the tick would only cost room */
	@media (max-width: 560px) {
		.guide .tick {
			display: none;
		}
		.guide {
			letter-spacing: 0.04em;
		}
		/* no room beside the bar on a phone: right-aligned under it, inside the gap to the device */
		.guide li.all {
			position: absolute;
			right: 0;
			top: 100%;
			padding-top: 3px;
		}
	}

	/* the one element to touch next: a pulsing ring plus an arrow bobbing above it */
	.cue {
		animation: cue-ring 1.4s ease-out infinite;
	}
	.pwr.cue {
		animation-name: cue-ring-pwr;
	}
	.cue::before {
		content: '▼';
		position: absolute;
		left: 50%;
		bottom: calc(100% + 9px);
		z-index: 2;
		font-size: 30px;
		line-height: 1;
		color: var(--accent);
		/* an ink outline so the arrow reads on the board, the cables and the case alike */
		text-shadow: 0 0 14px rgba(212, 255, 0, 0.65), 2px 0 0 #0a0a0a, -2px 0 0 #0a0a0a, 0 2px 0 #0a0a0a, 0 -2px 0 #0a0a0a;
		pointer-events: none;
		animation: cue-bob 1.1s ease-in-out infinite;
	}
	/* once you are on the control the arrow has done its job */
	.cue:hover::before,
	.cue:focus-visible::before {
		opacity: 0;
	}
	@keyframes cue-ring {
		0% {
			box-shadow: 0 0 0 3px var(--accent), 0 0 0 0 rgba(212, 255, 0, 0.5);
		}
		70%,
		100% {
			box-shadow: 0 0 0 3px var(--accent), 0 0 0 16px rgba(212, 255, 0, 0);
		}
	}
	@keyframes cue-ring-pwr {
		0% {
			box-shadow: 2px 2px 0.6px #0a0a0a, 0 0 0 3px var(--accent), 0 0 0 0 rgba(212, 255, 0, 0.5);
		}
		70%,
		100% {
			box-shadow: 2px 2px 0.6px #0a0a0a, 0 0 0 3px var(--accent), 0 0 0 16px rgba(212, 255, 0, 0);
		}
	}
	@keyframes cue-bob {
		0%,
		100% {
			transform: translate(-50%, 0);
		}
		50% {
			transform: translate(-50%, -7px);
		}
	}

	/* hover / keyboard tooltips on every control; touch gets the printed labels instead */
	[data-tip]::after {
		content: attr(data-tip);
		position: absolute;
		left: 50%;
		bottom: calc(100% + 12px);
		z-index: 3;
		transform: translateX(-50%);
		padding: 5px 9px;
		font-family: var(--mono);
		font-size: 11px;
		font-weight: 700;
		line-height: 1.2;
		letter-spacing: 0.04em;
		text-transform: none;
		color: #0a0a0a;
		background: var(--accent);
		border: 2px solid #0a0a0a;
		box-shadow: 3px 3px 0.6px #0a0a0a;
		white-space: nowrap;
		opacity: 0;
		pointer-events: none;
		transition: opacity 120ms ease-out;
	}
	[data-tip]:hover::after,
	[data-tip]:focus-visible::after {
		opacity: 1;
	}
	/* the side knob sits at the right edge of the panel: let its tooltip grow inwards */
	.k2[data-tip]::after {
		left: auto;
		right: 0;
		transform: none;
	}
	/* the top knob already carries its printed label above right: put the tooltip beside it */
	.desk .k1[data-tip]::after {
		left: auto;
		right: calc(100% + 12px);
		top: 50%;
		bottom: auto;
		transform: translateY(-50%);
	}
	@media (hover: none) {
		[data-tip]::after {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.cue {
			animation: none;
			box-shadow: 0 0 0 3px var(--accent);
		}
		.pwr.cue {
			box-shadow: 2px 2px 0.6px #0a0a0a, 0 0 0 3px var(--accent);
		}
		.cue::before {
			animation: none;
			transform: translateX(-50%);
		}
		[data-tip]::after {
			transition: none;
		}
	}

	/* ═════ knobs (shared) ═════ */
	.pk {
		position: absolute;
		padding: 0;
		border: 0;
		touch-action: none;
		background-color: #1a1a1a;
	}
	.pk:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 4px;
	}
	/* disabled: nothing to do with this knob on the current screen. The knurl dims, the lime
	   indicator and the printed label go grey, no drag cursor. No opacity: the knob must stay
	   visible on the dark rig and its tooltip (which says why) at full contrast. It stays
	   focusable (aria-disabled). */
	.pk[aria-disabled='true'] {
		cursor: var(--cur-no, not-allowed);
	}
	.pk[aria-disabled='true']::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background: rgba(10, 10, 10, 0.5);
		pointer-events: none;
	}
	.pk[aria-disabled='true'] .cap span {
		background: #6b6b6b;
	}
	.lbl.off {
		color: #6b6b6b;
	}
	.k1 {
		width: 58px;
		height: 60px;
		border-radius: 6px 6px 4px 4px;
		cursor: ew-resize;
		background-image: linear-gradient(90deg, rgba(0, 0, 0, 0.75), rgba(255, 255, 255, 0.18) 38%, rgba(0, 0, 0, 0.1) 55%, rgba(0, 0, 0, 0.8)), repeating-linear-gradient(90deg, #0d0d0d 0 3px, #2e2e2e 3px 6px);
		background-position: 0 0, var(--off) 0;
	}
	.k2 {
		width: 60px;
		height: 58px;
		border-radius: 4px 6px 6px 4px;
		cursor: ns-resize;
		background-image: linear-gradient(180deg, rgba(0, 0, 0, 0.75), rgba(255, 255, 255, 0.18) 38%, rgba(0, 0, 0, 0.1) 55%, rgba(0, 0, 0, 0.8)), repeating-linear-gradient(0deg, #0d0d0d 0 3px, #2e2e2e 3px 6px);
		background-position: 0 0, 0 var(--off);
	}
	.cap {
		position: absolute;
		border-radius: 50%;
		background: radial-gradient(ellipse at 40% 35%, #3c3c3c, #141414 70%);
		overflow: hidden;
	}
	.k1 .cap {
		left: 0;
		top: -9px;
		width: 100%;
		height: 18px;
	}
	.k2 .cap {
		right: -9px;
		top: 0;
		width: 18px;
		height: 100%;
	}
	.cap span {
		position: absolute;
		left: 50%;
		top: 50%;
		background: var(--accent);
	}
	.k1 .cap span {
		width: 3px;
		height: 9px;
		margin-left: -1.5px;
		transform-origin: 50% 0;
		transform: scaleY(0.6) rotate(var(--rot));
	}
	.k2 .cap span {
		width: 9px;
		height: 3px;
		margin-top: -1.5px;
		transform-origin: 0 50%;
		transform: scaleX(0.6) rotate(var(--rot));
	}
	.lbl {
		position: absolute;
		font-size: 11px;
		line-height: 1.5;
		letter-spacing: 0.02em;
		color: var(--accent);
		white-space: nowrap;
		pointer-events: none;
	}
	.pwr {
		position: absolute;
		padding: 0;
		border: 2px solid #0a0a0a;
		background: var(--red);
		color: #fff;
		font-size: 10px;
		font-weight: 700;
		letter-spacing: 0.08em;
		cursor: var(--cur-pointer, pointer);
		box-shadow: 2px 2px 0.6px #0a0a0a;
	}
	.pwr:active {
		transform: translate(2px, 2px);
		box-shadow: 0 0 0 #0a0a0a;
	}
	.pwr:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 3px;
	}
	.mount {
		position: absolute;
		background: #1d1d1d;
		border: 2px solid #3a3a3a;
	}
	.mount i {
		position: absolute;
		top: 5px;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: #c9a54a;
	}
	.mount i:first-child {
		left: 6px;
	}
	.mount i:last-child {
		right: 6px;
	}
	.shaft {
		position: absolute;
	}

	/* ═════ desktop scene: 1200 × 740, origin shifted by (30, 140) ═════ */
	.desk {
		position: relative;
		overflow: visible;
	}
	.scene {
		position: absolute;
		left: 0;
		top: 0;
		width: 1200px;
		height: 740px;
		transform-origin: 0 0;
	}
	.rig {
		position: absolute;
		left: 30px;
		top: 140px;
		width: 1140px;
		height: 600px;
	}
	.plate {
		position: absolute;
		left: -30px;
		top: 470px;
		width: 1100px;
		height: 46px;
		border-radius: 6px;
		background-color: #171717;
		background-image: repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.05) 0 1px, transparent 1px 3px);
		border-top: 2px solid #343434;
		box-shadow: 0 14px 0.6px var(--accent);
	}
	.cables {
		position: absolute;
		left: 0;
		top: -130px;
		overflow: visible;
		fill: none;
		stroke-width: 6;
		stroke-linecap: round;
	}
	.pi > * {
		position: absolute;
	}
	.usb {
		left: -22px;
		width: 64px;
		border-radius: 3px;
		background: linear-gradient(180deg, #cfd2d4, #f4f5f5 40%, #9ea2a5);
	}
	.usb i {
		position: absolute;
		left: 8px;
		width: 36px;
		height: 10px;
		background: #2a5bd7;
	}
	.u1 {
		top: 52px;
		height: 44px;
	}
	.u1 i:first-child {
		top: 8px;
	}
	.u1 i:last-child {
		top: 25px;
	}
	.u2 {
		top: 98px;
		height: 42px;
	}
	.u2 i {
		left: 10px;
		top: 10px;
		width: 32px;
		height: 22px;
		background: #2b2b2b;
	}
	.pcb {
		left: 10px;
		top: 96px;
		width: 382px;
		height: 44px;
		background: #1c5a34;
		border: 2px solid #0f3a20;
		box-shadow: inset 0 2px 0.6px rgba(255, 255, 255, 0.12);
	}
	.pcb i {
		position: absolute;
	}
	.chip {
		left: 60px;
		top: 10px;
		width: 46px;
		height: 24px;
		background: #2b2b2b;
	}
	.gold {
		left: 116px;
		top: 14px;
		width: 24px;
		height: 16px;
		background: #c9a54a;
	}
	.pins {
		left: 150px;
		top: 82px;
		display: flex;
		gap: 2px;
	}
	.pins span {
		width: 9px;
		height: 16px;
		background: #141414;
		border-top: 3px solid #c9a54a;
	}
	.hat {
		left: 10px;
		top: 142px;
		width: 382px;
		height: 30px;
		padding-left: 12px;
		display: flex;
		align-items: center;
		background: #1b1f2a;
		border: 2px solid #0d1017;
		font-size: 10px;
		color: #e9e9e9;
		letter-spacing: 0.1em;
	}
	.hat.lo {
		top: 438px;
		height: 32px;
	}
	.rail {
		top: 150px;
		width: 9px;
		height: 300px;
		background: linear-gradient(90deg, #8a6a1c, #f3d681 45%, #b08a2c 70%, #6e5214);
	}
	.r1 {
		left: 14px;
	}
	.r2 {
		left: 379px;
	}
	.cell {
		left: 34px;
		width: 332px;
		height: 82px;
		border-radius: 10px;
		background: linear-gradient(180deg, #2f6b18 0%, #9fe060 26%, #b9f07a 36%, #7cc548 62%, #2f6b18 100%);
		box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.25);
	}
	.cell i {
		position: absolute;
		left: -8px;
		top: 22px;
		width: 12px;
		height: 38px;
		border-radius: 4px;
		background: linear-gradient(180deg, #888, #eee 40%, #999);
	}
	.cell b {
		position: absolute;
		left: 30px;
		top: 18px;
		font-size: 17px;
		color: #10240a;
		letter-spacing: 0.04em;
	}
	.cell small {
		position: absolute;
		left: 30px;
		top: 44px;
		font-size: 11px;
		color: #1d3a12;
		letter-spacing: 0;
		text-transform: none;
	}
	.rig > .pwr {
		left: 300px;
		top: 146px;
		width: 74px;
		height: 22px;
	}
	.case-d {
		position: absolute;
		left: 420px;
		top: 58px;
		width: 590px;
		height: 412px;
		border-radius: 6px;
		background: #111;
		border: 3px solid #2b2b2b;
		box-shadow: inset 0 2px 0.6px rgba(255, 255, 255, 0.08);
	}
	.notch {
		position: absolute;
		left: 40px;
		top: -3px;
		width: 120px;
		height: 6px;
		background: #050505;
	}
	.case-d .scr {
		position: absolute;
		left: 30px;
		top: 30px;
		width: 528px;
		height: 352px;
	}
	.m1 {
		left: 872px;
		top: 40px;
		width: 90px;
		height: 18px;
		border-bottom: 0;
	}
	.h1 {
		left: 897px;
		top: 22px;
		width: 40px;
		height: 18px;
		background: linear-gradient(90deg, #8d9194, #eef0f1 45%, #9ea2a5);
	}
	.h2 {
		left: 905px;
		top: 12px;
		width: 24px;
		height: 10px;
		background: linear-gradient(90deg, #6f7376, #d9dcdd 45%, #7d8184);
	}
	.rig > .k1 {
		left: 888px;
		top: -46px;
	}
	.l1 {
		left: 960px;
		top: -60px;
	}
	.m2 {
		left: 1010px;
		top: 92px;
		width: 16px;
		height: 82px;
		border-left: 0;
	}
	.v1 {
		left: 1026px;
		top: 113px;
		width: 16px;
		height: 40px;
		background: linear-gradient(180deg, #8d9194, #eef0f1 45%, #9ea2a5);
	}
	.v2 {
		left: 1042px;
		top: 121px;
		width: 10px;
		height: 24px;
		background: linear-gradient(180deg, #6f7376, #d9dcdd 45%, #7d8184);
	}
	.rig > .k2 {
		left: 1052px;
		top: 104px;
	}
	.l2 {
		left: 1050px;
		top: 176px;
	}
	/* X button right of the side knob, centred on its axis */
	.rig > .tb.dx {
		position: absolute;
		left: 1128px;
		top: 111px;
		width: auto;
		padding: 0 7px;
		font-size: 11px;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		/* a black hard shadow vanishes on the dark rig: paper, so it still reads as clickable */
		box-shadow: 3px 3px 0.6px #f5f4ef;
	}
	.rig > .dx:active,
	.rig > .dx.pushed,
	.rig > .dx[aria-disabled='true'] {
		box-shadow: none;
	}
	/* at the scene's right edge: let its tooltip grow inwards */
	.dx[data-tip]::after {
		left: auto;
		right: 0;
		transform: none;
	}
	/* pressed: the knob slides into its shaft */
	.k2.pushed {
		translate: -5px 0;
	}

	/* ═════ mobile layout ═════ */
	.mob {
		display: none;
		max-width: 520px;
	}
	.case-m {
		container-type: inline-size;
		padding: 10px;
		border-radius: 6px;
		background: #111;
		border: 3px solid #2b2b2b;
		box-shadow: inset 0 2px 0.6px rgba(255, 255, 255, 0.08);
	}
	.case-m .scr {
		width: 100%;
		/* the app's 3 : 2 screen plus the 6px bezel */
		aspect-ratio: 492 / 332;
		border-width: 6px;
	}
	.ctl {
		margin-top: 14px;
		padding: 10px 12px 12px;
		background: #1b1f2a;
		border: 2px solid #0d1017;
	}
	.row1 {
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-size: 10px;
		letter-spacing: 0.1em;
		color: #e9e9e9;
	}
	.pwr.pm {
		position: relative;
		width: 76px;
		height: 44px;
		font-size: 12px;
		box-shadow: 3px 3px 0.6px #0a0a0a;
	}
	/* label left, buttons right; each row leaves room above for the cue arrow of its buttons */
	.row2,
	.row3 {
		margin-top: 42px;
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.row2 span,
	.row3 span {
		font-size: 11px;
		color: #e9e9e9;
		letter-spacing: 0.04em;
	}
	.row2 span.off,
	.row3 span.off {
		color: #8a8a8a;
	}
	.tbs {
		flex: none;
		margin-left: auto;
		display: flex;
		gap: 6px;
	}
	/* anchor for the cue arrow (the desktop X button keeps its own absolute position) */
	.mob .tb {
		position: relative;
	}
	.tb {
		width: 44px;
		height: 44px;
		padding: 0;
		border: 2px solid #f5f4ef;
		background: #0a0a0a;
		color: #f5f4ef;
		font-size: 14px;
		cursor: var(--cur-pointer, pointer);
		box-shadow: 3px 3px 0.6px #0a0a0a;
	}
	.tb.x {
		border-color: #0a0a0a;
		background: var(--accent);
		color: #0a0a0a;
		font-size: 15px;
		font-weight: 700;
	}
	/* mobile: the word instead of X, so the button grows with its text */
	.tb.mx {
		width: auto;
		min-width: 44px;
		padding: 0 6px;
		font-size: 11px;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.tb:active,
	.tb.pushed {
		transform: translate(2px, 2px);
		box-shadow: 0 0 0 #0a0a0a;
	}
	/* disabled: flat (no shadow = not clickable), faded, doesn't press in */
	.tb[aria-disabled='true'] {
		cursor: var(--cur-no, not-allowed);
		opacity: 0.35;
		box-shadow: none;
	}
	.tb.x[aria-disabled='true'] {
		background: #6b6b6b;
	}
	.tb[aria-disabled='true']:active {
		transform: none;
	}
	.tb:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 2px;
	}
	.mcell {
		position: relative;
		margin-top: 8px;
		height: 40px;
		padding-left: 20px;
		display: flex;
		align-items: center;
		gap: 12px;
		border-radius: 8px;
		background: linear-gradient(180deg, #2f6b18 0%, #9fe060 26%, #b9f07a 36%, #7cc548 62%, #2f6b18 100%);
		box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.25);
		overflow: hidden;
		white-space: nowrap;
	}
	.mcell i {
		position: absolute;
		left: -2px;
		top: 10px;
		width: 8px;
		height: 20px;
		border-radius: 3px;
		background: linear-gradient(180deg, #888, #eee 40%, #999);
	}
	.mcell b {
		font-size: 13px;
		color: #10240a;
	}
	.mcell small {
		font-size: 10px;
		color: #1d3a12;
		text-transform: none;
		letter-spacing: 0;
	}

	/* tablets held sideways: the drawn build is scaled by the height left for it, not the width, so the
	   whole device panel fits the screen; centred, with the step strip above it */
	@media (hover: none) and (orientation: landscape) and (min-width: 900px) and (max-height: 1050px) {
		.desk {
			max-width: calc((100svh - 180px) * 1200 / 740);
			margin-inline: auto;
		}
		.guide {
			margin-inline: auto;
		}
	}
	/* the step strip names the knobs on the desktop and the buttons on the phone */
	.sm {
		display: none;
	}
	@media (max-width: 999px) {
		.desk,
		.sd {
			display: none;
		}
		/* the stacked device and its step strip stand centred in the panel, not left with empty room to the right */
		.mob {
			display: block;
			margin-inline: auto;
		}
		.guide {
			max-width: 520px;
			margin-inline: auto;
		}
		.sm {
			display: inline;
		}
	}
</style>
