/**
 * Operating manual ("Bedienungsanleitung") copy.
 * EN = desktop design (Handbuch.dc.html), DE = mobile design (Handbuch-Mobile.dc.html).
 * Values come from Emir's own 16Personalities results (INTJ-A). Do not round or change them.
 * Exception: Motivation (test: 47) and Loyalty (test: 54) were raised by Emir to 70 and 80 (not mentioned on the page, at his request).
 * Labels are plain-language versions of the test's terms (feedback: "what does altruism mean?").
 * ­ = soft hyphen for long German words on narrow pages.
 */

export default {
	en: {
		title: 'Operating manual',
		region: 'Operating manual, interactive booklet',
		prev: 'Previous page',
		next: 'Next page',
		prevShort: '◀ PREV',
		nextShort: 'NEXT ▶',
		hintWide: 'CLICK THE CORNER · SWIPE · ← → KEYS',
		hintNarrow: 'TAP THE CORNER OR SWIPE',
		moreBelow: 'MORE BELOW',
		bookLabel: 'Booklet. Use the left and right arrow keys to turn pages.',
		of: 'of',
		whereSpread: ['COVER', 'INSIDE COVER · CONTENTS', 'PAGES 02 – 03', 'PAGES 04 – 05', 'PAGES 06 – 07', 'PAGES 08 – 09', 'PAGES 10 – 11', 'PAGES 12 – 13', 'BACK COVER'],
		whereSingle: ['COVER', 'INSIDE COVER', 'CONTENTS · P. 01', 'P. 02 · § 1', 'P. 03 · § 2', 'P. 04 · § 3', 'P. 05 · § 3', 'P. 06 · § 4', 'P. 07 · § 5', 'P. 08 · § 6', 'P. 09 · § 6', 'P. 10 · § 7', 'P. 11 · § 8', 'P. 12 · § 9', 'P. 13 · NOTES', 'BACK COVER'],

		cover: {
			top: ['MODEL EMIR AK · INTJ-A', '03 — MANUAL'],
			title: 'Operating<br>manual.',
			sub: 'How to deal with Emir.',
			for: 'A field guide for colleagues, friends and recruiters.',
			fig: 'FIG. 1',
			figAlt: 'Figure 1: the AK logo as a technical drawing',
			scale: '1 : 1',
			caption: 'Unit, front view',
			rev: 'REV. 2026 · EN<br>MADE IN ZUG, SWITZERLAND',
			revShort: 'REV. 2026 · EN<br>MADE IN ZUG',
			open: 'OPEN MANUAL →'
		},
		inside: {
			plate: 'TYPE PLATE',
			rows: [
				['MODEL', 'INTJ-A “ARCHITECT”'],
				['VARIANT', 'ASSERTIVE'],
				['BUILT IN', 'ZUG, SWITZERLAND'],
				['INPUT', 'HARD PROBLEMS, COFFEE'],
				['OUTPUT', 'SOFTWARE, HARDWARE, PAPER'],
				['S/N', 'AK-0094-PRF']
			],
			descLabel: 'PRODUCT DESCRIPTION',
			desc: 'Big ideas with a practical streak. Thinks a few steps ahead and plans for what could go wrong. Wants to understand how something works before making it better. Likes to work on his own and trusts his own judgment. Comes with a strong need for control and a quiet soft spot for helping others.',
			quickLabel: 'QUICK START',
			quick: ['Bring a real topic. Skip the small talk.', 'Say it straight. Reasons work, hints don’t.', 'Make the first move: get a ticket'],
			note: 'Please read before first collaboration.',
			noteSub: 'Keep for future reference. – E.'
		},
		contents: {
			title: 'Contents',
			lead: 'Click a chapter to jump straight to it.',
			toc: [
				['§ 1', 'Technical data', '02'],
				['§ 2', 'Performance values', '03'],
				['§ 3', 'Features', '04'],
				['§ 4', 'Operating environment', '06'],
				['§ 5', 'Pairing mode', '07'],
				['§ 6', 'Safety warnings', '08'],
				['§ 7', 'Troubleshooting', '10'],
				['§ 8', 'Firmware updates', '11'],
				['§ 9', 'Compatibility check', '12']
			],
			howLabel: 'Turning pages:',
			how: 'click the folded corner, use the arrows below, swipe, or press ← →.'
		},
		s1: {
			title: 'Technical data',
			lead: 'Five traits from a personality test. Measured, not guessed.',
			dims: [
				{ name: 'ENERGY', left: 'Extraverted', right: 'Introverted', value: 64, rightWins: true, note: 'Prefers a few deep conversations to many short ones. Recharges in quiet places.' },
				{ name: 'MIND', left: 'Intuitive', right: 'Practical', value: 64, rightWins: false, note: 'Thinks in ideas and possibilities, not only in facts. Reads between the lines.' },
				{ name: 'DECISIONS', left: 'Thinking', right: 'Feeling', value: 71, rightWins: false, note: 'Logic first. Getting it right matters more than keeping the peace.' },
				{ name: 'WORK STYLE', left: 'Structured', right: 'Spontaneous', value: 65, rightWins: false, note: 'Organised and decisive. A plan beats improvising.' },
				{ name: 'SELF-IMAGE', left: 'Self-assured', right: 'Self-critical', value: 56, rightWins: false, note: 'Calm and sure of himself. Does not worry more than needed.' }
			]
		},
		s2: {
			title: 'Performance values',
			lead: 'Twelve scores, each out of 100.',
			legend: '90 or more. The standout values.',
			modules: [
				{ name: 'WORK', traits: [['Perfectionism', 94], ['Ambition', 77], ['Wants to lead', 74], ['Motivation', 70]] },
				{ name: 'GROWTH', traits: [['Feeling in control', 90], ['Self-confidence', 77], ['Staying power', 74], ['Bouncing back', 70]] },
				{ name: 'PEOPLE', traits: [['Helping others', 97], ['Being genuine', 60], ['Loyalty', 80], ['Reading emotions', 24]] }
			]
		},
		s3: {
			title: 'Features',
			lead: 'Included as standard. No subscription required.',
			features: [
				{ title: 'New ideas', body: 'Sees options others miss and turns them into better solutions.' },
				{ title: 'Works on his own', body: 'Gets things done without anyone checking in.' },
				{ title: 'Big-picture thinking', body: 'Understands complex ideas. Good at strategy and long-term plans.' },
				{ title: 'Always improving', body: 'Spots what is slow or wasteful and fixes it.' },
				{ title: 'Fair judgment', body: 'Decides on facts, not on who he likes.' },
				{ title: 'Reliable', body: 'Give him the critical task. It comes back done right.' },
				{ title: 'Learns on his own', body: 'Goes deep into new topics without waiting for a course.' },
				{ title: 'Open to good arguments', body: 'Likes unusual ideas. Changes his mind when the logic holds.' },
				{ title: 'Self-discipline', body: 'Sticks to the routines that move him forward.' },
				{ title: 'Clear focus', body: 'Knows what matters and ignores the rest.' },
				{ title: 'Honest', body: 'Says what he thinks. Trust grows slowly and lasts.' },
				{ title: 'Gives people space', body: 'Gives others the freedom he wants for himself.' }
			],
			scopeLabel: 'SCOPE OF DELIVERY',
			scope: [
				['1 ×', 'Unit EMIR AK, model INTJ-A'],
				['1 ×', 'Operating manual (you are reading it)'],
				['1 ×', 'Ticket for the first contact'],
				['0 ×', 'Small talk. Not available, not planned.']
			],
			scopeTicket: 2,
			noteMotivation: 'Motivation 70%. Perfectionism 94%. Good combo.',
			noteHelp: 'Helping others 97%. Reading emotions 24%. Means well. Might not notice you’re upset.'
		},
		s4: {
			title: 'Operating environment',
			lead: 'What keeps the unit running.',
			best: { label: '▲ RUNS BEST WITH', items: ['Freedom and trust', 'The big picture, not tiny details', 'Decisions based on logic and facts', 'A clear plan that can still change', 'Clear goals and visible progress', 'Quiet time to focus'] },
			fuel: { label: '⚡ FUEL', items: ['Hard problems and puzzles', 'Learning something new', 'Plans that clearly work', 'A big goal that matters', 'Debates with real arguments', 'Building something new'] },
			drain: { label: '▼ DRAINS THE BATTERY', items: ['Small talk without a point', 'Emotional drama', 'Being micromanaged', 'Wasted time and effort', 'Work without a clear direction', 'Mandatory team events'] }
		},
		s5: {
			title: 'Pairing mode',
			text: 'Works in teams, friendships and projects. Connects through depth, honesty and ideas, not volume. Loyal once he trusts you, and cares more than he shows.',
			getLabel: 'WHAT YOU GET',
			get: [
				{ title: 'Loyalty', body: 'Once committed, stays committed.' },
				{ title: 'Honest advice', body: 'Straight and well thought out, especially for hard decisions.' },
				{ title: 'Calm under pressure', body: 'Stays level when things get heated.' },
				{ title: 'Help with planning', body: 'Turns shared goals into a plan.' },
				{ title: 'Deep conversations', body: 'Ideas, dreams, the big questions.' },
				{ title: 'A push forward', body: 'Helps you go after your goals.' }
			],
			howLabel: 'HOW TO PAIR',
			stepPrev: 'Previous step',
			stepNext: 'Next step',
			how: [
				'Say it straight. Hints don’t get through, reasons do.',
				'Skip the small talk. Bring a real topic.',
				'One-on-one beats the group chat.',
				'Give him room. He gives you yours.',
				'If he goes quiet under stress, ask a concrete question.',
				'Tell him when something hurts. He may not see it, but he will care.',
				'He opens up slowly. Ask one-on-one and give it time.'
			]
		},
		s6: {
			title: 'Safety warnings',
			scribble: 'read this first! ↙',
			lead: 'Read before operating the unit.',
			signal: 'WARNING',
			ackLabel: 'OPERATOR ACKNOWLEDGEMENT',
			ackText: 'I have read the safety warnings and will operate the unit accordingly.',
			signLabel: 'Signature',
			// keyboard path: draws a signature for you (the pad itself is pointer only)
			signBtn: 'SIGN',
			stamp: 'CLEARED FOR OPERATION',
			warnings: [
				{ title: 'Feedback comes unfiltered.', body: 'Truth before harmony (Thinking 71%). It is about the work, never about you.' },
				{ title: 'Bad at delegating.', body: 'Thinks he can do it faster himself. Ask him to hand things over.' },
				{ title: 'Allergic to pointless rules.', body: 'Will ask “why?” until the rule makes sense or disappears.' },
				{ title: 'Forgets breaks.', body: 'Stuck in work mode. Offer coffee to break the loop.' },
				{ title: 'Not a natural networker.', body: 'Self-promotion is not his thing. Hence the ticket: you make the first move.' },
				{ title: 'Goes quiet under stress.', body: 'Pulls back to think it through. It does not mean something is wrong with you.' },
				{ title: 'Rarely celebrates wins.', body: 'Already looking at the next goal. Force the pause.' },
				{ title: 'Impatient with slow processes.', body: 'Repetitive tasks and slow decisions test his patience. Sometimes feelings too. Working on it.' },
				{ title: 'Asks for help last.', body: 'Tries to solve everything alone first. Offer help before he asks. He probably won’t.' },
				{ title: 'High standards, also for others.', body: 'Expects a lot from himself and the people close to him. If the bar is too high, say so. He will adjust.' }
			]
		},
		s7: {
			title: 'Troubleshooting',
			lead: 'Before contacting the manufacturer, check these symptoms.',
			head: ['SYMPTOM', 'CAUSE', 'FIX'],
			label: 'Symptoms',
			itemPrev: 'Previous symptom',
			itemNext: 'Next symptom',
			faq: [
				{ s: 'Says nothing in the meeting.', c: 'Normal operation. He is thinking.', f: 'Wait. Or send the agenda beforehand.' },
				{ s: 'Redid your part of the project.', c: 'Perfectionism at 94%.', f: 'Agree on the standard up front.' },
				{ s: 'Left the party early.', c: 'Introverted 64%. Battery empty.', f: 'Try a one-on-one about something nerdy.' },
				{ s: 'Asked “why?” three times.', c: 'Needs the reason, not just the rule.', f: 'Give the reason once. Done.' },
				{ s: 'Missed that you were upset.', c: 'Reading emotions 24%.', f: 'Say it directly. He will take it seriously.' },
				{ s: 'Did not celebrate the launch.', c: 'Next goal already loaded.', f: 'Bring cake. Works every time.' },
				{ s: 'Gets restless when the plan is vague.', c: 'Likes clear, predictable steps.', f: 'A rough plan is enough. He adapts from there.' },
				{ s: 'Annoyed with himself over a small mistake.', c: 'Perfectionism 94%, aimed inwards.', f: 'Remind him: done beats perfect.' }
			]
		},
		s8: {
			title: 'Firmware updates',
			lead: 'Learns on his own and changes his mind when the argument is good. Currently patching:',
			status: 'IN PROGRESS',
			patches: ['Showing emotions, not just solutions', 'Asking for help before it gets urgent', 'Delegating before it gets tight', 'Letting other people’s ideas win sometimes', 'Celebrating progress', 'Taking real breaks', 'Networking (this website is part of the patch)']
		},
		s9: {
			title: 'Compatibility check',
			lead: 'Just for fun. Nothing is stored.',
			sliders: { small: 'Small talk you need', direct: 'Directness you can take', structure: 'Structure you like' },
			result: 'RESULT',
			verdicts: ['Excellent. Skip the small talk, bring the problem.', 'Works. Send an agenda and it runs smoothly.', 'Possible. Expect honest feedback and fewer coffee chats.']
		},
		notes: {
			title: 'Notes',
			lead: 'Draw on the lines, or type. Nothing is stored.',
			typeLabel: 'Your notes',
			undo: '↶ UNDO',
			clear: 'CLEAR',
			lines: ['– bring a real topic, skip the small talk', '– cake works every time', '– questions? get a ticket ↓'],
			stamp: ['QUALITY', 'AK', 'TESTED 2026'],
			imprint: 'Manufacturer: Emir Ak · Zug, Switzerland<br>Source: personal 16Personalities results (INTJ-A). Labels in plain words, commentary by the manufacturer.<br>Rev. 2026 · subject to change without notice.'
		},
		back: {
			top: ['EMIR AK', 'REV. 2026'],
			title: 'Thank you for choosing EMIR AK.',
			text: 'Questions, projects or a hard problem? The manufacturer answers personally.',
			restart: '← BACK TO THE COVER'
		}
	},

	de: {
		title: 'Bedienungsanleitung',
		region: 'Interaktive Bedienungsanleitung',
		prev: 'Vorherige Seite',
		next: 'Nächste Seite',
		prevShort: '◀ ZURÜCK',
		nextShort: 'WEITER ▶',
		hintWide: 'ECKE ANKLICKEN · WISCHEN · PFEILTASTEN ← →',
		hintNarrow: 'ECKE ANTIPPEN ODER WISCHEN',
		moreBelow: 'WEITER UNTEN',
		bookLabel: 'Heft. Mit den Pfeiltasten links und rechts blättern.',
		of: 'von',
		whereSpread: ['TITELSEITE', 'UMSCHLAG INNEN · INHALT', 'SEITEN 02 – 03', 'SEITEN 04 – 05', 'SEITEN 06 – 07', 'SEITEN 08 – 09', 'SEITEN 10 – 11', 'SEITEN 12 – 13', 'RÜCKSEITE'],
		whereSingle: ['TITELSEITE', 'UMSCHLAG INNEN', 'INHALT · S. 01', 'S. 02 · § 1', 'S. 03 · § 2', 'S. 04 · § 3', 'S. 05 · § 3', 'S. 06 · § 4', 'S. 07 · § 5', 'S. 08 · § 6', 'S. 09 · § 6', 'S. 10 · § 7', 'S. 11 · § 8', 'S. 12 · § 9', 'S. 13 · NOTIZEN', 'RÜCKSEITE'],

		cover: {
			top: ['MODELL EMIR AK · INTJ-A', '03 — HANDBUCH'],
			title: 'Bedienungs­anleitung.',
			sub: 'So kommst du mit mir klar.',
			for: 'Für Kolleginnen und Kollegen, Freunde und alle, die Emir einstellen möchten.',
			fig: 'ABB. 1',
			figAlt: 'Abbildung 1: das AK-Logo als technische Zeichnung',
			scale: '1 : 1',
			caption: 'Vorderansicht des Geräts',
			rev: 'REV. 2026 · DE<br>HERGESTELLT IN ZUG, SCHWEIZ',
			revShort: 'REV. 2026 · DE<br>HERGESTELLT IN ZUG',
			open: 'HANDBUCH ÖFFNEN →'
		},
		inside: {
			plate: 'TYPENSCHILD',
			rows: [
				['MODELL', 'INTJ-A «ARCHITEKT»'],
				['VARIANTE', 'SELBSTSICHER'],
				['BAUORT', 'ZUG, SCHWEIZ'],
				['EINGABE', 'KNIFFLIGE AUFGABEN, KAFFEE'],
				['AUSGABE', 'SOFTWARE, HARDWARE, PAPIER'],
				['S/N', 'AK-0094-PRF']
			],
			descLabel: 'PRODUKTBESCHREIBUNG',
			desc: 'Denkt gern gross und packt selber an. Plant ein paar Schritte voraus, auch für den Fall, dass etwas schiefgeht. Will erst verstehen, wie etwas funktioniert, und es dann verbessern. Arbeitet gern allein und vertraut seinem Urteil. Möchte am liebsten alles im Griff haben und hilft anderen gern, ohne viel Aufhebens darum zu machen.',
			quickLabel: 'SCHNELLSTART',
			quick: ['Überspring den Smalltalk und komm gleich zum Thema.', 'Sag direkt, was du meinst, und erklär, warum.', 'Mach den ersten Schritt und löse ein Billett'],
			note: 'Vor der ersten Zusammenarbeit lesen.',
			noteSub: 'Für später aufbewahren. – E.'
		},
		contents: {
			title: 'Inhalt',
			lead: 'Wähle ein Kapitel, um direkt dorthin zu springen.',
			toc: [
				['§ 1', 'Technische Daten', '02'],
				['§ 2', 'Leistungswerte', '03'],
				['§ 3', 'Ausstattung', '04'],
				['§ 4', 'Betriebsbedingungen', '06'],
				['§ 5', 'Kopplungsmodus', '07'],
				['§ 6', 'Warnhinweise', '08'],
				['§ 7', 'Fehlerbehebung', '10'],
				['§ 8', 'Firmware-Updates', '11'],
				['§ 9', 'Kompatibilitätscheck', '12']
			],
			howLabel: 'Umblättern:',
			how: 'Die umgeknickte Ecke anklicken, wischen oder mit den Pfeilen unten oder auf der Tastatur blättern.'
		},
		s1: {
			title: 'Technische Daten',
			lead: 'Fünf Eigenschaften aus dem Persönlichkeitstest. Schön säuberlich vermessen.',
			dims: [
				{ name: 'ENERGIE', left: 'Extra­vertiert', right: 'Intro­vertiert', value: 64, rightWins: true, note: 'Führt lieber ein gutes Gespräch als zehn kurze. Wenn es ruhig ist, lädt er seine Akkus auf.' },
				{ name: 'DENKEN', left: 'Intuitiv', right: 'Praktisch', value: 64, rightWins: false, note: 'Fragt, was möglich wäre, und liest zwischen den Zeilen.' },
				{ name: 'ENTSCHEIDEN', left: 'Sachlich', right: 'Gefühlsbetont', value: 71, rightWins: false, note: 'Entscheidet nach Logik. Wenn etwas falsch ist, spricht er es auch an, wenn es unbequem wird.' },
				{ name: 'ARBEITSSTIL', left: 'Struktu­riert', right: 'Spontan', value: 65, rightWins: false, note: 'Organisiert und entschlossen. Improvisiert bei Bedarf. Plant lieber vor.' },
				{ name: 'SELBSTBILD', left: 'Selbst­sicher', right: 'Selbst­kritisch', value: 56, rightWins: false, note: 'Bleibt gelassen und traut sich etwas zu. Macht sich selten unnötig Sorgen.' }
			]
		},
		s2: {
			title: 'Leistungswerte',
			lead: 'Zwölf Werte auf einer Skala bis 100.',
			legend: 'Ab 90 Punkten hervorgehoben.',
			modules: [
				{ name: 'ARBEIT', traits: [['Perfektionismus', 94], ['Ehrgeiz', 77], ['Will führen', 74], ['Motivation', 70]] },
				{ name: 'WACHSTUM', traits: [['Alles im Griff', 90], ['Selbstvertrauen', 77], ['Ausdauer', 74], ['Steckt Rückschläge weg', 70]] },
				{ name: 'MIT ANDEREN', traits: [['Hilfsbereitschaft', 97], ['Bleibt sich treu', 60], ['Loyalität', 80], ['Gefühle erkennen', 24]] }
			]
		},
		s3: {
			title: 'Ausstattung',
			lead: 'Serienmässig dabei. Kein Abo nötig.',
			features: [
				{ title: 'Neue Ideen', body: 'Entdeckt Möglichkeiten, die andere übersehen, und entwickelt daraus bessere Lösungen.' },
				{ title: 'Arbeitet selbstständig', body: 'Erledigt Aufgaben, ohne dass jemand nachhaken muss.' },
				{ title: 'Behält den Überblick', body: 'Erfasst komplexe Zusammenhänge und plant gern auf längere Sicht.' },
				{ title: 'Findet, was besser geht', body: 'Merkt, wo etwas hakt oder Zeit frisst, und macht es besser.' },
				{ title: 'Faires Urteil', body: 'Entscheidet nach Fakten, nicht nach Sympathie.' },
				{ title: 'Verlässlich', body: 'Gib ihm die Aufgabe, auf die es ankommt. Er erledigt sie sorgfältig.' },
				{ title: 'Lernt selbstständig', body: 'Arbeitet sich in neue Themen ein, auch ohne Kurs.' },
				{ title: 'Offen für gute Argumente', body: 'Mag ungewöhnliche Ideen und lässt sich von guten Argumenten umstimmen.' },
				{ title: 'Selbstdisziplin', body: 'Hält an den Routinen fest, die ihn weiterbringen.' },
				{ title: 'Klarer Fokus', body: 'Weiss, was zählt, und lässt den Rest weg.' },
				{ title: 'Ehrlich', body: 'Sagt, was er denkt. Vertrauen braucht bei ihm Zeit. Dafür hält es.' },
				{ title: 'Lässt Freiraum', body: 'Lässt anderen so viel Freiraum, wie er sich selber wünscht.' }
			],
			scopeLabel: 'LIEFERUMFANG',
			scope: [
				['1 ×', 'Gerät EMIR AK, Modell INTJ-A'],
				['1 ×', 'Bedienungsanleitung (du liest sie gerade)'],
				['1 ×', 'Billett für den ersten Kontakt'],
				['0 ×', 'Smalltalk. Nicht im Sortiment. Auch künftig nicht.']
			],
			scopeTicket: 2,
			noteMotivation: 'Motivation 70 %. Perfektionismus 94 %. Gute Kombination.',
			noteHelp: 'Hilfsbereitschaft 97 %. Gefühle erkennen 24 %. Hilft dir gern. Dass du sauer bist, musst du ihm womöglich sagen.'
		},
		s4: {
			title: 'Betriebs­bedingungen',
			lead: 'Was das Gerät am Laufen hält.',
			best: { label: '▲ GUTE BEDINGUNGEN', items: ['Freiheit und Vertrauen', 'Überblick über das ganze Vorhaben', 'Nachvollziehbare Entscheide', 'Ein klarer Plan mit Spielraum', 'Klare Ziele und sichtbarer Fortschritt', 'Ruhe zum konzentrierten Arbeiten'] },
			fuel: { label: '⚡ TREIBSTOFF', items: ['Knifflige Aufgaben und Rätsel', 'Etwas Neues lernen', 'Ein Plan, der aufgeht', 'Ein grosses Ziel, für das sich der Aufwand lohnt', 'Diskussionen mit guten Argumenten', 'Etwas Neues bauen'] },
			drain: { label: '▼ LEERT DEN AKKU', items: ['Smalltalk um des Smalltalks willen', 'Drama um Kleinigkeiten', 'Micromanagement', 'Unnötiger Aufwand', 'Arbeit ohne klare Richtung', 'Teamanlässe mit Anwesenheitspflicht'] }
		},
		s5: {
			title: 'Kopplungsmodus',
			text: 'Geeignet für Teams, Freundschaften und gemeinsame Projekte. Der Kontakt entsteht am ehesten über ehrliche Gespräche und gemeinsame Ideen. Wenn er dir vertraut, hält er zu dir. Wie viel ihm daran liegt, zeigt er selten.',
			getLabel: 'WAS DU BEKOMMST',
			get: [
				{ title: 'Loyalität', body: 'Wenn er zusagt, kannst du dich darauf verlassen.' },
				{ title: 'Ehrlicher Rat', body: 'Direkt und durchdacht, gerade bei schwierigen Entscheiden.' },
				{ title: 'Ruhig unter Druck', body: 'Bleibt sachlich, wenn es hitzig wird.' },
				{ title: 'Hilfe beim Planen', body: 'Macht aus gemeinsamen Zielen einen Plan.' },
				{ title: 'Gespräche mit Tiefgang', body: 'Ideen, Träume, die grossen Fragen.' },
				{ title: 'Rückenwind', body: 'Hilft dir, deine Ziele anzugehen.' }
			],
			howLabel: 'SO KLAPPT’S',
			stepPrev: 'Vorheriger Schritt',
			stepNext: 'Nächster Schritt',
			how: [
				'Sag direkt, was du meinst, und erklär, warum.',
				'Überspring den Smalltalk und komm gleich zum Thema.',
				'Unter vier Augen erreichst du ihn besser als im Gruppenchat.',
				'Lass ihm Freiraum. Er lässt dir deinen.',
				'Wird er unter Stress still, stell eine konkrete Frage.',
				'Sag ihm, wenn dich etwas verletzt. Es fällt ihm vielleicht nicht auf. Ernst nimmt er es trotzdem.',
				'Er öffnet sich langsam. Frag unter vier Augen und lass ihm Zeit.'
			]
		},
		s6: {
			title: 'Warnhinweise',
			scribble: 'zuerst lesen! ↙',
			lead: 'Vor Inbetriebnahme lesen.',
			signal: 'WARNUNG',
			ackLabel: 'BESTÄTIGUNG VOR INBETRIEBNAHME',
			ackText: 'Ich habe die Warnhinweise gelesen und bediene das Gerät entsprechend.',
			signLabel: 'Unterschrift',
			signBtn: 'UNTERSCHREIBEN',
			stamp: 'BETRIEB FREIGEGEBEN',
			warnings: [
				{ title: 'Feedback kommt ungefiltert.', body: 'Wahrheit vor Harmonie (Sachlich 71 %). Es geht um die Sache, nie um dich.' },
				{ title: 'Delegiert schlecht.', body: 'Glaubt, dass er selber schneller ist. Bitte ihn ausdrücklich, Aufgaben abzugeben.' },
				{ title: 'Allergisch gegen sinnlose Regeln.', body: 'Fragt so lange «Warum?», bis die Regel einleuchtet oder abgeschafft wird.' },
				{ title: 'Vergisst Pausen.', body: 'Steckt im Arbeitsmodus fest. Mit Kaffee unterbrechen.' },
				{ title: 'Knüpft selten von sich aus Kontakte.', body: 'Selbstvermarktung liegt ihm nicht. Dafür gibt’s das Billett. Den ersten Schritt machst du.' },
				{ title: 'Wird still unter Stress.', body: 'Zieht sich zum Nachdenken zurück. Die Funkstille gilt dem Problem.' },
				{ title: 'Feiert selten Erfolge.', body: 'Hat schon das nächste Ziel im Blick. Wenn nötig, Pause anordnen.' },
				{ title: 'Ungeduldig bei zähen Abläufen.', body: 'Bei Routineaufgaben und zähen Entscheiden wird er ungeduldig. Manchmal auch, wenn es emotional wird. Er arbeitet daran.' },
				{ title: 'Bittet erst spät um Hilfe.', body: 'Versucht es erst allein. Biete ihm von dir aus Hilfe an. Sonst wartest du womöglich lange.' },
				{ title: 'Hohe Ansprüche, auch an andere.', body: 'Erwartet viel von sich und von den Menschen um ihn. Sag ihm, wenn er zu viel verlangt. Dann schraubt er seine Erwartungen zurück.' }
			]
		},
		s7: {
			title: 'Fehler­behebung',
			lead: 'Prüfe zuerst die folgenden Symptome, bevor du dich an den Hersteller wendest.',
			head: ['SYMPTOM', 'URSACHE', 'LÖSUNG'],
			label: 'Symptome',
			itemPrev: 'Vorheriges Symptom',
			itemNext: 'Nächstes Symptom',
			faq: [
				{ s: 'Sagt nichts im Meeting.', c: 'Normalbetrieb. Er denkt nach.', f: 'Warten. Oder die Agenda vorher schicken.' },
				{ s: 'Hat deinen Teil des Projekts noch einmal gemacht.', c: 'Perfektionismus bei 94 %.', f: 'Vereinbart vorher, wann die Arbeit fertig ist.' },
				{ s: 'Ist früh von der Party gegangen.', c: 'Introversion 64 %. Akku leer.', f: 'Versuch’s mit einem Gespräch zu zweit über ein Thema, für das ihr euch begeistern könnt.' },
				{ s: 'Hat dreimal «Warum?» gefragt.', c: 'Will wissen, wozu die Regel gut ist.', f: 'Den Grund einmal nennen. Fertig.' },
				{ s: 'Hat nicht gemerkt, dass du sauer warst.', c: 'Gefühle erkennen 24 %.', f: 'Direkt sagen. Er nimmt es ernst.' },
				{ s: 'Hat die Veröffentlichung nicht gefeiert.', c: 'Nächstes Ziel schon geladen.', f: 'Kuchen mitbringen. Klappt immer.' },
				{ s: 'Wird unruhig, wenn der Plan vage ist.', c: 'Möchte wissen, was als Nächstes kommt.', f: 'Ein grober Plan reicht. Den Rest klärt er unterwegs.' },
				{ s: 'Ärgert sich über einen kleinen Fehler.', c: 'Perfektionismus 94 %. Trifft ihn selber.', f: 'Erinnere ihn daran: Fertig ist besser als perfekt.' }
			]
		},
		s8: {
			title: 'Firmware-Updates',
			lead: 'Lernt selbstständig und lässt sich von guten Argumenten umstimmen. Diese Updates sind gerade in Arbeit.',
			status: 'LÄUFT',
			patches: ['Auch mal sagen, wie es ihm geht', 'Um Hilfe fragen, bevor es dringend wird', 'Delegieren, bevor es eng wird', 'Auch mal die Idee von jemand anderem umsetzen', 'Fortschritte feiern', 'In der Pause wirklich abschalten', 'Kontakte knüpfen (diese Website ist Teil des Updates)']
		},
		s9: {
			title: 'Kompatibilitäts­check',
			lead: 'Nur zum Spass. Nichts wird gespeichert.',
			sliders: { small: 'Wie viel Smalltalk brauchst du?', direct: 'Wie direkt darf Feedback sein?', structure: 'Wie viel Struktur ist dir lieb?' },
			result: 'RESULTAT',
			verdicts: ['Passt bestens. Überspring den Smalltalk und bring ein kniffliges Problem mit.', 'Passt. Schick vorab eine Agenda, dann läuft’s.', 'Kann klappen. Stell dich auf direktes Feedback und weniger Gespräche beim Kaffee ein.']
		},
		notes: {
			title: 'Notizen',
			lead: 'Schreib oder zeichne auf den Zeilen. Deine Notizen werden nicht gespeichert.',
			typeLabel: 'Deine Notizen',
			undo: '↶ RÜCKGÄNGIG',
			clear: 'LÖSCHEN',
			lines: ['– gleich zum Thema kommen', '– Kuchen klappt immer', '– Fragen? Billett lösen ↓'],
			stamp: ['GEPRÜFT', 'AK', '2026'],
			imprint: 'Hersteller: Emir Ak · Zug, Schweiz<br>Quelle: persönliche 16Personalities-Ergebnisse (INTJ-A). Begriffe vereinfacht, Anmerkungen vom Hersteller.<br>Rev. 2026 · Änderungen vorbehalten.'
		},
		back: {
			top: ['EMIR AK', 'REV. 2026'],
			title: 'Danke, dass du dich für EMIR AK entschieden hast.',
			text: 'Fragen, ein Projekt oder eine knifflige Aufgabe? Der Hersteller antwortet persönlich.',
			restart: '← ZUR TITELSEITE'
		}
	}
};
