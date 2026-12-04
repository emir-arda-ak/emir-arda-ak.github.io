/** Copy for /work/digikick/. EN = Case-DigiKick (desktop design), DE = Case-DigiKick-Mobile (approved German copy). */
export default {
	en: {
		meta: 'DigiKick – Case study',
		brief: {
			label: 'Project details',
			contribution: 'The research with people who struggle with their smartphone, and the paper prototypes it led to.'
		},
		design: {
			zoom: 'Enlarge image',
			heroCaption: 'The final folder with two notebooks inside.',
			finding: 'FINDING',
			decision: 'DECISION',
			resultCaptions: ['Presentation event at the Hauptpost Lucerne.', 'Visitors at the event. Faces blurred.']
		},
		facts: [
			['YEAR', '2026'],
			['MY ROLE', 'Research + prototyping'],
			['MEDIUM', 'Analog · printed notebook'],
			['PARTNERS', 'Stiftung RisikoDialog · Kanton Luzern']
		],
		team: [
			{ name: 'Emir Ak', role: 'RESEARCH + PROTOTYPING' },
			{ name: 'Gioia Baser', role: 'DESIGN + PROTOTYPING', initials: 'GB' }
		],
		partners: [
			{ name: 'Stiftung RisikoDialog', role: 'INITIATIVE', logo: 'logo-risikodialog.png', alt: 'Stiftung RisikoDialog logo' },
			{ name: 'Kanton Luzern', role: 'FUNDING', logo: 'logo-kanton-luzern.png', alt: 'Kanton Luzern logo' }
		],
		intro: 'An analog notebook for solving smartphone problems together and keeping the steps in your own words.',
		pitch: 'Work through a problem together and write down every step yourself. The notebook becomes your personal reference for everyday life.',
		book: {
			sectionLabel: '02 - THE NOTEBOOK',
			jumpLabel: 'Jump to a section of the notebook',
			shortcuts: ['Cover', 'Guide', 'Blank spread', 'Glossary', 'Back cover'],
			label: 'THE NOTEBOOK · 14 × 28 CM',
			title: 'Flip through it.',
			text: 'The final print file, page by page: the guide up front, blank spreads with a spot for the phone, and a glossary at the back.',
			aria: 'DigiKick notebook, interactive',
			ariaSingle: 'DigiKick notebook, interactive, one page at a time',
			prev: '◀ PREV',
			next: 'NEXT ▶',
			prevPage: 'Previous page',
			nextPage: 'Next page',
			help: 'CLICK THE CORNER · SWIPE · ← → KEYS',
			helpTouch: 'TAP THE CORNER · SWIPE · ← → KEYS',
			// where you are, spread view (7 states) and single-page view (12 pages)
			spreads: ['FRONT COVER', 'P. 2-3 · GUIDE', 'BLANK SPREAD · PHONE GOES HERE', 'BLANK SPREAD', 'BLANK SPREAD', 'GLOSSARY · INSIDE BACK', 'BACK COVER'],
			pages: ['FRONT COVER', 'P. 2 · INSIDE COVER', 'P. 3 · GUIDE', 'BLANK LEFT PAGE · PHONE GOES HERE', 'BLANK RIGHT PAGE · PHONE GOES HERE', 'BLANK LEFT PAGE', 'BLANK RIGHT PAGE', 'BLANK LEFT PAGE', 'BLANK RIGHT PAGE', 'GLOSSARY', 'INSIDE BACK COVER', 'BACK COVER'],
			alts: {
				cover: 'Front cover: Mein Smartphone besser verstehen',
				inside: 'Pink inside cover',
				guide: 'Guide page: open a blank spread, place the phone on the mark, write down each step',
				left: 'Blank left page with the left half of the phone outline',
				right: 'Blank right page with the right half of the phone outline',
				glossary: 'Glossary page: Lightning plug, USB-C plug, opening a link with a QR code, connecting to WLAN',
				back: 'Back cover with partner logos'
			}
		},
		video: {
			aria: 'Explainer video by HSLU: how the DigiKick notebook works, with German subtitles',
			cap: 'VIDEO: HSLU / 1:57 / GERMAN SUBTITLES'
		},
		howLabel: '01 - HOW IT WORKS',
		howTitle: 'Write it down. Keep it.',
		how: [
			['Solve it together.', 'The guide explains the method: work through a smartphone problem with another person.'],
			['Write it yourself.', 'Place the phone on the outline. Write down every step around it, at your own pace.'],
			['Look it up later.', 'Your notes become a personal reference. The glossary explains recurring terms such as WLAN and QR codes.']
		],
		howPics: [
			{ img: 'how-guide-flat.jpg', pos: 'center', alt: 'Open notebook at the front: the guide page with two photos, one showing a phone placed on the spread, one showing someone writing down the steps', b: 'The guide.', t: 'The first page explains the method in two photos: place the phone on the mark, write down every step.' },
			{ img: 'how-spread-flat.jpg', pos: 'center', alt: 'Open notebook on an empty spread: a phone outline is printed across the fold, the rest of both pages is blank', b: 'The empty spread.', t: 'A phone outline across the fold. The phone goes on the mark, the notes go around it.' },
			{ img: 'how-glossary-flat.jpg', pos: 'center', alt: 'Open notebook at the back: a glossary page explaining Lightning and USB-C plugs, opening a link with a QR code and connecting to WLAN, next to the pink inside cover', b: 'The glossary.', t: 'Lightning, USB-C, QR codes, WLAN: the terms that keep coming up, explained once at the back.' }
		],
		rolesLabel: '03 - ROLES',
		rolesTitle: 'Who did what.',
		together: ['TOGETHER', 'Research · Prototypes · Print + assembly'],
		focus: 'FOCUS',
		foci: ['Research', 'Design'],
		steps: { aria: 'The process, photo by photo', prev: 'Previous step', next: 'Next step', word: 'STEP' },
		processLabel: '04 - PROCESS',
		processTitle: 'Research on paper.',
		process: [
			{ img: 'p01-wall.jpg', pos: 'center', alt: 'Project wall with yellow sticky notes listing contents and paper prototypes pinned next to them', b: 'Mapping it out.', t: 'Everything the notebook could hold went on the wall first: instructions, key topics, templates, stickers, a glossary.' },
			{ img: 'p02-formats.jpg', pos: 'center', alt: 'Square paper prototype with a cutout, covered in sticky notes with feedback', b: 'Testing formats.', t: 'Square, landscape, folding upwards: each dummy got sticky notes on what worked and what didn’t.' },
			{ img: 'p03-phone.jpg', pos: 'center 45%', alt: 'Small and L-shaped paper prototypes next to a sticky note saying space is lost when the phone area is not in the middle', b: 'Where the phone sits.', t: 'One finding from the wall: if the phone does not sit in the middle, the pages lose usable space. So it went right onto the fold.' },
			{ img: 'p04-passwords.jpg', pos: 'center 30%', alt: 'Hand-drawn page sketches: password tables and a page with password tips', b: 'A paper password manager.', t: 'The idea came straight out of our research. We dropped it in the end because of data protection concerns.' },
			{ img: 'p05-dummies.jpg', pos: 'center 60%', alt: 'Work table with stapler and several L-shaped paper dummies labelled DigiKick', b: 'One dummy per idea.', t: 'Cut, folded, stapled. Fast enough to throw away and build the next one.' },
			{ img: 'p06-goodies.jpg', pos: 'center 45%', alt: 'Prototype with a first page that folds out twice, holding flyers and vouchers', b: 'Room for goodies.', t: 'A version whose first page folds out twice, with space to tuck in goodies like flyers and vouchers.' },
			{ img: 'p07-printing.jpg', pos: 'center 40%', alt: 'Workshop table with cutting mat, ruler, cutter and printed pink DigiKick covers', b: 'Printing and binding.', t: 'Printed covers, trimmed and bound by hand.' },
			{ img: 'p08-batch.jpg', pos: 'center 35%', alt: 'Finished pink DigiKick notebooks stacked on a table, offcuts on the floor', b: 'The first batch.', t: 'Stacks of finished notebooks, offcuts on the floor.' },
			{ img: 'p09-covers.jpg', pos: 'center 55%', alt: 'Four DigiKick notebooks side by side: cover variants in pink and white', b: 'Four covers.', t: 'Gradient, handwriting pattern and pixel icons, side by side for the final decision.' }
		],
		roleTitles: ['Emir / Research + prototyping', 'Gioia / Design + prototyping'],
		decisions: [
			{ title: 'The phone belongs in the middle.', observation: 'The early formats showed that placing the phone off-centre wastes usable space.', choice: 'Onto the fold.', effect: 'The notes go around the phone, across both pages.' },
			{ title: 'Some ideas stay on paper.', observation: 'A paper password manager emerged from the research. We dropped it because of data protection concerns.', choice: 'Removed from the notebook.', effect: 'The password tables stayed in the prototype.' }
		],
		processText: [
			'Gioia Baser and I developed, printed and assembled several prototypes together. We did the research together too, with people who struggle with their smartphone, at the LernLounge in Lucerne and at the Post branch in Sursee. My focus was on the research.',
			'Gioia’s focus was on the design. She laid out the notebook in InDesign, from the cover to the guide pages and the blank spreads, and turned each round of prototypes into print-ready files. The visual language of the covers and pages took shape on her desk.'
		],
		resultLabel: '05 - RESULT',
		resultTitle: 'Out in the world.',
		resultText: 'The final product is a folder with the notebook inside. It is now available at the Hauptpost in Lucerne, where we also got to present the project at an event.',
		result: [
			{ img: 'r-folder.jpg', pos: 'center', alt: 'The final pink folder, open, with two notebooks reading Mein Smartphone besser verstehen inside', cap: 'THE FOLDER · NOW AT THE HAUPTPOST LUCERNE' },
			{ img: 'r-emir.jpg', pos: 'center 40%', alt: 'Emir holding up the notebook and the folder in front of a DigiKick poster', cap: 'PRESENTATION EVENT · HAUPTPOST LUCERNE' },
			{ img: 'r-visitors.jpg', pos: 'center', alt: 'Visitors at the presentation event listening to Emir next to the DigiKick poster and a table of folders', cap: 'VISITORS AT THE EVENT · FACES BLURRED' }
		]
	},
	de: {
		meta: 'DigiKick – Projektbericht',
		brief: {
			label: 'Projektdetails',
			contribution: 'Ich habe untersucht, wo Menschen bei der Bedienung ihres Smartphones Unterstützung brauchen, und daraus mit Gioia Papierprototypen entwickelt.'
		},
		design: {
			zoom: 'Bild vergrössern',
			heroCaption: 'Die fertige Mappe mit zwei Lernheften.',
			finding: 'BEOBACHTUNG',
			decision: 'ENTSCHEID',
			resultCaptions: ['Projektpräsentation in der Hauptpost Luzern.', 'Publikum bei der Präsentation. Die Gesichter sind unkenntlich gemacht.']
		},
		facts: [
			['JAHR', '2026'],
			['MEINE ROLLE', 'Recherche + Prototyping'],
			['MEDIUM', 'Gedrucktes Lernheft'],
			['PARTNER', 'Stiftung RisikoDialog · Kanton Luzern']
		],
		team: [
			{ name: 'Emir Ak', role: 'RECHERCHE + PROTOTYPING' },
			{ name: 'Gioia Baser', role: 'DESIGN + PROTOTYPING', initials: 'GB' }
		],
		partners: [
			{ name: 'Stiftung RisikoDialog', role: 'INITIATIVE', logo: 'logo-risikodialog.png', alt: 'Logo der Stiftung RisikoDialog' },
			{ name: 'Kanton Luzern', role: 'FINANZIERUNG', logo: 'logo-kanton-luzern.png', alt: 'Logo des Kantons Luzern' }
		],
		intro: 'Mit DigiKick löst du Aufgaben am Smartphone gemeinsam und hältst die Schritte im Heft fest.',
		pitch: 'Ob WLAN oder QR-Code: Was du gemeinsam ausprobierst, hältst du im Heft fest. Beim nächsten Mal kannst du es selbst nachschlagen.',
		book: {
			sectionLabel: '02 - DAS LERNHEFT',
			jumpLabel: 'Abschnitt im Lernheft wählen',
			shortcuts: ['Titelseite', 'Anleitung', 'Leere Doppelseite', 'Glossar', 'Rückseite'],
			label: 'DAS LERNHEFT · 14 × 28 CM',
			title: 'Blättere durchs Heft.',
			text: 'Hier kannst du die Druckfassung durchblättern. Vorne steht die Anleitung, in der Mitte ist Platz fürs Handy und deine Notizen. Hinten findest du ein Glossar.',
			aria: 'Interaktives DigiKick-Lernheft, Doppelseiten',
			ariaSingle: 'Interaktives DigiKick-Lernheft, Einzelseiten',
			prev: '◀ ZURÜCK',
			next: 'WEITER ▶',
			prevPage: 'Vorherige Seite',
			nextPage: 'Nächste Seite',
			help: 'ECKE ANKLICKEN · WISCHEN · PFEILTASTEN ← →',
			helpTouch: 'ECKE ANTIPPEN · WISCHEN · PFEILTASTEN ← →',
			spreads: ['TITELSEITE', 'S. 2-3 · ANLEITUNG', 'LEERE DOPPELSEITE · PLATZ FÜRS HANDY', 'LEERE DOPPELSEITE', 'LEERE DOPPELSEITE', 'GLOSSAR · RÜCKUMSCHLAG INNEN', 'RÜCKSEITE'],
			pages: ['TITELSEITE', 'S. 2 · UMSCHLAG INNEN', 'S. 3 · ANLEITUNG', 'LEERE SEITE LINKS · PLATZ FÜRS HANDY', 'LEERE SEITE RECHTS · PLATZ FÜRS HANDY', 'LEERE SEITE LINKS', 'LEERE SEITE RECHTS', 'LEERE SEITE LINKS', 'LEERE SEITE RECHTS', 'GLOSSAR', 'RÜCKUMSCHLAG INNEN', 'RÜCKSEITE'],
			alts: {
				cover: 'Titelseite mit der Aufschrift «Mein Smartphone besser verstehen»',
				inside: 'Pinke Innenseite des Umschlags',
				guide: 'Anleitungsseite: leere Doppelseite aufschlagen, Handy auf die Markierung legen, jeden Schritt aufschreiben',
				left: 'Leere linke Seite mit der linken Hälfte der Handyumriss',
				right: 'Leere rechte Seite mit der rechten Hälfte der Handyumriss',
				glossary: 'Glossar zu Lightning und USB-C, zum Öffnen eines Links per QR-Code und zum Verbinden mit dem WLAN',
				back: 'Rückseite mit den Logos der Partner'
			}
		},
		video: {
			aria: 'Erklärvideo der HSLU zur Nutzung des DigiKick-Lernhefts, mit deutschen Untertiteln',
			cap: 'VIDEO: HSLU / 1:57 / DEUTSCHE UNTERTITEL'
		},
		howLabel: '01 - SO FUNKTIONIERT’S',
		howTitle: 'Heute aufschreiben. Morgen nachschlagen.',
		how: [
			['Gemeinsam lösen.', 'Schaut euch gemeinsam eine Aufgabe am Smartphone an und geht die Lösung Schritt für Schritt durch.'],
			['Selbst aufschreiben.', 'Lege dein Handy auf die Markierung. Schreib die Schritte rundherum auf, in deinen eigenen Worten und in deinem Tempo.'],
			['Später nachschlagen.', 'Wenn du die Aufgabe später wieder lösen willst, helfen dir deine Notizen. Begriffe wie WLAN und QR-Code findest du im Glossar.']
		],
		howPics: [
			{ img: 'how-guide-flat.jpg', pos: 'center', alt: 'Aufgeschlagenes Heft mit zwei Fotos auf der Anleitungsseite. Eines zeigt das Handy auf der Markierung, das andere eine Person beim Notieren.', b: 'Die Anleitung.', t: 'Zwei Fotos zeigen, wie es geht: Handy auf die Markierung legen und die Schritte notieren.' },
			{ img: 'how-spread-flat.jpg', pos: 'center', alt: 'Leere Doppelseite mit einem Handyumriss, der sich über den Falz erstreckt', b: 'Die leere Doppelseite.', t: 'Der Umriss in der Mitte zeigt, wo das Handy liegt. Links und rechts bleibt Platz zum Schreiben.' },
			{ img: 'how-glossary-flat.jpg', pos: 'center', alt: 'Glossarseite neben der pinken Innenseite des Umschlags. Sie erklärt Anschlüsse, QR-Codes und WLAN.', b: 'Das Glossar.', t: 'Das Glossar hinten im Heft erklärt häufige Begriffe wie Lightning, USB-C, QR-Code und WLAN.' }
		],
		rolesLabel: '03 - ZUSAMMENARBEIT',
		rolesTitle: 'Wer was gemacht hat.',
		together: ['ZUSAMMEN', 'Recherche, Prototypen, Druck und Bindung'],
		focus: 'SCHWERPUNKT',
		foci: ['Recherche', 'Design'],
		steps: { aria: 'Entwicklung des Lernhefts in Bildern', prev: 'Vorheriger Schritt', next: 'Nächster Schritt', word: 'SCHRITT' },
		processLabel: '04 - ENTWICKLUNG',
		processTitle: 'Vom Papiermodell zum Heft.',
		process: [
			{ img: 'p01-wall.jpg', pos: 'center', alt: 'Projektwand mit gelben Post-its zu Inhalten und daneben angehefteten Papierprototypen', b: 'Auslegeordnung.', t: 'Wir sammelten mögliche Inhalte an der Wand: Anleitungen, Themen, Vorlagen, Sticker und ein Glossar.' },
			{ img: 'p02-formats.jpg', pos: 'center', alt: 'Quadratischer Papierprototyp mit Ausschnitt, voller Post-its mit Feedback', b: 'Formate testen.', t: 'Wir testeten quadratische, querformatige und nach oben aufklappbare Hefte. Was sich bewährte und wo es hakte, hielten wir auf Haftnotizen fest.' },
			{ img: 'p03-phone.jpg', pos: 'center 45%', alt: 'Kleine und L-förmige Papierprototypen neben einem Post-it: Platz geht verloren, wenn die Handy-Fläche nicht in der Mitte ist', b: 'Wo das Handy liegt.', t: 'Bei den ersten Modellen ging Schreibfläche verloren, wenn das Handy am Rand lag. Darum rückte die Markierung in die Mitte.' },
			{ img: 'p04-passwords.jpg', pos: 'center 30%', alt: 'Handgezeichnete Seitenskizzen: Passwort-Tabellen und eine Seite mit Passwort-Tipps', b: 'Passwörter auf Papier.', t: 'Aus der Recherche entstand die Idee einer Passwortliste im Heft. Wegen Datenschutzbedenken haben wir sie verworfen.' },
			{ img: 'p05-dummies.jpg', pos: 'center 60%', alt: 'Werktisch mit Heftgerät und mehreren L-förmigen Papiermodellen mit der Aufschrift DigiKick', b: 'Ein Papiermodell pro Idee.', t: 'Wir schnitten, falteten und hefteten die Modelle von Hand. So konnten wir eine Idee rasch testen und bei Bedarf gleich die nächste bauen.' },
			{ img: 'p06-goodies.jpg', pos: 'center 45%', alt: 'Prototyp mit einer ersten Seite, die sich zweimal ausklappen lässt, mit Flyern und Gutscheinen darin', b: 'Platz für Beilagen.', t: 'Bei einer Variante liess sich die erste Seite zweimal ausklappen. Darin war Platz für Flyer und Gutscheine.' },
			{ img: 'p07-printing.jpg', pos: 'center 40%', alt: 'Werkstatttisch mit Schneidematte, Lineal, Cutter und gedruckten pinken DigiKick-Umschlägen', b: 'Drucken und binden.', t: 'Wir druckten die Umschläge, schnitten sie zu und banden die Hefte von Hand.' },
			{ img: 'p08-batch.jpg', pos: 'center 35%', alt: 'Fertige pinke DigiKick-Notizbücher gestapelt auf einem Tisch, Verschnitt am Boden', b: 'Die erste Auflage.', t: 'Die ersten fertigen Hefte liegen auf dem Tisch. Am Boden liegt der Papierverschnitt.' },
			{ img: 'p09-covers.jpg', pos: 'center 55%', alt: 'Vier DigiKick-Notizbücher nebeneinander: Umschlagvarianten in Pink und Weiss', b: 'Vier Umschläge.', t: 'Farbverlauf, Handschriftmuster und Pixelsymbole lagen nebeneinander, damit wir die Entwürfe direkt vergleichen konnten.' }
		],
		roleTitles: ['Emir / Recherche + Prototyping', 'Gioia / Design + Prototyping'],
		decisions: [
			{ title: 'Das Handy gehört in die Mitte.', observation: 'Die frühen Formate zeigten: Liegt das Handy am Rand, geht nutzbarer Platz verloren.', choice: 'Die Markierung liegt auf dem Falz.', effect: 'Beide Seiten bleiben rund ums Handy zum Schreiben frei.' },
			{ title: 'Nicht jede Idee kommt ins Heft.', observation: 'In der Recherche kam die Idee auf, Passwörter im Heft festzuhalten. Das warf Fragen zum Datenschutz auf.', choice: 'Die Passwortliste kam nicht ins Heft.', effect: 'Die Tabellen sind nur in den Entwürfen zu sehen.' }
		],
		processText: [
			'Gioia Baser und ich haben mehrere Prototypen entwickelt, gedruckt und von Hand gebunden. Bei der Recherche sprachen wir in der LernLounge Luzern und in der Postfiliale Sursee mit Menschen, die bei der Bedienung ihres Smartphones Unterstützung brauchen. Darauf lag mein Schwerpunkt.',
			'Gioia verantwortete die Gestaltung. In InDesign entwarf sie den Umschlag, die Anleitung und die leeren Doppelseiten. Für jede Runde überarbeitete sie das Layout und bereitete die Dateien für den Druck vor.'
		],
		resultLabel: '05 - ERGEBNIS',
		resultTitle: 'Vom Prototyp zur Hauptpost.',
		resultText: 'Das fertige Lernheft steckt in einer Mappe. Wir haben es in der Hauptpost Luzern vorgestellt. Dort ist die Mappe auch erhältlich.',
		result: [
			{ img: 'r-folder.jpg', pos: 'center', alt: 'Offene pinke Mappe mit zwei Heften mit dem Titel «Mein Smartphone besser verstehen»', cap: 'DIE MAPPE · JETZT IN DER HAUPTPOST LUZERN' },
			{ img: 'r-emir.jpg', pos: 'center 40%', alt: 'Emir hält das Notizbuch und die Mappe vor einem DigiKick-Plakat hoch', cap: 'PROJEKTPRÄSENTATION · HAUPTPOST LUZERN' },
			{ img: 'r-visitors.jpg', pos: 'center', alt: 'Das Publikum hört Emir zu. Neben ihm stehen das DigiKick-Plakat und ein Tisch mit den Mappen.', cap: 'PUBLIKUM · GESICHTER UNKENNTLICH GEMACHT' }
		]
	}
};
