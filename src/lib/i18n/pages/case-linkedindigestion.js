/** Copy for /work/linkedindigestion/. EN = Case-LinkedIndigestion (desktop design), DE = Case-LinkedIndigestion-Mobile (German copy).
 * The exhibit (post, translation, diagnosis, buzzwords) is the app's English output and stays English in both languages. */

const exhibit = {
	quote: '“Progress happens during the breaks!”',
	out: '“I just discovered that rest is important and want everyone to know I’m very smart for figuring this out. Also, I’m definitely one of those high-performers who works less but achieves more than all you peasants grinding 50 hours a week.”',
	diagnosis: 'Takes a universally known concept (rest is good) and presents it like groundbreaking wisdom while humble-bragging about superior performance.',
	score: 78,
	buzz: [
		['GROWTH', 'Getting slightly better at something, announced like a TED talk.'],
		['OUTPERFORM', 'I’m better than you and needed to slip that in somehow'],
		['FREEDOM AND TRUST', 'My boss doesn’t check when I take a break, and I need you to know.'],
		['REAL PROGRESS', 'Mine. Yours is just busywork.'],
		['TAKES SHAPE', 'Something eventually happened and I’m narrating it.']
	]
};

export default {
	en: {
		meta: 'LinkedIndigestion – Case study',
		brief: {
			label: 'Project details',
			contribution: 'The idea, the prompt and API design, and the interface.',
			workshop: 'WORKSHOP'
		},
		design: {
			zoom: 'Enlarge image',
			shotCaption: 'The app: input left, reality right, Main Character Energy across the top.'
		},
		intro: 'A corporate language detector. Paste a LinkedIn post, hit Digest and read what it actually says.',
		facts: [
			['YEAR', '2026'],
			['MY ROLE', 'Ideation and AI-assisted development'],
			['TECH', 'HTML · CSS · JavaScript · Claude API'],
			['BUILT', 'AI-assisted with Claude']
		],
		team: [{ name: 'Emir Ak', role: 'IDEATION + AI-ASSISTED DEVELOPMENT' }],
		partners: [
			{ name: 'Meeting is the Prototype', role: 'WORKSHOP · GORDAN SAVICIC · HSLU', logo: 'logo-hslu.png', alt: 'HSLU logo' },
			{ name: 'Claude API', role: 'POWERED BY', text: 'API' }
		],
		shot: {
			bar: '127.0.0.1 · LOCAL BUILD',
			alt: 'The LinkedIndigestion app: a pasted LinkedIn post on the left, on the right the translation, a buzzword decoder with OUTPERFORM opened, and a diagnosis; a Main Character Energy bar at 78 percent across the top',
			cap: 'THE APP · INPUT LEFT, REALITY RIGHT, MAIN CHARACTER ENERGY ACROSS THE TOP'
		},
		doesLabel: '01 — WHAT IT DOES',
		doesTitle: 'Synergy, digested.',
		does: [
			['Translation', 'The post rewritten as what it really says. One click copies it.'],
			['Buzzword decoder', 'Every buzzword becomes a chip. Open one and it explains itself in plain words.'],
			['Diagnosis', 'A short verdict on what the post is really doing.'],
			['Main Character Energy', 'A percentage bar across the top of the page.']
		],
		exLabel: '01 — EXHIBIT A',
		exTitle: 'One post, digested.',
		exIn: 'IN · 1,201 CHARACTERS',
		exInRest: '…followed by gym, studying and work, and how rest made the author outperform the people who grind 8–10 hours a day.',
		exOut: 'OUT · TRANSLATION',
		exBuzz: 'BUZZWORD DECODER · CLICK ONE',
		exBuzzTouch: 'BUZZWORD DECODER · TAP ONE',
		exDiag: 'DIAGNOSIS',
		exScore: 'MAIN CHARACTER ENERGY',
		exNote: 'TRANSLATION, DIAGNOSIS, SCORE AND THE OUTPERFORM DEFINITION ARE THE APP’S OUTPUT, UNEDITED · THE OTHER FOUR DEFINITIONS ARE RECONSTRUCTED IN ITS TONE',
		exhibit,
		processLabel: '02 — ROLE & PROCESS',
		processTitle: 'Small app, one clear job.',
		processText: [
			'Built solo during “Meeting is the Prototype”, a workshop by Gordan Savicic at HSLU, where I scaffolded the prototype and iterated on it. Plain HTML, CSS and JavaScript, developed AI-assisted with Claude. The Claude API does the reading.',
			'My part: the idea, the prompt and API design, and the interface. The look borrows from a terminal: monospace labels ending in //, orange corner brackets and a score bar that runs across the whole page. Not affiliated with LinkedIn, built for educational purposes.'
		]
	},
	de: {
		meta: 'LinkedIndigestion – Projektbericht',
		brief: {
			label: 'Projektdetails',
			contribution: 'Von der Idee bis zur Oberfläche: Ich habe den Prompt geschrieben und die Claude API angebunden.',
			workshop: 'WORKSHOP'
		},
		design: {
			zoom: 'Bild vergrössern',
			shotCaption: 'Links der LinkedIn-Post, rechts die Version in Klartext. Oben steht die «Main Character Energy».'
		},
		intro: 'LinkedIn-Post einfügen, auf «Digest» klicken und lesen, was hinter den Floskeln steckt.',
		facts: [
			['JAHR', '2026'],
			['MEINE ROLLE', 'Konzept und Entwicklung mit KI'],
			['TECH', 'HTML · CSS · JavaScript · Claude API'],
			['ENTWICKLUNG', 'Mit Unterstützung von Claude']
		],
		team: [{ name: 'Emir Ak', role: 'KONZEPT UND ENTWICKLUNG MIT KI' }],
		partners: [
			{ name: 'Meeting is the Prototype', role: 'WORKSHOP · GORDAN SAVICIC · HSLU', logo: 'logo-hslu.png', alt: 'Logo der HSLU' },
			{ name: 'Claude API', role: 'KI-ANBINDUNG', text: 'API' }
		],
		shot: {
			bar: '127.0.0.1 · LOKALE VERSION',
			alt: 'Links steht der LinkedIn-Post. Rechts sind die Klartextfassung, die Erklärung zu «OUTPERFORM» und die Diagnose zu sehen. Oben zeigt der Balken für «Main Character Energy» 78 Prozent.',
			cap: 'DIE APP · LINKS DER POST, RECHTS KLARTEXT'
		},
		doesLabel: '01 — WAS DIE APP MACHT',
		doesTitle: 'Synergien in Klartext.',
		does: [
			['Klartext', 'Die App schreibt den Post mit einer Portion Spott um. Die Fassung lässt sich in der App mit einem Klick kopieren.'],
			['Buzzword-Decoder', 'Wähle eines der Schlagwörter aus. Darunter steht, wie die App es in diesem Post versteht.'],
			['Diagnose', 'Die App fasst in einem Satz zusammen, wie sich der Autor im Post inszeniert.'],
			['Main Character Energy', 'Der Balken zeigt, wie sehr sich der Autor aus Sicht der App in den Mittelpunkt stellt.']
		],
		exLabel: '01 — BEWEISSTÜCK A',
		exTitle: 'Was hinter den Floskeln steckt.',
		exIn: 'ORIGINAL · 1’201 ZEICHEN',
		exInRest: 'Danach erzählt der Autor von Fitnessstudio, Studium und Arbeit. Dank seiner Pausen sei er produktiver als Leute, die sich täglich 8–10 Stunden abrackern.',
		exOut: 'DIE FASSUNG DER APP',
		exBuzz: 'BUZZWORD-DECODER · BEGRIFF ANKLICKEN',
		exBuzzTouch: 'BUZZWORD-DECODER · BEGRIFF ANTIPPEN',
		exDiag: 'DIAGNOSE',
		exScore: 'MAIN CHARACTER ENERGY',
		exNote: 'KLARTEXTFASSUNG, DIAGNOSE, PROZENTWERT UND DIE ERKLÄRUNG ZU «OUTPERFORM» STAMMEN UNBEARBEITET AUS DER APP. DIE VIER ÜBRIGEN ERKLÄRUNGEN SIND IN IHREM STIL NACHFORMULIERT.',
		exhibit,
		processLabel: '02 — ENTWICKLUNG',
		processTitle: 'Eine App für Klartext.',
		processText: [
			'Den Prototyp habe ich im HSLU-Workshop «Meeting is the Prototype» von Gordan Savicic allein entwickelt und schrittweise verfeinert. Bei der Umsetzung in HTML, CSS und JavaScript hat mich Claude unterstützt. Die Beiträge analysiert die App über die Claude API.',
			'Die Oberfläche ist an ein Terminal angelehnt. Die Beschriftungen stehen in Monospace und enden mit //. Orange Eckklammern rahmen die Inhalte, der Prozentbalken zieht sich über die ganze Seite. Die App entstand zu Lernzwecken und ist unabhängig von LinkedIn.'
		]
	}
};
