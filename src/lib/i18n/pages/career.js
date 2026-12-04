/**
 * Career page — split-flap departure board.
 * EN = desktop design copy, DE = mobile design copy.
 * Row fields: dep/end = flap text, live = end is "today" (accent),
 * kind: '' | 'red' (Zivilschutz special train) | 'intl' (Seoul, Hangul flaps) | 'next'.
 * cat: 'edu' | 'job' | 'svc'.
 */
export default {
	en: {
		title: 'Career',
		label: '02 — CAREER · STATION ZUG',
		station: 'STATION ZUG · DEPARTURES',
		h1: 'Departures.',
		lines: 'LINES',
		filterAria: 'Filter by line',
		all: 'ALL',
		cats: { edu: 'EDUCATION', job: 'CAREER', svc: 'CIVIL PROTECTION' },
		train: 'TRAIN',
		trains: 'TRAINS',
		cols: ['DEPARTS', 'ARRIVES', 'DESTINATION', 'PLATFORM', 'REMARKS'],
		plat: 'PLATFORM',
		today: 'today',
		platSr: 'platform',
		stopSr: 'Intermediate stop',
		showing: 'Highlighted line: ',
		showingAll: 'All lines shown.',
		rows: [
			{
				cat: 'job', dep: '2026', end: 'NOW', live: true, dest: 'HOCHSCHULE LUZERN', plat: '2', sub: 'Lucerne University of Applied Sciences and Arts', remark: 'HOME TRACK',
				subs: [{ dep: '2026', end: 'NOW', live: true, title: 'RESEARCH ASSOCIATE', sub: 'Wissenschaftlicher Mitarbeiter · full-time · Emmenbrücke', remark: 'CURRENT' }]
			},
			{
				cat: 'edu', dep: '2020', end: '2027', dest: 'HOCHSCHULE LUZERN', plat: '2', sub: 'Lucerne University of Applied Sciences and Arts', remark: 'HOME TRACK',
				subs: [
					{ dep: '2025', end: '2027', title: 'MA DIGITAL IDEATION', sub: 'Master of Arts', remark: 'CURRENT' },
					{ dep: '2020', end: '2025', title: 'BSC COMPUTER SCIENCE', sub: 'Bachelor of Science', remark: '' }
				]
			},
			{
				cat: 'edu', kind: 'intl', dep: '2024', end: '2024', dest: 'SEOUL NATIONAL UNIV.', plat: '5', sub: 'Seoul, South Korea', remark: 'INTERNATIONAL · ', ko: '서울',
				subs: [{ dep: '2024', end: '2024', title: 'INTERNATIONAL SUMMER PROGRAM', sub: 'Computer Science · June–July 2024', remark: '' }]
			},
			{
				cat: 'job', dep: '2022', end: '2025', dest: 'AKENTUR', plat: '4', sub: 'Self-employed · Zug', remark: '',
				subs: [{ dep: '2022', end: '2025', title: 'SOFTWARE ENGINEER', sub: 'Websites and software for Swiss clients', remark: '' }]
			},
			{
				cat: 'svc', kind: 'red', dep: '2021', end: 'NOW', live: true, dest: 'CIVIL PROTECTION ZUG', plat: '3', sub: 'Zivilschutzorganisation Kanton Zug · Cham', remark: 'SPECIAL TRAIN',
				subs: [
					{ dep: '2027', end: '????', title: 'BETREUUNGSOFFIZIER (LEUTNANT)', sub: 'Care officer, lieutenant · platoon leader (Zugführer) · from 2027', remark: 'BOARDING' },
					{ dep: '2022', end: 'NOW', live: true, title: 'BETREUUNGSUNTEROFFIZIER (KORPORAL)', sub: 'Care NCO, corporal · squad leader (Gruppenführer) · since September 2022', remark: 'CURRENT' },
					{ dep: '2021', end: '2022', title: 'BETREUER (ZIVILSCHUTZSOLDAT)', sub: 'Care worker · March 2021–September 2022', remark: '' }
				]
			},
			{
				cat: 'job', dep: '2016', end: '2020', dest: 'SIEMENS', plat: '1', sub: 'Zug', remark: 'ORIGIN',
				subs: [{ dep: '2016', end: '2020', title: 'INFORMATIKER EFZ', sub: 'Apprenticeship, application development', remark: '' }]
			},
			{
				cat: 'edu', dep: '2016', end: '2020', dest: 'GIBZ', plat: '1', sub: 'Gewerblich-industrielles Bildungszentrum Zug', remark: 'ORIGIN',
				subs: [
					{ dep: '2016', end: '2020', title: 'VOCATIONAL SCHOOL', sub: 'The school part of the Informatiker EFZ apprenticeship', remark: '' },
					{ dep: '2016', end: '2020', title: 'TECHNICAL BERUFSMATURITÄT', sub: 'Vocational baccalaureate, on top of the apprenticeship', remark: '' }
				]
			}
		],
		next: { kind: 'next', dep: '????', end: '????', dest: 'NEXT STOP: YOU?', plat: '6', sub: 'Boarding whenever you write.', cta: 'Get a ticket →', remark: 'NOW BOARDING' }
	},
	de: {
		title: 'Laufbahn',
		label: '02 — LAUFBAHN · BAHNHOF ZUG',
		station: 'BAHNHOF ZUG · ABFAHRTEN',
		h1: 'Abfahrten.',
		lines: 'LINIEN',
		filterAria: 'Linie hervorheben',
		all: 'ALLE',
		cats: { edu: 'AUSBILDUNG', job: 'BERUF', svc: 'ZIVILSCHUTZ' },
		train: 'ZUG',
		trains: 'ZÜGE',
		cols: ['ABFAHRT', 'ANKUNFT', 'ZIEL', 'GLEIS', 'BEMERKUNGEN'],
		plat: 'GLEIS',
		today: 'heute',
		platSr: 'Gleis',
		stopSr: 'Zwischenhalt',
		showing: 'Hervorgehobene Linie: ',
		showingAll: 'Keine Linie hervorgehoben.',
		rows: [
			{
				cat: 'job', dep: '2026', end: 'HEUTE', live: true, dest: 'HOCHSCHULE LUZERN', plat: '2', sub: 'HSLU', remark: 'STAMMGLEIS',
				subs: [{ dep: '2026', end: 'HEUTE', live: true, title: 'WISSENSCHAFTLICHER MITARBEITER', sub: 'Vollzeit · Emmenbrücke', remark: 'AKTUELL' }]
			},
			{
				cat: 'edu', dep: '2020', end: '2027', dest: 'HOCHSCHULE LUZERN', plat: '2', sub: 'HSLU', remark: 'STAMMGLEIS',
				subs: [
					{ dep: '2025', end: '2027', title: 'MA DIGITAL IDEATION', sub: 'Master of Arts', remark: 'AKTUELL' },
					{ dep: '2020', end: '2025', title: 'BSC INFORMATIK', sub: 'Bachelor of Science', remark: '' }
				]
			},
			{
				cat: 'edu', kind: 'intl', dep: '2024', end: '2024', dest: 'SEOUL NATIONAL UNIV.', plat: '5', sub: 'Seoul, Südkorea', remark: 'INTERNATIONAL · ', ko: '서울',
				subs: [{ dep: '2024', end: '2024', title: 'Internationales Sommerprogramm', sub: 'Informatik · Juni–Juli 2024', remark: '' }]
			},
			{
				cat: 'job', dep: '2022', end: '2025', dest: 'AKENTUR', plat: '4', sub: 'Selbstständig · Zug', remark: '',
				subs: [{ dep: '2022', end: '2025', title: 'Software Engineer', sub: 'Entwicklung von Websites und Software für Schweizer Kunden', remark: '' }]
			},
			{
				cat: 'svc', kind: 'red', dep: '2021', end: 'HEUTE', live: true, dest: 'ZIVILSCHUTZ KANTON ZUG', plat: '3', sub: 'Zivilschutzorganisation Kanton Zug · Cham', remark: 'SONDERZUG',
				subs: [
					{ dep: '2027', end: '????', title: 'Betreuungsoffizier (Leutnant)', sub: 'Zugführer ab 2027', remark: 'GEPLANT' },
					{ dep: '2022', end: 'HEUTE', live: true, title: 'Betreuungsunteroffizier (Korporal)', sub: 'Gruppenführer seit September 2022', remark: 'AKTUELL' },
					{ dep: '2021', end: '2022', title: 'Betreuer (Zivilschutzsoldat)', sub: 'März 2021–September 2022', remark: '' }
				]
			},
			{
				cat: 'job', dep: '2016', end: '2020', dest: 'SIEMENS', plat: '1', sub: 'Zug', remark: 'HIER GING’S LOS',
				subs: [{ dep: '2016', end: '2020', title: 'INFORMATIKER EFZ', sub: 'Berufslehre mit Schwerpunkt Applikationsentwicklung', remark: '' }]
			},
			{
				cat: 'edu', dep: '2016', end: '2020', dest: 'GIBZ', plat: '1', sub: 'Gewerblich-industrielles Bildungszentrum Zug', remark: 'HIER GING’S LOS',
				subs: [
					{ dep: '2016', end: '2020', title: 'BERUFSFACHSCHULE', sub: 'Schulischer Teil der Informatiklehre', remark: '' },
					{ dep: '2016', end: '2020', title: 'TECHNISCHE BERUFSMATURITÄT', sub: 'Parallel zur Lehre absolviert', remark: '' }
				]
			}
		],
		next: { kind: 'next', dep: '????', end: '????', dest: 'NÄCHSTER HALT: DU?', plat: '6', sub: 'Schreib mir, dann geht’s los.', cta: 'Billett lösen →', remark: 'JETZT EINSTEIGEN' }
	}
};
