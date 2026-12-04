export default {
	meta: {
		title: 'Emir Ak – Software engineer who can’t leave design alone',
		description: 'Portfolio of Emir Ak: software engineer with a background in Human-Computer Interaction Design and Digital Ideation.'
	},
	a11y: { skip: 'Skip to content', home: 'AK logo, back to home', language: 'Language', menuOpen: 'Open menu', menuClose: 'Close menu', mainNav: 'Main navigation' },
	caseNav: { nav: 'Sections', open: 'Sections: {n} of {total}', close: 'Close sections', go: 'Go to {s}' },
	// the home page's section index (CaseNav), in page order
	homeNav: ['Start', 'About', 'Work', 'Tools', 'Career and hobbies', 'Contact'],
	nav: { home: 'Home', work: 'Work', career: 'Career', manual: 'Manual', hobbies: 'Hobbies' },
	navSub: { home: 'ABOUT · HIGHLIGHTS', work: 'POSTER WALL · 8', career: 'DEPARTURE BOARD', manual: 'OPERATING MANUAL', hobbies: '8 MINI-GAMES' },
	navMobile: { where: 'WHERE TO?', here: 'YOU ARE: ', intro: 'Introvert on board.', intro2: 'Please write, don’t call.' },
	eject: 'Eject {g}: back to the normal look',
	ticketCta: 'Get a ticket',
	// the taped-up speaker next to the bulb (mute for the whole visit, not stored)
	sound: { mute: 'Tape up the speaker (mute)', unmute: 'Rip the tape off (sound on)', noteOff: 'Fine. Silence.', noteOn: 'Back on air.' },
	light: { off: 'Switch off the lights', on: 'Screw in a new bulb', curtainOff: 'Oops. Lights out.', curtainOn: 'Let there be light.' },
	hero: {
		line: 'Software engineer who can’t leave design alone.',
		// one dry line per 62° turn of the logo knob (cycles after the sixth)
		lines: [
			'62°. Exactly. Not 61.',
			'Perfectionism: 94 %. The knob noticed.',
			'Introvert. Turning knobs beats small talk.',
			'Motivation: 47 %. Still turning.',
			'INTJ-A. Architect. Of this knob, at least.',
			'A full turn is 360°. Six clicks make 372°. It bugs me too.'
		],
		knob: 'AK logo, a rotary knob. Turned to {a} degrees.',
		// the green index mark spins the knob like a wheel of fortune
		spin: 'Spin the knob',
		spinLine: 'Spinning. Please hold.',
		// what the spin pays out (EmirPoints)
		points: {
			jackpot: 'Jackpot',
			jackpotLine: 'Jackpot. 6200 EmirPoints. Worth exactly nothing.'
		},
		hint: 'Turn the logo: click or drag.',
		hintTouch: 'Turn the logo: tap, or hold and drag.',
		// the fact row at the bottom of the first screen
		facts: [
			{ k: 'Now', v: 'Research associate' },
			{ k: 'Studying', v: 'MA Digital Ideation, HSLU' },
			{ k: 'Before', v: 'BSc Computer Science' },
			{ k: 'Based in', v: 'Zug' }
		],
		cta: 'See the work',
		// the quiet second way, next to the CTA: scrolls down to About
		scrollCue: 'or first: who built this',
		scroll: 'Scroll'
	},
	about: {
		title: 'About',
		photoAlt: 'Emir Ak, chin on his fist, looking slightly sceptical',
		manualLabel: 'MANUAL',
		manualModel: 'MODEL EMIR AK · INTJ-A',
		manualTitle: 'Operating<br>manual.',
		manualSub: 'How to deal with Emir.',
		manualCta: 'Flip through it →',
		lead: 'Introvert, perfectionist, pretty serious.',
		sticker: 'This website is not.',
		intro: 'I’m a software engineer with a background in Human-Computer Interaction Design and Digital Ideation. It started with an apprenticeship in software development at Siemens, then came computer science and a few years of building websites and software for Swiss clients. Today I’m doing a master’s in Digital Ideation at HSLU and work as a research associate. I write the code, then I figure out how to make it fun, not a tax form with borders.',
		blocks: [
			{ k: 'IN PERSON', note: 'INTJ-A', html: 'Quiet at first, curious all the time. I grew up with technology and never lost the fascination. I’d rather think something through properly than say it fast, and my perfectionism makes sure nothing leaves my desk half-done. <a href="/hobbies/">Off the clock</a>: books, chess, the gym and one keyboard build too many.' },
			{ k: 'WHERE I WORK', html: '<strong>I work at the intersection of technology, design and human interaction.</strong> What interests me most is how digital systems shape our behaviour, our decisions and our everyday lives.' },
			{ k: 'NOT ENOUGH', html: 'I like working where technical implementation meets conceptual thinking. It’s not enough for me that something <s>works</s> or <s>looks good</s>. I want to understand why it works, who it works for, and what a design does to the people who use it. And it has to be fun. Software that works but bores people is only half done. Exhibit A: this website.' },
			// the question in three parts: what everyone does, the hinge, what I care about (the lime plate)
			{ k: 'WHAT DRIVES ME', quote: true, a: 'How can we not only design technology better,', join: 'but also', b: 'use it more consciously?' },
			{ k: 'HOW I LEARN', html: 'I learn best by trying, building and iterating, from the first sketch to a working prototype. I’d rather have a clear problem and a concrete question than an abstract brief.' }
		],
		faceAlt: 'Illustrated portrait of Emir Ak',
		twoAnd: 'AND',
		techLabel: 'TECHNICAL BACKGROUND',
		techTitle: 'I build\u00a0it.',
		techText: 'My technical background lets me build my ideas myself.',
		designLabel: 'DESIGN BACKGROUND',
		designTitle: 'I question\u00a0it.',
		designText: 'A critical view of technology: I question conventions, look for other ways to solve things, and I’m especially drawn to the things that have become so normal that we hardly question them anymore.'
	},
	posters: {
		title: 'Selected work',
		note: 'Three of eight projects. Pick one and it comes off the wall.',
		tear: 'Tear off →',
		wall: 'See all eight projects',
		items: {
			'emirpi-boy': { tag: 'HARDWARE · FLUTTER', title: 'EmirPi-<br>Boy', text: 'A wearable wrist computer built on a Raspberry Pi.' },
			'material-array': { tag: 'WEB · 3D · SVELTEKIT', title: 'Material<br>Array', text: 'Tested material samples, rescued from the basement as 3D cubes. For IMP Bautest AG.' },
			digikick: { tag: 'ANALOG · RESEARCH', title: 'Digi-<br>Kick', text: 'A notebook that helps people figure out their smartphone, at their own pace.' }
		}
	},
	tools: {
		title: 'Tools and methods',
		text: 'One sticker per tool I actually use. Hover one to see where.',
		textTouch: 'One sticker per tool I actually use. Tap one to see where.',
		usedIn: 'USED IN →',
		idle: 'Hover a sticker.',
		idleTouch: 'Tap a sticker.',
		legendTools: 'TOOLS',
		legendMethods: 'METHODS',
		warranty: 'WARRANTY: VOID',
		usedInLabel: 'used in',
		switchLabel: 'Perfectionist mode',
		crooked: 'CROOKED',
		straight: 'STRAIGHT',
		names: { 'Stakeholder map': 'Stakeholder map', 'Service blueprint': 'Service blueprint', 'User research': 'User research', Prototyping: 'Prototyping' },
		places: { 'Freelance client sites': 'Freelance client sites' }
	},
	more: {
		title: 'Career and hobbies',
		side: 'Same person, different pages.',
		careerLabel: 'CAREER · STATION ZUG',
		careerTitle: 'Departures.',
		cols: ['DEPARTS', 'ARRIVES', 'DESTINATION', 'PL.'],
		rows: [
			['2026', 'NOW', 'RESEARCH ASSOCIATE', '2'],
			['2025', '2027', 'MA DIGITAL IDEATION', '2'],
			['2020', '2025', 'BSC COMPUTER SCIENCE', '2'],
			['????', '????', 'NEXT STOP: YOU?', '6']
		],
		careerCta: 'See all trains →',
		hobbiesLabel: 'HOBBIES',
		move: 'Your move.',
		/** macropad: one key per hobby. key = keycap legend (short), name + line = the little screen */
		padIdle: '8 MINI-GAMES. PICK A KEY.',
		padPlay: 'PLAY',
		padPlayLabel: 'Play all 8 hobbies',
		padKeys: [
			{ id: 'books', key: 'BOOKS', name: 'BOOKS', line: 'PULL ONE OFF THE SHELF' },
			{ id: 'chess', key: 'CHESS', name: 'CHESS', line: 'MATE IN 2. CAN YOU?' },
			{ id: 'strength', key: 'LIFT', name: 'STRENGTH', line: 'HOLD TO LIFT' },
			{ id: 'pc-building', key: 'PC', name: 'PC BUILDING', line: 'ASSEMBLE THE RIG' },
			{ id: 'keyboards', key: 'KEYS', name: 'KEYBOARDS', line: 'DEFINITELY THE LAST ONE' },
			{ id: 'football', key: 'BALL', name: 'FOOTBALL', line: 'TAKE THE PENALTY' },
			{ id: 'series-films', key: 'TV', name: 'SERIES & FILMS', line: 'ZAP THE CHANNELS' },
			{ id: 'games', key: 'GAMES', name: 'GAMES', line: 'PICK ONE, THE SITE FOLLOWS' }
		]
	},
	nextStop: {
		label: 'PLATFORM 6 · QUIET CAR · DEPARTS WHEN YOU WRITE',
		title: 'Next stop:<br>you?',
		text: 'Not hiring, not selling. Just nice to meet people who build things.',
		mono: 'Introvert on board. Please write, don’t call.<br>I’ll let it ring and write you back.',
		platform: 'PLATFORM',
		departs: 'DEPARTS',
		when: 'WHEN YOU WRITE',
		strip: 'Introvert on board. Please write, don’t call. I’ll let it ring and write you back.',
		lead: 'ZUG ⇄ ANYWHERE',
		trainLabel: 'Ways to reach Emir',
		cars: {
			linkedin: { cls: '2', name: 'LINKEDIN', note: 'For the professional small talk.' },
			github: { cls: '2', name: 'GITHUB', note: 'The code behind the posters.' },
			quiet: { name: 'QUIET CAR', note: 'No calls. Text works.' }
		}
	},
	ticket: {
		// the quiet car on the start page and the stamp on the ticket (the rest went with the old TicketCard)
		phone: 'PHONE',
		stamp: 'VALIDATED!'
	},
	receipt: {
		dialog: 'Contact ticket',
		machine: 'TICKET PRINTER',
		statusWorking: 'PROCESSING YOUR REQUEST',
		statusPrinting: 'PRINTING YOUR TICKET',
		statusDone: 'DONE. HAVE A NICE TRIP.',
		screenTop: 'TO PAY',
		screenPrinting: 'PRINTING',
		screenReady: 'READY',
		screenSub: 'NETWORKING · 1ST CLASS',
		head: 'EMIR AK',
		route: 'ZUG ⇄ ANYWHERE',
		no: 'TICKET NO.',
		items: [
			['1 × CONVERSATION', '0.00'],
			['1 × COFFEE (OPTIONAL)', '0.00'],
			['SMALL TALK', 'NOT INCL.'],
			['PHONE CALL', 'SOLD OUT']
		],
		total: 'TOTAL CHF',
		paid: 'PAID WITH',
		paidWith: 'CURIOSITY',
		contact: 'HOW TO BOARD',
		boardHint: 'LINKEDIN IS THE WAY IN',
		valid: 'VALID: FOREVER',
		thanks: 'NO SPAM. NO SALES PITCH.',
		again: '↻ Print again',
		close: '✕ Close',
		boarded: 'LINKEDIN OPENED. BOARDING WHENEVER YOU WRITE.'
	},
	/* full-screen image viewer on case studies (components/case/Lightbox.svelte) */
	viewer: { dialog: 'Image viewer', open: 'Open image large', close: '✕ Close', prev: 'Previous image', next: 'Next image' },
	footer: { copy: '© 2026 Emir Ak', made: 'Made in Zug with too much coffee' },
	stub: {
		label: 'UNDER CONSTRUCTION',
		title: 'Platform under construction.',
		text: 'This page arrives in the next build round. The design is done; the code is still on the way.',
		back: 'Back to the start'
	},
	notFound: {
		hold: 'Hold to evacuate',
		holdHint: 'Hold the button (or Space).',
		abort: 'Let go too early. Panic is not a procedure.',
		done: 'Evacuated. Departure in {n} …',
		stay: 'Stay in the bunker',
		stayed: 'Fine. Bunker it is.',
		walk: 'Or walk:',
		train: 'TRAIN',
		statusLabel: 'STATUS',
		status: 'CANCELLED',
		title: 'This train is cancelled.',
		body: 'Nothing here. Like a civil protection bunker on a Saturday.',
		cta: 'Back to home',
		error: 'Error 404'
	}
};
