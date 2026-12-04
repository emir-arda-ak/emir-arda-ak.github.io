/** Affinity diagram of the Phase 1 field notes, transcribed from the thesis diagram (affinity.jpg).
 * `to`: index of the criterion the group feeds (0–4), or a string for groups without one. */
export const sessions = {
	en: { P1: 'P1 · LernLounge · 17 Jul', P2: 'P2 · LernLounge · 17 Jul', P3: 'P3 · off site · 8 Aug', E: 'E · expert interview · 25 Aug', S0: 'S0 · first visit · 26 Feb' },
	de: { P1: 'P1 · LernLounge · 17. Juli', P2: 'P2 · LernLounge · 17. Juli', P3: 'P3 · ausserhalb · 8. Aug.', E: 'E · Experteninterview · 25. Aug.', S0: 'S0 · Erstbesuch · 26. Feb.' }
};

export const clusters = {
	en: [
		{ title: 'The stalls sit at file, account and document handling', to: 0, notes: [
			['P1', 'Two-factor authentication on agov.ch takes much of the session'],
			['P1', 'CV and references on a USB stick that he cannot find'],
			['P2', 'Cannot get the CV out of an email and into Word'],
			['P3', 'A file moved from phone to laptop under time pressure, and an error message'],
			['P3', 'Signing a form digitally: not possible unaided'],
			['E', 'Some third-year pupils ask what to do when told to save a file and make a PDF'],
			['S0', 'One application spans platform, mail client and word processor']
		] },
		{ title: 'The wrong word is in the interface, not in the letter', to: 0, notes: [
			['S0', 'A button labelled “Submit” confuses the visitor. It should say “Send”'],
			['P2', 'Asks what PLZ means. Office German is hard to follow'],
			['P1', 'A rejection reason from the email is too long for the form field, and she struggles to shorten it'],
			['P2', 'Unsure what belongs in the subject line of an email'],
			['P1', 'Cannot find the reason for a rejection inside a received email (needed for the RAV)']
		] },
		{ title: 'Finished is what a second person says it is', to: 'No criterion. Carried forward as the boundary', notes: [
			['P1', 'Checks with staff every time. Has never sent an application unchecked'],
			['P1', 'Asked for an assistant and, when asked, wants a person, not a tool'],
			['P1', 'At busy times nobody is free, and the trip to the LernLounge is for nothing'],
			['P3', 'Knows an application is finished because her children have looked at it'],
			['P3', 'Wants a person available throughout, like a “video terminal” at an airport'],
			['E', 'No pupil’s application is sent before he has read it']
		] },
		{ title: 'Criteria that can be settled by looking', to: 1, notes: [
			['P2', 'Finished once the required documents are in place and the letter is written'],
			['P2', '“A good application is a simple one.” She sends it unaided most of the time'],
			['E', 'Date, salutation and the exact job title are checked by looking'],
			['E', 'An application with the wrong job title is thrown away unread'],
			['E', 'Whether the letter fits the position and whether the style holds take judgement'],
			['P3', 'The application form says what it wants: letter, CV, diplomas and so on']
		] },
		{ title: 'The text has to stay the applicant’s', to: 2, notes: [
			['S0', 'Staff work to a clear rule: “We don’t write for you”'],
			['S0', 'Laminated sheets offer one ready-made sentence per skill'],
			['E', 'Corrects without rewriting, because the application stays the pupil’s'],
			['E', 'Naming their own strengths is the one part pupils struggle with'],
			['E', 'An unadapted template fits neither the position nor the case (e.g. an apprenticeship)'],
			['E', 'Generated text gives itself away: leftover bullet points, bold type and so on']
		] },
		{ title: 'Writing has already turned into editing', to: 'Language is worked around. A risk to C3', notes: [
			['P2', 'Drafts and translates with ChatGPT, Portuguese into German'],
			['P3', 'Lets Google Chrome translate into Turkish. Uses Google search as dictionary and spell check'],
			['P1', 'Pastes an earlier application and changes recipient, company and job title'],
			['P3', 'Reuses templates written earlier with her son, changing address and salutation'],
			['S0', 'Staff point more confident visitors to DeepL Write']
		] },
		{ title: 'Fixed where the convention is fixed', to: 3, notes: [
			['E', 'Templates are in everyday use and he does not object to them'],
			['E', 'Large firms prescribe fields, a PDF, an upload and a size limit'],
			['E', 'Small firms say nothing and expect a letter, a CV and certificates'],
			['E', 'The gap between the two (small and large firms) is enormous'],
			['S0', 'The wall shows a model cover letter and a CV template']
		] },
		{ title: 'The standard arrives through a person', to: 4, notes: [
			['P1', 'Learned at the LernLounge how to tell an application is finished'],
			['P2', 'Learned at the LernLounge what to write'],
			['P3', 'The writing is left to her children. The templates were made with her son'],
			['E', 'Pupils learn it either from him or from family'],
			['S0', 'Visitors come back with the same questions']
		] },
		{ title: 'Outliers', to: 'No criterion', notes: [
			['P3', 'Asks what happens to her data and applies to public employers'],
			['P3', 'Job ads that list computer skills keep her from applying at all'],
			['P2', 'An application she is sure she sent cannot be found later, and is written again'],
			['E', 'Expects the written application to matter less than the interview parts'],
			['P2', 'Other languages would help, but would keep people from learning German'],
			['S0', 'An application written with a baby present, interrupted and picked up again']
		] }
	],
	de: [
		{ title: 'Hürden bei Dateien, Konten und Dokumenten', to: 0, notes: [
			['P1', 'Die Zwei-Faktor-Anmeldung bei agov.ch beansprucht einen grossen Teil der Sitzung'],
			['P1', 'Lebenslauf und Zeugnisse auf einem USB-Stick, den er nicht findet'],
			['P2', 'Kann den Lebenslauf aus einer E-Mail nicht in Word übernehmen'],
			['P3', 'Beim Übertragen einer Datei vom Handy auf den Laptop erscheint unter Zeitdruck eine Fehlermeldung'],
			['P3', 'Ein Formular digital unterschreiben: ohne Hilfe nicht möglich'],
			['E', 'Manche Schüler im dritten Jahr fragen, was zu tun ist, wenn sie eine Datei speichern und ein PDF erstellen sollen'],
			['S0', 'Eine Bewerbung verteilt sich auf Plattform, E-Mail-Programm und Textprogramm']
		] },
		{ title: 'Unklare Begriffe in der Oberfläche', to: 0, notes: [
			['S0', 'Ein Button «Übermitteln» verwirrt die Besucherin. «Senden» wäre richtig'],
			['P2', 'Fragt, was PLZ heisst. Bürodeutsch ist schwer zu verstehen'],
			['P1', 'Ein Absagegrund aus der E-Mail ist zu lang fürs Formularfeld, und das Kürzen fällt ihr schwer'],
			['P2', 'Unsicher, was in die Betreffzeile einer E-Mail gehört'],
			['P1', 'Findet den Absagegrund in einer erhaltenen E-Mail nicht (fürs RAV nötig)']
		] },
		{ title: 'Eine zweite Person bestätigt, dass alles bereit ist', to: 'Kein eigenes Kriterium. Zeigt eine Grenze des Prototyps.', notes: [
			['P1', 'Fragt jedes Mal beim Personal nach. Hat noch nie eine Bewerbung ungeprüft verschickt'],
			['P1', 'Wünscht sich Unterstützung. Auf Nachfrage sagt die Person, dass sie Hilfe von einem Menschen möchte.'],
			['P1', 'Bei viel Betrieb hat niemand Zeit, und der Weg in die LernLounge war umsonst'],
			['P3', 'Weiss, dass eine Bewerbung fertig ist, weil ihre Kinder sie angeschaut haben'],
			['P3', 'Wünscht sich die ganze Zeit eine Person, wie an einem «Videoterminal» am Flughafen'],
			['E', 'Keine Bewerbung eines Schülers geht raus, bevor er sie gelesen hat']
		] },
		{ title: 'Was sich auf einen Blick prüfen lässt', to: 1, notes: [
			['P2', 'Fertig, sobald die nötigen Dokumente da sind und der Brief geschrieben ist'],
			['P2', '«Eine gute Bewerbung ist eine einfache.» Sie verschickt sie meist ohne Hilfe'],
			['E', 'Datum, Anrede und die genaue Berufsbezeichnung prüft man durch Hinsehen'],
			['E', 'Eine Bewerbung mit falscher Berufsbezeichnung landet ungelesen im Papierkorb'],
			['E', 'Ob das Schreiben zur Stelle passt und der Stil stimmt, muss jemand beurteilen'],
			['P3', 'Das Bewerbungsformular nennt die nötigen Unterlagen: Schreiben, Lebenslauf, Diplome und weitere Belege']
		] },
		{ title: 'Die Bewerbung soll in den eigenen Worten bleiben', to: 2, notes: [
			['S0', 'Das Personal hat eine klare Regel: «Wir schreiben nicht für dich»'],
			['S0', 'Laminierte Blätter bieten pro Kompetenz einen fertigen Satz'],
			['E', 'Korrigiert, ohne den Text umzuschreiben. Es bleibt die Bewerbung des Schülers.'],
			['E', 'Den Schülern fällt es schwer, ihre eigenen Stärken zu benennen'],
			['E', 'Eine unverändert übernommene Vorlage geht an der Stelle und der Situation vorbei, etwa bei einer Lehrstelle'],
			['E', 'Generierter Text verrät sich: stehengebliebene Aufzählungspunkte, Fettschrift und so weiter']
		] },
		{ title: 'Vorhandene Texte werden angepasst', to: 'Sprachhilfen erleichtern das Schreiben, können aber die eigenen Formulierungen verdrängen (C3).', notes: [
			['P2', 'Entwirft und übersetzt mit ChatGPT, Portugiesisch ins Deutsche'],
			['P3', 'Lässt Google Chrome ins Türkische übersetzen. Nutzt die Google-Suche als Wörterbuch und Rechtschreibprüfung'],
			['P1', 'Fügt eine frühere Bewerbung ein und ändert Empfänger, Firma und Stellentitel'],
			['P3', 'Nutzt Vorlagen, die sie früher mit ihrem Sohn geschrieben hat, und ändert Adresse und Anrede'],
			['S0', 'Das Team empfiehlt geübteren Besucherinnen und Besuchern DeepL Write']
		] },
		{ title: 'Feste Vorgaben und Spielraum', to: 3, notes: [
			['E', 'Vorlagen sind Alltag, und er hat nichts dagegen'],
			['E', 'Grosse Firmen schreiben Felder, ein PDF, einen Upload und eine Grössenbegrenzung vor'],
			['E', 'Kleine Firmen machen oft keine ausdrücklichen Vorgaben und erwarten Schreiben, Lebenslauf und Zeugnisse'],
			['E', 'Die Anforderungen unterscheiden sich stark zwischen kleinen und grossen Firmen'],
			['S0', 'An der Wand hängen ein Musterbrief und eine Lebenslaufvorlage']
		] },
		{ title: 'Andere zeigen, was in eine Bewerbung gehört', to: 4, notes: [
			['P1', 'Hat in der LernLounge gelernt, woran man erkennt, dass eine Bewerbung fertig ist'],
			['P2', 'Hat in der LernLounge gelernt, was man schreibt'],
			['P3', 'Das Schreiben überlässt sie ihren Kindern. Die Vorlagen entstanden mit ihrem Sohn'],
			['E', 'Schüler lernen es entweder von ihm oder von der Familie'],
			['S0', 'Besuchende kommen mit denselben Fragen wieder']
		] },
		{ title: 'Ausreisser', to: 'Kein Kriterium', notes: [
			['P3', 'Fragt, was mit ihren Daten passiert, und bewirbt sich bei öffentlichen Arbeitgebern'],
			['P3', 'Inserate, die Computerkenntnisse verlangen, halten sie vom Bewerben ab'],
			['P2', 'Eine bereits verschickte Bewerbung findet sie später nicht mehr. Sie schreibt sie neu.'],
			['E', 'Erwartet, dass die schriftliche Bewerbung gegenüber den mündlichen Teilen an Gewicht verliert'],
			['P2', 'Andere Sprachen würden helfen, würden die Leute aber vom Deutschlernen abhalten'],
			['S0', 'Beim Schreiben ist ein Kleinkind dabei. Die Bewerbung wird immer wieder unterbrochen und fortgesetzt.']
		] }
	]
};
