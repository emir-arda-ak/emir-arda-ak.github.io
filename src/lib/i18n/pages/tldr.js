/**
 * Copy for the mode menu on / (fun or recruiter mode, internally `tldr`), the recruiter page (/tldr/) and its navigation.
 * The TL;DR page only reuses facts that already exist elsewhere (about, work list, career).
 */
export default {
	en: {
		menu: {
			aria: 'Choose how to see this site',
			title: 'Select mode',
			fun: { title: 'Fun mode', sub: 'With gags.' },
			tldr: { title: 'Recruiter mode', sub: 'No gags.' },
			face: 'Illustrated portrait of Emir Ak'
		},
		// the header / menu / footer switch: label shown on fun pages, and on TL;DR pages
		toTldr: 'Recruiter mode',
		toFun: 'Fun mode',
		toTldrAria: 'Switch to recruiter mode, the short version',
		toFunAria: 'Switch to the fun version',
		// a case study's back link in TL;DR mode
		backTldr: '← Back to all projects',
		// the header and mobile menu in TL;DR mode (sub = the mobile menu's small line)
		nav: { overview: 'Overview', work: 'Work', career: 'Career', contact: 'Contact' },
		navSub: { overview: 'RECRUITER MODE · THE SHORT VERSION', work: '8 PROJECTS', career: 'WORK · EDUCATION · CIVIL PROTECTION', contact: 'LINKEDIN · GITHUB' },
		page: {
			title: 'Emir Ak – Recruiter mode',
			kicker: 'Recruiter mode · The short version',
			contact: 'Contact',
			work: 'Work',
			workCount: '8 projects',
			career: 'Career',
			now: 'now',
			future: 'Future',
			cats: { edu: 'Education', job: 'Work', svc: 'Civil protection' },
			listHead: { n: 'No.', title: 'Project', year: 'Year', role: 'Role' },
			more: 'Details',
			funNote: 'Same content, louder:',
			funCta: 'Fun version',
			glance: 'At a glance',
			nowLabel: 'Now',
			study: 'Studying',
			start: 'Started as',
			jump: 'On this page',
			linkedin: 'LinkedIn',
			github: 'GitHub'
		}
	},
	de: {
		menu: {
			aria: 'Wähle zwischen der spielerischen Version und dem Recruiter-Modus',
			title: 'Modus wählen',
			fun: { title: 'Fun-Modus', sub: 'Mit Gags.' },
			tldr: { title: 'Recruiter-Modus', sub: 'Ohne Gags.' },
			face: 'Illustriertes Porträt von Emir Ak'
		},
		toTldr: 'Recruiter-Modus',
		toFun: 'Fun-Modus',
		toTldrAria: 'Zum Recruiter-Modus wechseln, der Kurzfassung',
		toFunAria: 'Zur spielerischen Version wechseln',
		backTldr: '← Zurück zu allen Projekten',
		nav: { overview: 'Übersicht', work: 'Projekte', career: 'Werdegang', contact: 'Kontakt' },
		navSub: { overview: 'RECRUITER-MODUS · DIE KURZFASSUNG', work: '8 PROJEKTE', career: 'BERUFSERFAHRUNG · AUSBILDUNG · ZIVILSCHUTZ', contact: 'LINKEDIN · GITHUB' },
		page: {
			title: 'Emir Ak – Recruiter-Modus',
			kicker: 'Recruiter-Modus · Die Kurzfassung',
			contact: 'Kontakt',
			work: 'Projekte',
			workCount: '8 Projekte',
			career: 'Werdegang',
			now: 'heute',
			future: 'Zukunft',
			cats: { edu: 'Ausbildung', job: 'Berufserfahrung', svc: 'Zivilschutz' },
			listHead: { n: 'Nr.', title: 'Projekt', year: 'Jahr', role: 'Rolle' },
			more: 'Details',
			funNote: 'Dieselben Inhalte, mit ein paar Spielereien.',
			funCta: 'Zur spielerischen Version',
			glance: 'Auf einen Blick',
			nowLabel: 'Aktuell',
			study: 'Studium',
			start: 'Berufseinstieg',
			jump: 'Abschnitte der Kurzfassung',
			contactNote: 'Am besten erreichst du mich per Nachricht auf LinkedIn. Meinen Code findest du auf GitHub.',
			linkedin: 'LinkedIn',
			github: 'GitHub'
		}
	}
};
