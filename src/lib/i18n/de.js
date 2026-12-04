export default {
	meta: {
		title: 'Emir Ak – Software Engineer mit einem Faible für Design',
		description: 'Portfolio von Emir Ak: Software Engineer mit Hintergrund in Human-Computer Interaction Design und Digital Ideation.'
	},
	a11y: { skip: 'Zum Inhalt springen', home: 'AK Logo, zur Startseite', language: 'Sprache', menuOpen: 'Menü öffnen', menuClose: 'Menü schliessen', mainNav: 'Hauptnavigation' },
	caseNav: { nav: 'Abschnitte', open: 'Abschnitte: {n} von {total}', close: 'Abschnitte schliessen', go: 'Zu {s}' },
	// the home page's section index (CaseNav), in page order
	homeNav: ['Start', 'Über mich', 'Projekte', 'Tools', 'Laufbahn und Hobbys', 'Kontakt'],
	nav: { home: 'Home', work: 'Projekte', career: 'Laufbahn', manual: 'Handbuch', hobbies: 'Hobbys' },
	navSub: { home: 'ÜBER MICH · HIGHLIGHTS', work: 'PLAKATWAND · 8', career: 'ABFAHRTSTAFEL', manual: 'BEDIENUNGSANLEITUNG', hobbies: '8 MINI-GAMES' },
	navMobile: { where: 'WOHIN?', here: 'DU BIST: ', intro: 'Introvertierter an Bord.', intro2: 'Bitte schreiben, nicht anrufen.' },
	eject: '{g} auswerfen: zurück zum normalen Look',
	ticketCta: 'Billett lösen',
	sound: { mute: 'Lautsprecher zukleben (stumm)', unmute: 'Klebeband abreissen (Ton an)', noteOff: 'Gut. Ruhe.', noteOn: 'Wieder auf Sendung.' },
	light: { off: 'Licht ausschalten', on: 'Neue Glühbirne eindrehen', curtainOff: 'Hoppla. Licht aus.', curtainOn: 'Es werde Licht.' },
	hero: {
		line: 'Software Engineer mit einem Faible für Design.',
		lines: [
			'62°. Genau. Nicht 61.',
			'Perfektionismus: 94 %. Merkt man dem Knopf an.',
			'Introvertiert. Lieber Knöpfe drehen als Smalltalk.',
			'Motivation: 47 %. Der Knopf dreht trotzdem.',
			'INTJ-A. Architekt. Zumindest von diesem Knopf.',
			'Eine Runde sind 360°. Sechs Klicks machen 372°. Stört mich auch.'
		],
		knob: 'AK-Logo als Drehknopf. Aktuelle Stellung: {a} Grad.',
		spin: 'Knopf drehen lassen',
		spinLine: 'Der Knopf dreht. Bitte warten.',
		points: {
			jackpot: 'Jackpot',
			jackpotLine: 'Jackpot. 6200 EmirPoints. Exakt nichts wert.'
		},
		hint: 'Dreh am Logo: klicken oder ziehen.',
		hintTouch: 'Dreh am Logo: antippen oder halten und ziehen.',
		facts: [
			{ k: 'Jetzt', v: 'Wissenschaftlicher Mitarbeiter' },
			{ k: 'Studium', v: 'MA Digital Ideation, HSLU' },
			{ k: 'Davor', v: 'BSc Informatik' },
			{ k: 'Ort', v: 'Zug' }
		],
		cta: 'Zu den Projekten',
		scrollCue: 'oder erst mal: Wer steckt dahinter?',
		scroll: 'Scrollen'
	},
	about: {
		title: 'Über mich',
		photoAlt: 'Emir Ak stützt das Kinn auf die Faust und schaut leicht skeptisch',
		manualLabel: 'HANDBUCH',
		manualModel: 'MODELL EMIR AK · INTJ-A',
		manualTitle: 'Bedienungs-<br>anleitung.',
		manualSub: 'So kommst du mit mir klar.',
		manualCta: 'Durchblättern →',
		lead: 'Introvertiert. Perfektionistisch. Meistens ernst.',
		sticker: 'Diese Website eher nicht.',
		intro: 'Ich bin Software Engineer mit einem Hintergrund in Human-Computer Interaction Design und Digital Ideation. Angefangen habe ich mit einer Lehre in der Softwareentwicklung bei Siemens. Danach folgten ein Informatikstudium und mehrere Jahre, in denen ich Websites und Software für Schweizer Kunden entwickelt habe. Heute studiere ich Digital Ideation im Master an der HSLU und arbeite als wissenschaftlicher Mitarbeiter. Ich schreibe den Code und kümmere mich darum, dass die Software auch Spass macht. Schliesslich soll sie sich nicht wie eine Steuererklärung anfühlen.',
		blocks: [
			{ k: 'SO TICKE ICH', note: 'INTJ-A', html: 'Anfangs bin ich eher still, neugierig aber immer. Technik begleitet mich seit meiner Kindheit und fasziniert mich bis heute. Ich denke lieber gründlich nach, bevor ich etwas sage. Und mein Perfektionismus sorgt dafür, dass ich nichts halbfertig abgebe. <a href="/hobbies/">Nach Feierabend</a>: Bücher, Schach, Fitnessstudio und eine selbstgebaute Tastatur zu viel.' },
			{ k: 'WAS MICH BESCHÄFTIGT', html: '<strong>In meiner Arbeit verbinde ich Technik, Design und die Frage, wie Menschen mit digitalen Systemen umgehen.</strong> Besonders interessiert mich, wie diese Systeme unser Verhalten, unsere Entscheidungen und unseren Alltag beeinflussen.' },
			{ k: 'MEIN ANSPRUCH', html: 'Ich entwickle gerne Konzepte und setze sie selbst um. Dass eine Anwendung <s>funktioniert</s> oder <s>gut aussieht</s>, reicht mir nicht. Ich will verstehen, warum sie funktioniert, wem sie hilft und wie ihre Gestaltung die Menschen beeinflusst, die sie nutzen. Spass machen soll sie auch. Software, die funktioniert, aber langweilt, ist für mich erst halb fertig. Beweisstück A: diese Website.' },
			// the question in three parts: what everyone does, the hinge, what I care about (the lime plate)
			{ k: 'WAS MICH ANTREIBT', quote: true, a: 'Wie können wir Technik besser gestalten', join: 'und gleichzeitig', b: 'bewusster mit ihr umgehen?' },
			{ k: 'WIE ICH LERNE', html: 'Am besten lerne ich, indem ich etwas ausprobiere, baue und Schritt für Schritt verbessere – von der ersten Skizze bis zum funktionierenden Prototyp. Dafür brauche ich ein greifbares Problem und eine konkrete Frage. Damit kann ich mehr anfangen als mit einer abstrakten Aufgabenstellung.' }
		],
		faceAlt: 'Illustriertes Porträt von Emir Ak',
		twoAnd: 'UND',
		techLabel: 'SOFTWAREENTWICKLUNG',
		techTitle: 'Ich entwickle.',
		techText: 'Mit meinem technischen Wissen kann ich aus eigenen Ideen funktionierende Anwendungen machen.',
		designLabel: 'DESIGN',
		designTitle: 'Ich hinterfrage.',
		designText: 'Ich nehme Technik nicht einfach als gegeben hin. Ich hinterfrage Gewohntes und suche nach anderen Lösungen. Besonders interessieren mich Dinge, die im Alltag so selbstverständlich wirken, dass kaum noch jemand nach dem Warum fragt.'
	},
	posters: {
		title: 'Ausgewählte Projekte',
		note: 'Drei von acht Projekten. Wähl eins aus, und das Plakat kommt von der Wand.',
		tear: 'Abreissen →',
		wall: 'Alle acht Projekte ansehen',
		items: {
			'emirpi-boy': { tag: 'HARDWARE · FLUTTER', title: 'EmirPi-<br>Boy', text: 'Ein Computer fürs Handgelenk, gebaut mit einem Raspberry Pi.' },
			'material-array': { tag: 'WEB · 3D · SVELTEKIT', title: 'Material<br>Array', text: 'Geprüfte Materialproben, aus dem Keller ins Web geholt – als 3D-Würfel für die IMP Bautest AG.' },
			digikick: { tag: 'ANALOG · FORSCHUNG', title: 'Digi-<br>Kick', text: 'Ein Heft, mit dem Menschen ihr Smartphone Schritt für Schritt kennenlernen – im eigenen Tempo.' }
		}
	},
	tools: {
		title: 'Tools und Methoden',
		text: 'Jeder Sticker steht für ein Tool, mit dem ich arbeite. Fahre mit der Maus darüber, um die passenden Projekte zu sehen.',
		textTouch: 'Jeder Sticker steht für ein Tool, mit dem ich arbeite. Tippe ihn an, um die passenden Projekte zu sehen.',
		usedIn: 'EINGESETZT IN →',
		idle: 'Mit der Maus über einen Sticker fahren.',
		idleTouch: 'Tippe einen Sticker an.',
		legendTools: 'TOOLS',
		legendMethods: 'METHODEN',
		warranty: 'GARANTIE: ERLOSCHEN',
		usedInLabel: 'eingesetzt in',
		switchLabel: 'Perfektionisten-Modus',
		crooked: 'SCHIEF',
		straight: 'GERADE',
		names: { 'Stakeholder map': 'Stakeholder Map', 'Service blueprint': 'Service Blueprint', 'User research': 'User Research', Prototyping: 'Prototyping' },
		places: { 'Freelance client sites': 'Kundenwebsites aus Freelance-Projekten' }
	},
	more: {
		title: 'Laufbahn und Hobbys',
		side: 'Dieselbe Person, andere Seiten.',
		careerLabel: 'LAUFBAHN · BAHNHOF ZUG',
		careerTitle: 'Abfahrten.',
		cols: ['AB', 'AN', 'ZIEL', 'GL.'],
		rows: [
			['2026', 'JETZT', 'WISS. MITARBEITER', '2'],
			['2025', '2027', 'MA DIGITAL IDEATION', '2'],
			['2020', '2025', 'BSC INFORMATIK', '2'],
			['????', '????', 'NÄCHSTER HALT: DU?', '6']
		],
		careerCta: 'Alle Stationen ansehen →',
		hobbiesLabel: 'HOBBYS',
		move: 'Du bist am Zug.',
		padIdle: '8 MINI-GAMES. TASTE WÄHLEN.',
		padPlay: 'LOS',
		padPlayLabel: 'Alle 8 Hobbys spielerisch entdecken',
		padKeys: [
			{ id: 'books', key: 'BÜCHER', name: 'BÜCHER', line: 'ZIEH EIN BUCH AUS DEM REGAL' },
			{ id: 'chess', key: 'SCHACH', name: 'SCHACH', line: 'MATT IN 2. SCHAFFST DU’S?' },
			{ id: 'strength', key: 'HANTEL', name: 'KRAFTTRAINING', line: 'GEDRÜCKT HALTEN ZUM HEBEN' },
			{ id: 'pc-building', key: 'PC', name: 'PC BAUEN', line: 'BAU DEN PC ZUSAMMEN' },
			{ id: 'keyboards', key: 'TASTEN', name: 'TASTATUREN', line: 'DEFINITIV DIE LETZTE' },
			{ id: 'football', key: 'BALL', name: 'FUSSBALL', line: 'SCHIESS DEN PENALTY' },
			{ id: 'series-films', key: 'TV', name: 'SERIEN & FILME', line: 'ZAPPEN' },
			{ id: 'games', key: 'GAMES', name: 'GAMES', line: 'WÄHLE EIN SPIEL. DIE SEITE PASST SICH AN.' }
		]
	},
	nextStop: {
		label: 'GLEIS 6 · RUHEABTEIL · ABFAHRT, SOBALD DU SCHREIBST',
		title: 'Nächster Halt:<br>du?',
		text: 'Ich habe keine Stelle zu vergeben und nichts zu verkaufen. Ich lerne einfach gerne Menschen kennen, die selbst etwas entwickeln.',
		mono: 'Introvertierter an Bord. Schreib mir lieber, statt anzurufen.<br>Ich lasse es sowieso klingeln und schreibe zurück.',
		platform: 'GLEIS',
		departs: 'ABFAHRT',
		when: 'SOBALD DU SCHREIBST',
		strip: 'Introvertierter an Bord. Schreib mir lieber, statt anzurufen. Ich lasse es sowieso klingeln und schreibe zurück.',
		lead: 'ZUG ⇄ ÜBERALL',
		trainLabel: 'So erreichst du Emir',
		cars: {
			linkedin: { cls: '2', name: 'LINKEDIN', note: 'Für beruflichen Smalltalk.' },
			github: { cls: '2', name: 'GITHUB', note: 'Der Code hinter den Plakaten.' },
			quiet: { name: 'RUHEWAGEN', note: 'Bitte schreiben statt anrufen.' }
		}
	},
	ticket: {
		// the quiet car on the start page and the stamp on the ticket (the rest went with the old TicketCard)
		phone: 'TELEFON',
		stamp: 'ENTWERTET!'
	},
	receipt: {
		dialog: 'Kontakt-Billett',
		machine: 'BILLETTDRUCKER',
		statusWorking: 'ANFRAGE WIRD VERARBEITET',
		statusPrinting: 'BILLETT WIRD GEDRUCKT',
		statusDone: 'FERTIG. GUTE REISE.',
		screenTop: 'ZU BEZAHLEN',
		screenPrinting: 'DRUCKT',
		screenReady: 'BEREIT',
		screenSub: 'NETZWERKEN · 1. KLASSE',
		head: 'EMIR AK',
		route: 'ZUG ⇄ ÜBERALL',
		no: 'BILLETT NR.',
		items: [
			['1 × GESPRÄCH', '0.00'],
			['1 × KAFFEE (OPTIONAL)', '0.00'],
			['SMALL TALK', 'NICHT INKL.'],
			['TELEFONAT', 'AUSVERKAUFT']
		],
		total: 'TOTAL CHF',
		paid: 'BEZAHLT MIT',
		paidWith: 'NEUGIER',
		contact: 'SO STEIGST DU EIN',
		boardHint: 'EINSTIEG ÜBER LINKEDIN',
		valid: 'GÜLTIG: FÜR IMMER',
		thanks: 'KEIN SPAM. KEIN VERKAUFSGESPRÄCH.',
		again: '↻ Nochmals drucken',
		close: '✕ Schliessen',
		boarded: 'LINKEDIN IST OFFEN. SCHREIB MIR, WENN DU MAGST.'
	},
	/* Vollbild-Ansicht für Bilder auf den Case Studies (components/case/Lightbox.svelte) */
	viewer: { dialog: 'Bildansicht', open: 'Bild gross öffnen', close: '✕ Schliessen', prev: 'Vorheriges Bild', next: 'Nächstes Bild' },
	footer: { copy: '© 2026 Emir Ak', made: 'Gemacht in Zug mit zu viel Kaffee' },
	stub: {
		label: 'IM BAU',
		title: 'Gleis im Umbau.',
		text: 'Diese Seite kommt in der nächsten Bauetappe. Das Design steht, der Code ist unterwegs.',
		back: 'Zurück zum Start'
	},
	notFound: {
		hold: 'Evakuieren',
		holdHint: 'Halte den Knopf bis 100 % gedrückt. Mit der Leertaste oder Enter geht’s auch.',
		abort: 'Zu früh losgelassen. Panik steht nicht im Ablaufplan.',
		done: 'Evakuiert. Abfahrt zur Startseite in {n} s …',
		stay: 'Im Bunker bleiben',
		stayed: 'Gut. Dann bleiben wir im Bunker.',
		walk: 'Zu Fuss geht’s auch.',
		train: 'ZUG',
		statusLabel: 'STATUS',
		status: 'FÄLLT AUS',
		title: 'Dieser Zug fällt aus.',
		body: 'Diese Seite gibt’s nicht. Hier ist es so leer wie im Zivilschutzkeller am Samstag.',
		cta: 'Zurück zur Startseite',
		error: 'Fehler 404'
	}
};
