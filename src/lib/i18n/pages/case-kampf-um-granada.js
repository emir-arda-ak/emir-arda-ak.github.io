/** Copy for /work/kampf-um-granada/. EN = Case-EileMitWeile (desktop design), DE = Case-EileMitWeile-Mobile (German copy). */
export default {
	en: {
		meta: 'Kampf um Granada – Case study',
		brief: {
			label: 'Project details',
			contribution: 'The whole game in Unity and C#: one manager per job, and clean code throughout.'
		},
		design: {
			zoom: 'Enlarge image',
			boardCaption: 'The game board of Kampf um Granada.',
			picCaptions: ['Pieces: from colour ring to ornament to portrait token.', 'Unity: one manager per job, an event card in play.'],
			resultTitle: 'Top mark, no regrets.'
		},
		intro: '«Eile mit Weile», moved to Moorish al-Andalus (الأندلس) in its golden age, the 10th and 11th century. Same rules, and along the way players get to know one of the most open cultures of its time.',
		sub: 'EILE MIT WEILE · AL-ANDALUS EDITION · 10TH–11TH CENTURY',
		facts: [
			['YEAR', '2023'],
			['MY ROLE', 'Code'],
			['TECH', 'Unity · C#'],
			['MODULE', 'Game Development · HSLU']
		],
		team: [
			{ name: 'Emir Ak', role: 'CODE' },
			{ name: 'Thomas Bigliel', role: 'CONCEPT & GRAPHICS', photo: 'thomas-bigliel.jpg' }
		],
		partners: [{ name: 'Game Development', role: 'MODULE · HSLU', logo: 'logo-hslu.png', alt: 'HSLU logo' }],
		board: 'Game board of Kampf um Granada: a Ludo board in carved wood and grey stone tiles, a hooded character portrait on the left and four player portraits on the right',
		ideaLabel: '01 — THE IDEA',
		ideaTitle: 'A game that comes home.',
		idea: [
			['New setting', 'Same rules, new world: Thomas Bigliel moved the board, the pieces and the event cards to al-Andalus.'],
			['Back to the roots', 'Its ancestor is the Indian Pachisi. Oriental courts played it on life-size boards with servants as pieces, and the Moors brought it to Europe. Thomas’ version points back to that history.'],
			['Learn by playing', 'Science, art and literature flourished, and Christians, Muslims and Jews lived side by side in relative tolerance. Players get to know that part of Europe’s heritage.']
		],
		processLabel: '02 — ROLE & PROCESS',
		processTitle: 'Code meets craft.',
		pics: [
			{ img: 'pieces.jpg', alt: 'Game pieces in four colours: plain rings, ornamented tokens and tokens with character portraits', cap: 'PIECES · FROM COLOUR RING TO ORNAMENT TO PORTRAIT TOKEN', contain: true },
			{ img: 'unity.jpg', alt: 'Unity editor with the game scene: hierarchy with game, turn, dice, fleet, power-up, card and sound managers, and an event card on the board', cap: 'UNITY · ONE MANAGER PER JOB, EVENT CARD IN PLAY' }
		],
		processText: 'A duo from the Game Development module at HSLU. It was our second Unity project, so we knew exactly how to approach it and planned the time accordingly. Thomas Bigliel came up with the concept and made the graphics, I wrote the game in Unity and C#: one manager per job (game, turns, dice, one fleet per colour, power-ups, event cards, sound) and clean code throughout.',
		resultLabel: '03 — RESULT',
		gradeLabel: 'FINAL GRADE',
		gradeNote: 'TOP MARK ON THE SWISS 1–6 SCALE',
		resultLead: 'Would I do anything differently? No.',
		resultText: 'The concepts from the module did exactly what they should: managers, controllers and clean code kept a four-player board game with power-ups and event cards easy to change until the last day. A rare sentence for a perfectionist.',
		sources: 'Sources on the history: Schmidt-Madsen (2021) · Sturtevant (1961) · Falkener (1892, p. 257) · Bossong (2016).'
	},
	de: {
		meta: 'Kampf um Granada – Projektbericht',
		brief: {
			label: 'Projektdetails',
			contribution: 'Ich habe das Spiel in Unity und C# programmiert und die Spiellogik in klar abgegrenzte Module aufgeteilt.'
		},
		design: {
			zoom: 'Bild vergrössern',
			boardCaption: 'Das Spielbrett von «Kampf um Granada».',
			picCaptions: ['Drei Entwürfe für die Spielfiguren: Farbring, Ornament und Porträt.', 'Die Spielszene im Unity-Editor. Auf dem Brett liegt eine Ereigniskarte.'],
			resultTitle: 'Eine Sechs fürs Brettspiel.'
		},
		intro: '«Eile mit Weile» als digitales Brettspiel im al-Andalus des 10. und 11. Jahrhunderts.',
		sub: 'EILE MIT WEILE · AL-ANDALUS-EDITION · 10.–11. JAHRHUNDERT',
		facts: [
			['JAHR', '2023'],
			['MEINE ROLLE', 'Programmierung'],
			['TECH', 'Unity · C#'],
			['MODUL', 'Game Development · HSLU']
		],
		team: [
			{ name: 'Emir Ak', role: 'PROGRAMMIERUNG' },
			{ name: 'Thomas Bigliel', role: 'KONZEPT & GRAFIK', photo: 'thomas-bigliel.jpg' }
		],
		partners: [{ name: 'Game Development', role: 'MODUL · HSLU', logo: 'logo-hslu.png', alt: 'Logo der HSLU' }],
		board: 'Digitales Spielbrett mit Holzschnitzereien und grauen Steinplatten. Links ist das Porträt einer Figur mit Kapuze zu sehen, rechts sind die vier Spielerporträts.',
		ideaLabel: '01 — DIE IDEE',
		ideaTitle: 'Ein vertrautes Spiel in al-Andalus.',
		idea: [
			['Neuer Schauplatz', 'Die Grundregeln von «Eile mit Weile» bleiben. Thomas Bigliel hat Brett, Figuren und Ereigniskarten für den Schauplatz al-Andalus neu gestaltet.'],
			['Zurück zu den Wurzeln', 'Ein Vorläufer von «Eile mit Weile» ist das indische Pachisi. Auf diese Vorgeschichte macht die Version von Thomas aufmerksam.'],
			['Spielend lernen', 'Das Spiel führt in eine Zeit, in der in al-Andalus Wissenschaft, Kunst und Literatur blühten und Menschen christlichen, muslimischen und jüdischen Glaubens zusammenlebten. So lernen die Spielenden einen Teil europäischer Geschichte kennen.']
		],
		processLabel: '02 — GESTALTUNG UND ENTWICKLUNG',
		processTitle: 'Von den Figuren zur Spiellogik.',
		pics: [
			{ img: 'pieces.jpg', alt: 'Entwürfe für Spielfiguren in vier Farben: schlichte Ringe, verzierte Spielsteine und Spielsteine mit Porträts', cap: 'SPIELFIGUREN · FARBRINGE, ORNAMENTE UND PORTRÄTS', contain: true },
			{ img: 'unity.jpg', alt: 'Unity-Editor mit der Spielszene. Auf dem Brett liegt eine Ereigniskarte. In der Liste links stehen die Manager für Spielablauf, Züge, Würfel, Spielfiguren, Power-ups, Karten und Ton.', cap: 'UNITY · GETRENNTE SPIELMODULE UND EREIGNISKARTE' }
		],
		processText: 'Thomas Bigliel entwarf das Konzept und die Grafiken. Ich programmierte das Spiel in Unity und C#. Es war unser zweites Unity-Projekt im Modul Game Development an der HSLU. Den Aufwand konnten wir deshalb gut einschätzen. Im Code hat jede Aufgabe ihren eigenen Manager: den Spielablauf, die Züge, die Würfel, die Figuren jeder Farbe, die Power-ups, die Ereigniskarten und den Ton.',
		resultLabel: '03 — ERGEBNIS',
		gradeLabel: 'SCHLUSSNOTE',
		gradeNote: 'HÖCHSTNOTE AUF DER SCHWEIZER SKALA 1–6',
		resultLead: 'Würde ich etwas anders machen? Nein.',
		resultText: 'Dank der getrennten Manager und Controller konnten wir bis zum letzten Tag am Spiel feilen, von den Zügen der vier Spielenden bis zu Power-ups und Ereigniskarten. Dass ich im Rückblick nichts ändern würde, kommt bei mir selten vor.',
		sources: 'Quellen zur Geschichte: Schmidt-Madsen (2021) · Sturtevant (1961) · Falkener (1892, S. 257) · Bossong (2016).'
	}
};
