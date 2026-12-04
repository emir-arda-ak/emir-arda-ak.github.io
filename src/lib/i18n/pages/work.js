/** Copy for /work/ (poster wall + tidy list). EN = desktop design, DE = mobile design / faithful translation. */
export default {
	en: {
		title: 'Work',
		label: '01 — WORK · 8 PROJECTS',
		headline: 'The poster wall.',
		toggleMessy: 'Clean up',
		toggleTidy: 'Make a mess',
		viewWall: 'Poster wall shown.',
		viewList: 'List shown.',
		hintHover: 'Hover: peel a corner · Click: tear it off',
		hintTouch: 'Tap: tear a poster off',
		tearCta: 'Tear off →',
		wip: 'WORK IN PROGRESS',
		filterLabel: 'Filter by category',
		filters: { all: 'All', hardware: 'Hardware', web: 'Web', game: 'Game', research: 'Research' },
		count: (n) => (n === 1 ? '1 project shown.' : `${n} projects shown.`),
		listHead: { n: 'No.', title: 'Project', tags: 'Tech', year: 'Year', role: 'Role' },
		perfect: 'Perfectionism: 94%. You’re welcome.',
		items: {
			'emirpi-boy': { tag: 'HARDWARE', text: 'Raspberry Pi wrist computer. Flutter.', tags: 'Flutter · Raspberry Pi', role: 'Solo' },
			'material-array': { tag: 'WEB · 3D', text: 'IMP Bautest AG. Three.js + SvelteKit.', tags: 'Three.js · SvelteKit', role: 'Team of 7' },
			digikick: { tag: 'ANALOG · RESEARCH', text: 'A notebook that explains smartphones.', tags: 'Analog · Field research', role: 'Duo' },
			chessica: { tag: 'ROBOTICS · HRI', text: 'Chess robot that teaches openings. Say “Help”.', tags: 'Python · Voice', role: 'Team of 3' },
			linkedindigestion: { tag: 'WEB · CLAUDE API', text: 'Translates LinkedIn posts into honest sentences.', tags: 'JavaScript · Claude API', role: 'Solo' },
			bewerbmich: { tag: 'MASTER THESIS', text: 'Designing for Job Seekers Left Behind by Digital Complexity', tags: 'Master thesis', role: 'Solo' },
			'kampf-um-granada': { tag: 'GAME · UNITY', text: 'The board game, moved to al-Andalus, 10th century.', tags: 'Unity · C#', role: 'Duo' },
			'tells-armory': { tag: 'WEB · ODOO', text: 'Website and webshop for a Swiss retailer. Built in Odoo.', tags: 'Odoo · Webshop', role: 'Duo' }
		}
	},
	de: {
		title: 'Projekte',
		label: '01 — 8 PROJEKTE',
		headline: 'Die Plakat­wand.',
		toggleMessy: 'Aufräumen',
		toggleTidy: 'Zur Plakatwand',
		viewWall: 'Die Projekte sind jetzt als Plakate zu sehen.',
		viewList: 'Die Projekte stehen jetzt in einer Liste.',
		hintHover: 'Fahre mit der Maus übers Plakat: Die Ecke hebt sich. Ein Klick öffnet das Projekt.',
		hintTouch: 'Tippe aufs Plakat, um das Projekt zu öffnen.',
		tearCta: 'Plakat abreissen →',
		wip: 'IN ARBEIT',
		filterLabel: 'Projekte nach Kategorie filtern',
		filters: { all: 'Alle', hardware: 'Hardware', web: 'Web', game: 'Spiele', research: 'Forschung' },
		count: (n) => (n === 0 ? 'Keine passenden Projekte.' : n === 1 ? '1 passendes Projekt.' : `${n} passende Projekte.`),
		listHead: { n: 'Nr.', title: 'Projekt', tags: 'Technik', year: 'Jahr', role: 'Rolle' },
		perfect: 'Perfektionismus: 94 %. Gern geschehen.',
		items: {
			'emirpi-boy': { tag: 'HARDWARE', text: 'Ein Computer fürs Handgelenk, gebaut mit Raspberry Pi und Flutter.', tags: 'Flutter · Raspberry Pi', role: 'Einzelprojekt' },
			'material-array': { tag: 'WEB · 3D', text: 'Baustoffproben als interaktive 3D-Würfel für die IMP Bautest AG.', tags: 'Three.js · SvelteKit', role: 'Team zu siebt' },
			digikick: { tag: 'ANALOG · FORSCHUNG', text: 'Ein Heft, mit dem Menschen ihr Smartphone im eigenen Tempo kennenlernen.', tags: 'Analog · Feldforschung', role: 'Zu zweit' },
			chessica: { tag: 'ROBOTIK · HRI', text: 'Dieser Roboter bringt dir Schacheröffnungen bei. Für einen Tipp sag «Help».', tags: 'Python · Sprachsteuerung', role: 'Team zu dritt' },
			linkedindigestion: { tag: 'WEB · CLAUDE API', text: 'Übersetzt LinkedIn-Posts aus dem Businessjargon in Klartext.', tags: 'JavaScript · Claude API', role: 'Einzelprojekt' },
			bewerbmich: { tag: 'MASTERARBEIT', text: 'Ein Prototyp, der das Schreiben von Bewerbungen in der Schweiz vereinfacht.', tags: 'Masterarbeit', role: 'Einzelprojekt' },
			'kampf-um-granada': { tag: 'SPIEL · UNITY', text: '«Eile mit Weile» als digitales Brettspiel im al-Andalus des 10. und 11. Jahrhunderts.', tags: 'Unity · C#', role: 'Zu zweit' },
			'tells-armory': { tag: 'WEB · ODOO', text: 'Website und Onlineshop für einen Schweizer Händler, umgesetzt mit Odoo.', tags: 'Odoo · Onlineshop', role: 'Zu zweit' }
		}
	}
};
