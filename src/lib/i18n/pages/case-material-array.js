/** Copy for /work/material-array/. EN = Case-MaterialArray (desktop design), DE = Case-MaterialArray-Mobile (approved German copy). */

/** ER tables: attribute names stay German in both languages (they are the platform's real field names). ◆ = shared, ○ = specific */
const tables = [
	{ name: 'Filler', own: ['Karbonat-Gehalt'], shared: ['Teilchengrösse', 'Dichte', 'Norm'] },
	{ name: 'Kieselstein', own: ['LA-Koeffizient', 'Formfaktor', 'Frostempfindlichkeit', 'Plattigkeitszahl'], shared: ['Teilchengrösse', 'Dichte', 'Norm'] },
	{ name: 'Bitumen', own: ['Penetration', 'Viskosität (60 °C)', 'Flammpunkt', 'Erweichungspunkt', 'Brechpunkt nach Fraass'], shared: ['Dichte', 'Norm'] },
	{ name: 'Beton', own: ['Druckfestigkeit', 'Ausbreitmass', 'Wasser/Zement-Wert', 'E-Modul', 'Expositionsklasse'], shared: ['Dichte', 'Norm'] },
	{ name: 'Asphalt', own: ['Verdichtungsmass', 'Marshallwert', 'Hohlraumgehalt', 'Rauigkeit', 'Bindergehalt'], shared: ['Norm'] }
];

const crew = [
	{ name: 'Gioia Baser', initials: 'GB', tone: 'accent' },
	{ name: 'Jorianne Mikkelsen', initials: 'JM', tone: 'ink' },
	{ name: 'Sanaz Reinhardt', initials: 'SR', tone: 'paper' },
	{ name: 'Alexandra Schibli', initials: 'AS', tone: 'accent' },
	{ name: 'Yilan Wang', initials: 'YW', tone: 'ink' },
	{ name: 'Roman Engler', initials: 'RE', tone: 'paper' }
];

