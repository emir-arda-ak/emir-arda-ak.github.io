/** Copy for /work/bewerbmich/. EN = Case-BewerbMich (desktop design), DE = Case-BewerbMich-Mobile (German copy).
 * Facts (dates, word count, numbers) come from the thesis as given in the design. Screenshots show the German UI. */
export default {
	en: {
		meta: 'Master Research Thesis – Case study',
		brief: {
			label: 'Project details',
			contribution: 'Fieldwork, five design rules and a prototype that writes Swiss applications, tested with the people it is for.',
			programme: 'PROGRAMME'
		},
		design: {
			screens: 'Screens of the prototype',
			screenPrev: 'Previous screen',
			screenNext: 'Next screen',
			zoom: 'Enlarge image',
			outputCaption: 'The output: a formal Swiss application, assembled from answers. Test persona.'
		},
		intro: 'Unemployed people in Switzerland have to show the RAV, the regional employment office, that they are looking for work, every month. BewerbMich moves the hard part of a written application from the person to the tool.',
		facts: [
			['YEAR', '2026 · design thesis next'],
			['MY ROLE', 'Research, design, build'],
			['TYPE', 'Master thesis · research with a prototype'],
			['BUILT', 'Tool created with Claude']
		],
		team: [{ name: 'Emir Ak', role: 'AUTHOR · THESIS + PROTOTYPE' }],
		partners: [{ name: 'MA Digital Ideation', role: 'MASTER THESIS · HSLU', logo: 'logo-hslu.png', alt: 'HSLU logo' }],
		output: {
			alt: 'BewerbMich showing a finished Swiss application letter for a kitchen-help position, with letter language DE, FR, IT, EN and buttons to download the letter and CV as PDF',
			cap: 'THE OUTPUT · A FORMAL SWISS APPLICATION, ASSEMBLED FROM ANSWERS · TEST PERSONA'
		},
		thesis: {
			k: 'RESEARCH THESIS',
			part: 'PART 1 OF 2',
			title: 'Designing for Job Seekers Left Behind by Digital Complexity',
			rows: [
				['SUBMITTED', '28 SEP 2026'],
				['LENGTH', '22,622 WORDS'],
				['PROGRAM', 'MA DIGITAL IDEATION · HSLU'],
				['NEXT', 'DESIGN THESIS · 2027']
			]
		},
		hypoLabel: 'HYPOTHESIS',
		hypo: 'The tools are bigger than the task. Because Word and email technically work, people blame themselves when they get stuck. So instead of teaching them Word, I built a tool that does only this one job: write a Swiss application, letter and CV, and nothing else.',
		researchLabel: '01 — RESEARCH',
		researchTitle: 'Understand first, then build.',
		researchText: 'I built the prototype to learn from it. I watched three job seekers at work and interviewed them, talked to a teacher who teaches application writing, then tested the tool with the people it is for.',
		timeline: [
			['26 FEB 2026', 'First visit', 'A first look around the LernLounge in Lucerne.'],
			['17 JUL', 'Watching + interviews', 'Two job seekers at the LernLounge. A first prototype shown to the staff.'],
			['8 AUG', 'A third job seeker', 'Recruited outside the LernLounge.'],
			['25 AUG', 'Expert interview', 'A teacher who teaches application writing.'],
			['18 + 23 SEP', 'Test sessions', 'Three people write a real application with the rebuilt prototype.'],
			['28 SEP', 'Submitted', 'Research thesis, part 1 of 2.']
		],
		affinity: {
			title: 'Every observation, on a sticky note.',
			intro: 'All field notes went onto sticky notes and were grouped by what they had in common. Each group led to one rule for the tool, or to none. Pick a group to read its notes.',
			label: 'Groups of the affinity diagram',
			pick: 'PICK A GROUP',
			leads: 'GROUP · ITS NOTES',
			notes: 'Field notes',
			count: '{n} notes',
			group: 'GROUP',
			prev: 'Previous group',
			next: 'Next group',
			full: 'The whole diagram as an image'
		},
		findingSlide: '02 — FINDING',
		findingLabel: 'FINDING · WHERE IT BREAKS',
		finding: 'People don’t stall at what to say. They stall at saving files, converting them, accounts and moving documents between systems.',
		findingText: 'Language they have mostly worked around themselves, with translators and spell checkers. What an application has to contain, they already learn at the LernLounge. What does not stick, and takes a lot of repetition, is the computer part. They still rely on a second person to confirm it is complete and correct: LernLounge staff, or their children.',
		fieldLabel: 'FIELDWORK',
		field: 'LernLounge Lucerne · three job seekers (one recruited outside it) · expert interview with Pascal Christen, who teaches application writing',
		critLabel: '03 — FIVE RULES',
		critTitle: 'What the tool has to carry.',
		crit: [
			['C1', 'Take over the side jobs', 'Files, accounts and documents: the tool handles everything the task needs but is not about.', 'Peripheral absorption'],
			['C2', 'Finished at a glance', 'People can see that the application is complete, instead of having to judge it.', 'Checkable completion'],
			['C3', 'Your words stay yours', 'The text stays the applicant’s own and shows no traces of a tool.', 'Retained authorship'],
			['C4', 'Fixed only where it has to be', 'The structure is fixed only where the Swiss convention fixes it.', 'Bounded structure'],
			['C5', 'Show what finished looks like', 'The tool shows a finished application instead of assuming people know.', 'Visible standard']
		],
		termLabel: 'IN THE THESIS:',
		boundaryLabel: 'THE LIMIT',
		boundary: 'None of the five replaces the second reader. They cover what can be checked by looking; whether the letter fits the job still needs a person.',
		prev: 'Previous',
		next: 'Next',
		protoLabel: '04 — THE PROTOTYPE',
		protoTitle: 'One question per screen.',
		protoText: 'No account, no Word, no files to juggle. Everything lives in one file the person keeps and opens again on any computer. Each of the five rules shows up somewhere in the interface.',
		shots: [
			{ img: 'q-reason.jpg', pos: 'top', tag: 'MAIN FEATURE · C3 + C4', title: 'Tap an answer, add your own words', text: 'One question at a time, with big answers to tap instead of a blank page. A free field takes the person’s own words, with the special characters of their language right underneath.', alt: 'Question 5 of 7: Warum möchtest du diese Stelle? Six reasons to choose from, a free field for own words, and a row of special characters' },
			{ img: 'q-level.jpg', pos: 'center', tag: 'C2', title: 'Levels you can check yourself', text: 'Language skills are plain statements, like “I can hold a good conversation”. Under each one: what the CV will say.', alt: 'Question: Wie gut sprichst du Portugiesisch? Answers worded as statements the applicant can confirm, such as Ich kann mich gut unterhalten' },
			{ img: 'languages.jpg', pos: 'top', tag: '13 LANGUAGES', title: 'The interface speaks your language', text: 'Thirteen interface languages, among them Albanian, Turkish, Tamil, Arabic, Tigrinya and Ukrainian. The letter itself comes out in German, French, Italian or English.', alt: 'Language picker with thirteen interface languages, among them Deutsch, Shqip, Türkçe, Tamil, Arabic, Tigrinya and Ukrainian' },
			{ img: 'rav-proof.jpg', pos: 'top left', tag: 'C1', title: 'The RAV proof writes itself', text: 'Every application lands in the monthly proof of job search for the RAV, together with the date it is due.', alt: 'Arbeitsbemühungen screen listing September 2026 with one application and the note that the month is due on 5 October' },
			{ img: 'start-rtl.jpg', pos: 'top', tag: 'RIGHT TO LEFT', title: 'Arabic, right to left', text: 'In Arabic the whole layout flips. The start screen also reminds people to save their file.', alt: 'The start screen in Arabic, laid out right to left, with a reminder to save the data file' },
			{ img: 'explain.jpg', pos: 'center', tag: 'PLACEHOLDER', title: '“Explain this to me”', text: 'A button on every step that opens a short video of a person explaining it. In the prototype the video is still a placeholder.', alt: 'Erklär mir das dialog with a placeholder for a short video of a person explaining the step' }
		],
		resultLabel: '05 — RESULT',
		resultTitle: 'Three people, three applications.',
		resultText: 'Three people with low digital literacy and limited German each wrote an application to a real job ad from jobs.ch, at home, in one sitting, observed by me. None had written one unaided before.',
		/* [people out of three, label, what they did, detail] */
		numbers: [
			[3, '3 OF 3 PEOPLE', 'Finished a complete application.', 'Letter and CV, in one sitting.'],
			[2, '2 OF 3 PEOPLE', 'Did it without any help.', 'One person needed three questions answered.'],
			[0, '0 OF 3 PEOPLE', 'Opened a file, a word processor or an account.', '']
		],
		cols: [
			['WHAT HELD', 'The tool carried all the handling in every session. All three knew the application was finished because the letter on screen looked like a printed one.'],
			['WHAT BROKE', 'The structure was drawn too tight: the one open field did not feel open, and people missed room to describe their past jobs. The Swiss standard did not fit a qualification earned abroad. Nobody opened “Explain this to me”.'],
			['WHAT IT MEANS', 'Take over the handling instead of teaching it. And offer room for the person as questions the tool asks, not as blank fields to fill.']
		],
		/* 06 · the assessment: quotes stay verbatim and in English (the original), also on the DE page */
		verdictSlide: '06 — VERDICT',
		verdictTitle: 'Graded 5.6. The missing 0.4 is listed below.',
		grade: { label: 'FINAL GRADE', mark: '5.6', scale: 'SWISS SCALE 1–6', letter: 'B', letterNote: '“above the average standard but with minor errors”' },
		quotes: [
			['RESEARCH PROCESS', 'outstanding precision, methodological care and reflexivity'],
			['ANALYSIS AND SYNTHESIS', 'original and actionable guidance for future design'],
			['RELEVANCE AND IMPACT', 'consistently professional and compassionate treatment of ethical questions, particularly user autonomy and dignity'],
			['CONCEPT, DESIGN AND PROTOTYPE', 'an exemplary demonstration of design as research']
		],
		openLabel: 'STILL OPEN',
		open: [
			['THE SAVED FILE', 'Progress lives in a file the person has to keep. On a borrowed or a different computer, that is a new barrier.'],
			['THE SAMPLE', 'Few people in the second test round, and too few with weak German to really test the other languages.'],
			['THE TARGET GROUP', 'Job seekers in manual work need a sharper definition than “they only need Word to apply”.']
		],
		source: 'ASSESSMENT · MA DESIGN, RESEARCH THESIS · HSLU · COMPILED FROM SEVERAL READERS',
		nextSlide: '07 — PART 2',
		nextLabel: 'NEXT · PART 2 OF 2',
		nextTitle: 'The design thesis.',
		nextList: ['Ask about the work history instead of leaving a blank field.', 'Test the return with the saved file in a second session.', 'Test other interface languages with weaker German.', 'Run the postponed round at the LernLounge.']
	},
	de: {
		meta: 'BewerbMich – Projektbericht zur Masterarbeit',
		brief: {
			label: 'Projektdetails',
			contribution: 'Aus der Feldforschung habe ich fünf Gestaltungsregeln abgeleitet. Den daraus entstandenen Bewerbungsprototyp habe ich mit Stellensuchenden getestet.',
			programme: 'STUDIENGANG'
		},
		design: {
			screens: 'Ansichten des Prototyps',
			screenPrev: 'Vorherige Ansicht',
			screenNext: 'Nächste Ansicht',
			zoom: 'Bild vergrössern',
			outputCaption: 'Aus den Antworten erstellt BewerbMich eine Bewerbung nach Schweizer Konventionen. Hier ein Beispiel mit einer fiktiven Person.'
		},
		intro: 'BewerbMich hilft Stellensuchenden, aus ihren Antworten ein Bewerbungsschreiben und einen Lebenslauf zu erstellen.',
		facts: [
			['JAHR', '2026 · Design Thesis folgt'],
			['MEINE ROLLE', 'Forschung, Gestaltung und Umsetzung'],
			['TYP', 'Masterarbeit mit Prototyp'],
			['ENTWICKLUNG', 'Mit Unterstützung von Claude']
		],
		team: [{ name: 'Emir Ak', role: 'AUTOR · MASTERARBEIT UND PROTOTYP' }],
		partners: [{ name: 'MA Digital Ideation', role: 'MASTERARBEIT · HSLU', logo: 'logo-hslu.png', alt: 'Logo der HSLU' }],
		output: {
			alt: 'Fertiges Bewerbungsschreiben für eine Stelle als Küchenhilfe. Die Briefsprache ist wählbar: Deutsch, Französisch, Italienisch oder Englisch. Schreiben und Lebenslauf lassen sich als PDF herunterladen.',
			cap: 'BEWERBUNG AUS DEN ANTWORTEN EINER FIKTIVEN TESTPERSON'
		},
		thesis: {
			k: 'RESEARCH THESIS',
			part: 'TEIL 1 VON 2',
			title: 'Designing for Job Seekers Left Behind by Digital Complexity',
			rows: [
				['EINGEREICHT', '28 SEP 2026'],
				['LÄNGE', '22’622 WÖRTER'],
				['STUDIENGANG', 'MA DIGITAL IDEATION · HSLU'],
				['ALS NÄCHSTES', 'DESIGN THESIS · 2027']
			]
		},
		hypoLabel: 'HYPOTHESE',
		hypo: 'Für eine Bewerbung braucht es ein Schreiben und einen Lebenslauf. Word und E-Mail bringen zusätzliche Hürden mit sich. Wer daran hängen bleibt, sucht den Fehler schnell bei sich selbst. Deshalb habe ich ein Werkzeug gebaut, das gezielt beim Erstellen dieser beiden Dokumente hilft.',
		researchLabel: '01 — RECHERCHE',
		researchTitle: 'Erst verstehen, dann bauen.',
		researchText: 'Ich habe drei Stellensuchende beim Bewerben beobachtet und befragt. Ein Lehrer, der Bewerbungsschreiben unterrichtet, ergänzte diese Beobachtungen aus seiner Praxis. Danach habe ich den überarbeiteten Prototyp mit Stellensuchenden getestet.',
		timeline: [
			['26 FEB 2026', 'Erster Besuch', 'Erster Einblick in den Alltag der LernLounge Luzern.'],
			['17 JUL', 'Beobachtung und Interviews', 'Ich beobachte und befrage zwei Stellensuchende in der LernLounge und zeige dem Team einen ersten Prototyp.'],
			['8 AUG', 'Eine dritte Person', 'Die dritte Person finde ich ausserhalb der LernLounge.'],
			['25 AUG', 'Experteninterview', 'Gespräch mit einem Lehrer, der Bewerbungsschreiben unterrichtet.'],
			['18 + 23 SEP', 'Praxistests', 'Drei Personen schreiben mit dem überarbeiteten Prototyp eine echte Bewerbung.'],
			['28 SEP', 'Eingereicht', 'Research Thesis, Teil 1 von 2.']
		],
		affinity: {
			title: 'Jede Beobachtung auf einem Zettel.',
			intro: 'Ich habe die Beobachtungen auf Klebezetteln gesammelt und nach Themen sortiert. Aus einigen Gruppen entstanden Gestaltungsregeln. Wähle eine Gruppe, um die Notizen dazu zu lesen.',
			label: 'Themengruppen der Feldnotizen',
			pick: 'GRUPPE WÄHLEN',
			leads: 'NOTIZEN ZUR GRUPPE',
			notes: 'Feldnotizen',
			count: '{n} Notizen',
			group: 'GRUPPE',
			prev: 'Vorherige Gruppe',
			next: 'Nächste Gruppe',
			full: 'Das vollständige Diagramm als Bild öffnen'
		},
		findingSlide: '02 — ERKENNTNISSE',
		findingLabel: 'WO STELLENSUCHENDE HÄNGEN BLEIBEN',
		finding: 'Die grössten Hürden liegen rund ums Schreiben: Dateien speichern und umwandeln, sich anmelden und Dokumente von einem Programm ins andere übertragen.',
		findingText: 'Bei sprachlichen Fragen helfen sich die Stellensuchenden meist selbst mit Übersetzungsprogrammen und Rechtschreibprüfungen. In der LernLounge lernen sie, was in eine Bewerbung gehört. Die Schritte am Computer müssen sie oft wiederholen. Ob am Ende alles vollständig und korrekt ist, lassen sie vom Team der LernLounge oder von ihren Kindern prüfen.',
		fieldLabel: 'FELDARBEIT',
		field: 'LernLounge Luzern · drei Stellensuchende, davon eine Person ausserhalb der LernLounge · Fachgespräch mit Pascal Christen, der Bewerbungsschreiben unterrichtet',
		critLabel: '03 — FÜNF REGELN',
		critTitle: 'Was BewerbMich leisten soll.',
		crit: [
			['C1', 'Technische Schritte übernehmen', 'Das Programm kümmert sich um Dateien und Formate und kommt ohne Benutzerkonto aus. So bleibt mehr Aufmerksamkeit für den Inhalt der Bewerbung.', 'Periphere Übernahme'],
			['C2', 'Vollständigkeit sichtbar machen', 'Auf einen Blick soll klar sein, ob alle nötigen Teile der Bewerbung vorliegen.', 'Prüfbare Vollständigkeit'],
			['C3', 'Die eigenen Worte bleiben', 'Im Schreiben bleiben die eigenen Formulierungen der bewerbenden Person erkennbar. Das fertige Schreiben soll ohne sichtbare Spuren des Werkzeugs auskommen.', 'Bewahrte Autorschaft'],
			['C4', 'Aufbau gezielt vorgeben', 'Das Programm gibt den Aufbau dort vor, wo Schweizer Bewerbungskonventionen ihn verlangen.', 'Begrenzte Struktur'],
			['C5', 'Eine fertige Bewerbung zeigen', 'Die Vorschau zeigt ein vollständiges Bewerbungsschreiben. So sieht man, wie das Ergebnis aussehen soll.', 'Sichtbarer Standard']
		],
		termLabel: 'BEGRIFF IN DER ARBEIT:',
		boundaryLabel: 'DIE GRENZE',
		boundary: 'Mit den fünf Regeln lässt sich sichtbar machen, ob die Bewerbung vollständig ist und formal stimmt. Ob das Schreiben zur Stelle passt, muss weiterhin eine Person beurteilen.',
		prev: 'Zurück',
		next: 'Weiter',
		protoLabel: '04 — DER PROTOTYP',
		protoTitle: 'Eine Frage pro Ansicht.',
		protoText: 'BewerbMich funktioniert ohne Konto und ohne Word. Wer später weitermachen möchte, speichert den Stand in einer einzigen Datei und kann sie an einem anderen Computer wieder öffnen. Die folgenden Ansichten zeigen, wie die fünf Regeln in der Bedienung umgesetzt sind.',
		shots: [
			{ img: 'q-reason.jpg', pos: 'top', tag: 'SCHLÜSSELFUNKTION · C3 + C4', title: 'Antwort wählen und selbst ergänzen', text: 'Pro Ansicht gibt es eine Frage mit gut antippbaren Antworten. In einem Textfeld kannst du eine eigene Antwort ergänzen. Darunter findest du Sonderzeichen für die gewählte Sprache.', alt: 'Frage 5 von 7: Warum möchtest du diese Stelle? Sechs Gründe zur Auswahl, ein freies Feld für eigene Worte und eine Reihe Sonderzeichen' },
			{ img: 'q-level.jpg', pos: 'center', tag: 'C2', title: 'Sprachkenntnisse selbst einschätzen', text: 'Wähle die Aussage aus, die zu deinen Sprachkenntnissen passt, etwa «Ich kann mich gut unterhalten». Darunter steht, wie das im Lebenslauf formuliert wird.', alt: 'Frage: Wie gut sprichst du Portugiesisch? Die Auswahl enthält Aussagen wie «Ich kann mich gut unterhalten»' },
			{ img: 'languages.jpg', pos: 'top', tag: '13 SPRACHEN', title: 'Sprache der Oberfläche wählen', text: 'Die Oberfläche gibt es in dreizehn Sprachen, darunter Albanisch, Türkisch, Tamil, Arabisch, Tigrinya und Ukrainisch. Für das Bewerbungsschreiben stehen Deutsch, Französisch, Italienisch und Englisch zur Wahl.', alt: 'Sprachauswahl mit dreizehn Sprachen, darunter Deutsch, Shqip, Türkçe, Tamil, Arabisch, Tigrinya und Ukrainisch' },
			{ img: 'rav-proof.jpg', pos: 'top left', tag: 'C1', title: 'Arbeitsbemühungen fürs RAV erfassen', text: 'BewerbMich übernimmt jede Bewerbung in die Monatsübersicht für den RAV-Nachweis und zeigt die Abgabefrist an.', alt: 'Übersicht «Arbeitsbemühungen» für September 2026 mit einer Bewerbung und der Abgabefrist am 5. Oktober' },
			{ img: 'start-rtl.jpg', pos: 'top', tag: 'VON RECHTS NACH LINKS', title: 'Arabisch, von rechts nach links', text: 'In der arabischen Version ist die Oberfläche von rechts nach links angeordnet. Die Startseite erinnert daran, den Arbeitsstand zu speichern.', alt: 'Arabische Startseite mit Leserichtung von rechts nach links und einem Hinweis zum Speichern der Datei' },
			{ img: 'explain.jpg', pos: 'center', tag: 'PLATZHALTER', title: '«Erklär mir das»', text: 'Für jeden Schritt ist ein kurzes Erklärvideo vorgesehen, in dem eine Person zeigt, was zu tun ist. Im Prototyp öffnet die Schaltfläche einen Platzhalter.', alt: 'Dialog «Erklär mir das» mit einem Platzhalter für ein kurzes Video, in dem ein Mensch den Schritt erklärt' }
		],
		resultLabel: '05 — ERGEBNIS',
		resultTitle: 'Drei Personen, drei Bewerbungen.',
		resultText: 'Drei Personen mit wenig Erfahrung am Computer und begrenzten Deutschkenntnissen erstellten je eine Bewerbung zu einem echten Stelleninserat von jobs.ch. Ich beobachtete sie dabei zu Hause. Jede Person brauchte dafür eine Sitzung. Alle drei hatten beim Bewerben bisher Hilfe gebraucht.',
		numbers: [
			[3, '3 VON 3 PERSONEN', 'Erstellten eine vollständige Bewerbung.', 'Schreiben und Lebenslauf in einer Sitzung.'],
			[2, '2 VON 3 PERSONEN', 'Kamen ohne Hilfe aus.', 'Eine Person brauchte Antworten auf drei Fragen.'],
			[0, '0 VON 3 PERSONEN', 'Öffneten eine Datei oder ein Schreibprogramm oder meldeten sich bei einem Konto an.', '']
		],
		cols: [
			['WAS FUNKTIONIERTE', 'In allen Tests erledigte das Programm die technischen Zwischenschritte. Alle drei erkannten am druckfertig angezeigten Schreiben, dass sie fertig waren.'],
			['WO ES HAKTE', 'Das freie Feld lud kaum dazu ein, in eigenen Worten zu schreiben. Es fehlte Platz für frühere Tätigkeiten, und ein im Ausland erworbener Abschluss passte nicht in das vorgegebene Format. Niemand öffnete «Erklär mir das».'],
			['WAS ICH DARAUS MITNEHME', 'Das Programm übernimmt die technischen Schritte. Gezielte Fragen helfen den Stellensuchenden, ihre Erfahrungen in eigenen Worten zu beschreiben.']
		],
		verdictSlide: '06 — BEWERTUNG',
		verdictTitle: 'Note 5.6. Die fehlenden 0.4 stehen unten.',
		grade: { label: 'SCHLUSSNOTE', mark: '5.6', scale: 'SCHWEIZER SKALA 1–6', letter: 'B', letterNote: '“above the average standard but with minor errors”' },
		quotes: [
			['FORSCHUNGSPROZESS', 'outstanding precision, methodological care and reflexivity'],
			['ANALYSE UND SYNTHESE', 'original and actionable guidance for future design'],
			['RELEVANZ UND WIRKUNG', 'consistently professional and compassionate treatment of ethical questions, particularly user autonomy and dignity'],
			['KONZEPT, DESIGN UND PROTOTYP', 'an exemplary demonstration of design as research']
		],
		openLabel: 'NOCH OFFEN',
		open: [
			['DIE GESPEICHERTE DATEI', 'Wer weitermachen möchte, muss die gespeicherte Datei zur Hand haben. An einem geliehenen oder anderen Computer kann das zur Hürde werden.'],
			['DIE STICHPROBE', 'An der zweiten Testrunde nahmen wenige Personen teil. Für eine aussagekräftige Prüfung der anderen Sprachen fehlten weitere Personen mit geringen Deutschkenntnissen.'],
			['DIE ZIELGRUPPE', 'Die Zielgruppe der Stellensuchenden in handwerklichen und anderen praktischen Berufen muss genauer eingegrenzt werden. Der gelegentliche Einsatz von Word reicht dafür als Merkmal nicht aus.']
		],
		source: 'BEURTEILUNG · MA DESIGN, RESEARCH THESIS · HSLU · AUS MEHREREN GUTACHTEN ZUSAMMENGESTELLT · ZITATE IM ENGLISCHEN ORIGINAL',
		nextSlide: '07 — TEIL 2',
		nextLabel: 'ALS NÄCHSTES · TEIL 2 VON 2',
		nextTitle: 'Die Design Thesis.',
		nextList: ['Mit konkreten Fragen durch die Berufserfahrung führen.', 'In einem zweiten Termin prüfen, wie gut das Weiterarbeiten mit der gespeicherten Datei klappt.', 'Die weiteren Sprachen der Oberfläche mit Personen testen, die wenig Deutsch sprechen.', 'Die verschobene Runde in der LernLounge durchführen.']
	}
};