export default {
	en: {
		meta: 'Material Array – Case study',
		brief: {
			label: 'Project details',
			contribution: 'The digital array: data model, 3D cubes, comparison and test pages, from the first schema to the finished website.',
			client: 'PARTNERS',
			module: ['MODULE', 'Connect Module MAD FS26']
		},
		design: {
			features: 'Features of the website',
			featurePrev: 'Previous feature',
			featureNext: 'Next feature',
			zoom: 'Enlarge image',
			heroCaption: 'Educational Sample Array, final prototype.',
			scanCaption: 'A test cube from my supervisor, 3D-scanned with the KIRI app. It held perfectly still.'
		},
		facts: [
			['YEAR', '2026 · 2 weeks'],
			['MY ROLE', 'Digital Material Array'],
			['TECH', 'Three.js · SvelteKit'],
			['CLIENT', 'IMP Bautest AG · Connect Module MAD FS26']
		],
		team: [{ name: 'Emir Ak', role: 'DIGITAL MATERIAL ARRAY' }],
		crew,
		partners: [
			{ name: 'Dr. Martin Dressler', role: 'SUPERVISION', logo: 'martin-dressler.jpg', alt: 'Martin Dressler', fill: true },
			{ name: 'IMP Bautest AG', role: 'CLIENT', logo: 'imp-logo.jpg', alt: 'IMP Bautest AG logo', fill: true, bg: '#00AEEF' }
		],
		hero: {
			alt: 'Four acrylic cubes holding aggregate, additive, bitumen and asphalt, each with an engraved description, a QR code and the i·m·p logo',
			cap: ['Educational Sample Array · final prototype', 'Aggregate · Additive · Bitumen · Asphalt']
		},
		pitch: 'IMP Bautest AG tests building materials, stores the samples in the basement and eventually throws them away. We turned them into tools for training, client contact and marketing.',
		conceptsLabel: '02 — THREE CONCEPTS',
		conceptsTitle: 'Three concepts. Two built.',
		conceptsText: "We placed three ideas along a visitor's way through IMP, from the first glance at the entrance to the lab. Two were built, one stayed a model.",
		concepts: [
			{ tag: 'TEAM · MODEL ONLY', title: 'Paravent', img: 'paravent-model.jpg', alt: 'Physical model of the paravent: a wooden frame with square sample panels', text: 'A display for the entrance, showrooms and roadshows, with removable sample panels and QR codes. Designed with feedback from IMP and built as a model.' },
			{ tag: 'TEAM · BUILT', title: 'Educational Sample Array', img: 'sample-array.jpg', pos: 'center 65%', alt: 'Hands placing an asphalt sample into an acrylic cube on a workshop table', text: 'Real samples in acrylic cubes: aggregate, additive, bitumen and asphalt. Handheld and stackable, each with an engraved description and a QR code. For courses, roadshows and sales visits.' },
			{ tag: 'MY PART · BUILT', title: 'Digital Material Array', img: 'cubes.jpg', alt: 'Main page of the platform: five material cubes in a row', text: 'A website that mirrors the cubes: five materials, their variants, a comparison and explained lab tests. Scan a cube, land on its page.', hot: true }
		],
		prev: 'Previous',
		next: 'Next',
		arrayLabel: '03 — THE DIGITAL ARRAY',
		arrayTitle: 'Samples you can turn.',
		features: [
			{ img: 'cubes.jpg', pos: 'center', alt: 'Main page: five material cubes (Filler, Kieselstein, Bitumen, Beton, Asphalt) in a row', title: '3D material cubes', text: 'Asphalt, Beton, Bitumen, Kieselstein and Filler as cubes, lined up like the physical array. Three.js renders them with light and animation. Click one to see its variants.' },
			{ img: 'compare.jpg', pos: 'center top', alt: 'Materialvergleich: Gebrochenes Korn 8/16 next to Splitt 2/5 with a table of test values', title: 'Compare two variants', text: 'Two variants of one material group, say Gebrochenes Korn 8/16 and Splitt 2/5, compared across every test attribute in one table.' },
			{ img: 'tests.jpg', pos: 'center top', alt: 'Bitumenprüfung page with numbered steps and schematic drawings', title: 'Tests, explained', text: 'Prüfungen lists lab procedures by material. Each one, like the Bitumenprüfung, is split into numbered steps with schematic drawings.' },
			{ img: 'qr.jpg', pos: 'center', alt: 'Acrylic sample cases for bitumen and asphalt, each with an engraved QR code', title: 'Physical ↔ digital', text: 'QR codes on the physical samples, at the entrance or at an event stand, open the matching page on the platform.' }
		],
		processLabel: '01 — ROLE & PROCESS',
		processTitle: 'Wide first, then deep.',
		processText: [
			"Week one was about looking wide: we visited IMP's headquarters, sat in on a training session, interviewed staff and mapped who is involved. The real problem was getting to the knowledge, not storing the samples.",
			"Then we placed three ideas along the visitor's way. My focus was the digital one, from the data model to the finished website. Early concept images were made with AI and are labelled as AI visualisations."
		],
		modelLabel: '04 — DATA MODEL · MY PART',
		modelTitle: 'Five materials, one schema.',
		modelText: 'Every material has its own lab values, plus a few that all of them share. One structure behind the site means a new material or test result just slots in. Pick a material to see its table.',
		pickLabel: 'Materials',
		table: 'TABLE',
		attrs: 'ATTRIBUTES',
		shared: 'shared attribute',
		own: 'material-specific',
		legendShared: 'SHARED ATTRIBUTE: NORM ×5 · DICHTE ×4 · TEILCHENGRÖSSE ×2',
		legendOwn: 'MATERIAL-SPECIFIC',
		tables,
		resultLabel: '05 — RESULT',
		resultTitle: '“Take your smartphones out!”',
		resultText: "Our presentation ended in a live demo: one QR code, and the audience was on the platform. The three concepts aren't alternatives. Together they cover internal training, client contact and public visibility, and the roadmap puts them in order.",
		roadmapLabel: 'Roadmap',
		roadmap: [
			['STEP 1', 'Website', 'Web platform and intranet. Better internal workflow, international partnerships.'],
			['STEP 2', 'Material Array', 'Build and keep market presence. Attract employees, partners, clients.'],
			['STEP 3', 'Paravent', 'Brand image and positioning. Win and keep local clients.'],
			['FURTHER', 'Material Archive', 'Store, document and reference tested materials over time, physically and digitally.']
		],
		scan: { img: 'scan.jpg', alt: 'Emir Ak 3D-scanning a test material cube on a table with a smartphone', cap: 'TEST CUBE, 3D SCAN, KIRI APP' },
		learnedLabel: 'WHAT I LEARNED',
		learned: 'Three.js was a framework I had never used before. AI-assisted development with Claude Code let me build fast prototypes with it anyway.'
	},
	de: {
		meta: 'Material Array – Projektbericht',
		brief: {
			label: 'Projektdetails',
			contribution: 'Ich habe die Website entwickelt, vom Datenmodell über die interaktiven 3D-Würfel bis zum Materialvergleich und den Seiten zu den Laborprüfungen.',
			client: 'PARTNER',
			module: ['MODUL', 'Connect Module MAD FS26']
		},
		design: {
			features: 'Funktionen der Website',
			featurePrev: 'Vorherige Funktion',
			featureNext: 'Nächste Funktion',
			zoom: 'Bild vergrössern',
			heroCaption: 'Der fertige Prototyp des Educational Sample Array.',
			scanCaption: 'Ein Testwürfel von meinem Supervisor, 3D-gescannt mit der KIRI-App. Er hat perfekt stillgehalten.'
		},
		facts: [
			['JAHR', '2026 · 2 Wochen'],
			['MEINE ROLLE', 'Digital Material Array'],
			['TECH', 'Three.js · SvelteKit'],
			['KUNDE', 'IMP Bautest AG · Connect Module MAD FS26']
		],
		team: [{ name: 'Emir Ak', role: 'DIGITAL MATERIAL ARRAY' }],
		crew,
		partners: [
			{ name: 'Dr. Martin Dressler', role: 'BETREUUNG', logo: 'martin-dressler.jpg', alt: 'Martin Dressler', fill: true },
			{ name: 'IMP Bautest AG', role: 'KUNDE', logo: 'imp-logo.jpg', alt: 'Logo der IMP Bautest AG', fill: true, bg: '#00AEEF' }
		],
		hero: {
			alt: 'Vier Acrylwürfel mit Gesteinskörnung, Zusatzstoff, Bitumen und Asphalt, jeweils mit gravierter Beschreibung, QR-Code und i·m·p-Logo',
			cap: ['Educational Sample Array · fertiger Prototyp', 'Gesteinskörnung · Zusatzstoff · Bitumen · Asphalt']
		},
		pitch: 'Bei der IMP Bautest AG landen geprüfte Baustoffproben im Keller. Wir haben sie für Schulungen und Kundenbesuche aufbereitet.',
		conceptsLabel: '02 — DREI KONZEPTE',
		conceptsTitle: 'Drei Konzepte. Zwei umgesetzt.',
		conceptsText: 'Wir haben drei Ideen für den Besuch bei IMP entwickelt, vom Empfang bis ins Labor. Den Paravent haben wir als Modell gebaut. Die Probenwürfel und die Website haben wir als Prototypen umgesetzt.',
		concepts: [
			{ tag: 'TEAM · NUR ALS MODELL', title: 'Paravent', img: 'paravent-model.jpg', alt: 'Modell des Paravents mit Holzrahmen und quadratischen Probentafeln', text: 'Eine Stellwand für den Empfang, Ausstellungsräume und Roadshows. Die Probentafeln lassen sich abnehmen und tragen QR-Codes. Wir haben das Modell mit Rückmeldungen von IMP entwickelt.' },
			{ tag: 'TEAM · UMGESETZT', title: 'Educational Sample Array', img: 'sample-array.jpg', pos: 'center 65%', alt: 'Auf einem Werkstatttisch wird eine Asphaltprobe in einen Acrylwürfel gelegt', text: 'In den handlichen, stapelbaren Acrylwürfeln stecken echte Baustoffproben: Gesteinskörnung, Zusatzstoff, Bitumen und Asphalt. Jeder Würfel trägt eine eingravierte Beschreibung und einen QR-Code. Die Würfel sind für Schulungen, Roadshows und Kundenbesuche gedacht.' },
			{ tag: 'MEIN BEITRAG · UMGESETZT', title: 'Digital Material Array', img: 'cubes.jpg', alt: 'Startseite der Plattform: fünf Materialwürfel in einer Reihe', text: 'Auf der Website kannst du fünf Baustoffe erkunden, ihre Varianten vergleichen und nachlesen, wie sie im Labor geprüft werden. Der QR-Code auf dem Würfel führt direkt zur passenden Materialseite.', hot: true }
		],
		prev: 'Zurück',
		next: 'Weiter',
		arrayLabel: '03 — DIE WEBSITE',
		arrayTitle: 'Würfel zum Drehen.',
		features: [
			{ img: 'cubes.jpg', pos: 'center', alt: 'Startseite: fünf Materialwürfel (Filler, Kieselstein, Bitumen, Beton, Asphalt) in einer Reihe', title: '3D-Materialwürfel', text: 'Asphalt, Beton, Bitumen, Kieselstein und Filler stehen als 3D-Würfel nebeneinander, wie in der Probensammlung. Beleuchtung und Animation laufen mit Three.js. Klicke auf einen Würfel, um seine Materialvarianten zu sehen.' },
			{ img: 'compare.jpg', pos: 'center top', alt: 'Materialvergleich: Gebrochenes Korn 8/16 neben Splitt 2/5 mit einer Tabelle der Prüfwerte', title: 'Materialvergleich', text: 'In einer Tabelle kannst du die Prüfwerte zweier Varianten derselben Materialgruppe Punkt für Punkt vergleichen, zum Beispiel Gebrochenes Korn 8/16 und Splitt 2/5.' },
			{ img: 'tests.jpg', pos: 'center top', alt: 'Seite Bitumenprüfung mit nummerierten Schritten und schematischen Zeichnungen', title: 'Laborprüfungen Schritt für Schritt', text: 'Unter «Prüfungen» findest du die Laborverfahren nach Material. Nummerierte Schritte und Skizzen zeigen den Ablauf, zum Beispiel bei der Bitumenprüfung.' },
			{ img: 'qr.jpg', pos: 'center', alt: 'Acrylbehälter mit Proben von Bitumen und Asphalt. Jeder Behälter hat einen eingravierten QR-Code.', title: 'Vom Würfel zur Website', text: 'Ob am Empfang oder am Messestand: Scannst du den QR-Code auf einer Probe, öffnet sich die zugehörige Materialseite.' }
		],
		processLabel: '01 — RECHERCHE & MEINE ROLLE',
		processTitle: 'Wissen aus dem Labor.',
		processText: [
			'In der ersten Woche besuchten wir den Hauptsitz von IMP, nahmen an einer Schulung teil und sprachen mit Mitarbeitenden. Wir hielten fest, wer mit den Proben arbeitet. Dabei wurde klar: Die Proben waren vorhanden. Die Frage war, wie man das Wissen zu den Materialien und Prüfungen zugänglich macht.',
			'Daraufhin entwickelten wir drei Ideen für den Besuch bei IMP. Ich übernahm die Website, vom Datenmodell bis zur Umsetzung. Die frühen Konzeptbilder sind mit KI entstanden und entsprechend gekennzeichnet.'
		],
		modelLabel: '04 — DATENMODELL · MEIN BEITRAG',
		modelTitle: 'Fünf Materialien, ein Schema.',
		modelText: 'Die Norm ist bei allen fünf Materialien erfasst, die Dichte bei vier. Andere Felder sind materialspezifisch, etwa der Flammpunkt bei Bitumen. Das gemeinsame Datenmodell lässt sich um weitere Materialien und Prüfwerte ergänzen. Wähle ein Material, um seine Felder zu sehen.',
		pickLabel: 'Materialien',
		table: 'TABELLE',
		attrs: 'ATTRIBUTE',
		shared: 'gemeinsames Attribut',
		own: 'materialspezifisch',
		legendShared: 'GEMEINSAME ATTRIBUTE: NORM ×5 · DICHTE ×4 · TEILCHENGRÖSSE ×2',
		legendOwn: 'MATERIALSPEZIFISCH',
		tables,
		resultLabel: '05 — ERGEBNIS',
		resultTitle: '«Smartphones raus!»',
		resultText: 'Zum Abschluss der Präsentation haben wir die Website live gezeigt. Das Publikum konnte den QR-Code scannen und die Plattform direkt ausprobieren. Die drei Konzepte ergänzen einander: für interne Schulungen, den Kontakt mit Kunden und den Auftritt nach aussen. Der Umsetzungsplan zeigt, in welcher Reihenfolge IMP sie weiterverfolgen könnte.',
		roadmapLabel: 'Umsetzungsplan',
		roadmap: [
			['SCHRITT 1', 'Website', 'Mit Webplattform und Intranet interne Abläufe vereinfachen und internationale Partnerschaften unterstützen.'],
			['SCHRITT 2', 'Material Array', 'IMP am Markt sichtbarer machen und neue Mitarbeitende, Partner und Kunden gewinnen.'],
			['SCHRITT 3', 'Paravent', 'Den Auftritt von IMP stärken, Kunden in der Region gewinnen und bestehende Kontakte pflegen.'],
			['DANACH', 'Material Archive', 'Geprüfte Proben langfristig aufbewahren, dokumentieren und bei Bedarf wiederfinden. Das Archiv verbindet die physische Sammlung mit digitalen Einträgen.']
		],
		scan: { img: 'scan.jpg', alt: 'Emir Ak macht mit dem Handy einen 3D-Scan von einem Test-Materialwürfel auf dem Tisch', cap: 'TESTWÜRFEL, 3D-SCAN, KIRI-APP' },
		learnedLabel: 'WAS ICH GELERNT HABE',
		learned: 'Vor diesem Projekt hatte ich noch nie mit Three.js gearbeitet. Mit Claude Code konnte ich trotzdem schnell erste 3D-Prototypen bauen.'
	}
};
