/** Copy for /work/chessica/. EN = Case-Chessica (desktop design), DE = Case-Chessica-Mobile (German copy). */

const repo = { url: 'https://github.com/danlivingston/HRI', name: 'danlivingston/HRI' };

export default {
	en: {
		meta: 'Chessica – Case study',
		brief: {
			label: 'Project details',
			contribution: 'The lesson logic, move validation and the voice that speaks and listens.'
		},
		design: {
			steps: 'Steps of a lesson',
			stepPrev: 'Previous step',
			stepNext: 'Next step',
			architecture: 'From the board to the next move',
			zoom: 'Enlarge image',
			moduleSummaries: ['Checks the move, runs the lesson and gives spoken feedback.', 'Reads the board and turns changes into chess moves.', 'Moves the pieces and shows attention through its poses.'],
			details: 'Technical details',
			evidenceTitles: ['Reading the board.', 'Reaching every square.'],
			evidenceCaptions: ['Perspective-corrected camera image with detected pieces.', 'Calculated hover, pickup and place positions.'],
			voiceTitles: ['Help while you think.', 'Notation becomes speech.'],
			hint: 'Hint for the next move',
			sketchCaption: 'The three planned poses: playing, listening and watching.',
			implementation: 'Game logic and function flow'
		},
		facts: [
			['YEAR', '2025'],
			['MY ROLE', 'Game logic + voice'],
			['TECH', 'Python · python-chess · OpenCV · UR3e'],
			['MODULE', 'Human-Robot Interaction · HSLU']
		],
		team: [
			{ name: 'Emir Ak', role: 'GAME LOGIC + VOICE' },
			{ name: 'Dan Livingston', role: 'ROBOTICS', initials: 'DL' },
			{ name: 'Michael Roos', role: 'IMAGE RECOGNITION', initials: 'MR' }
		],
		partners: [{ name: 'Human-Robot Interaction', role: 'MODULE · HSLU', logo: 'logo-hslu.png', alt: 'HSLU logo' }],
		video: {
			aria: 'Demo video: Chessica teaching the London System, the UR3e moving cubes on the paper board',
			cap: 'DEMO / 1:42 / SOUND ON'
		},
		intro: 'A robot arm teaching the London System, checking your moves and offering spoken hints.',
		lessonLead: 'You play White, Chessica plays Black. The camera reads the board; voice commands start the lesson and ask for help.',
		responseLabels: ['When a move is wrong', 'When you need a hint'],
		flowLabel: 'The function flow in detail',
		pitch: 'A robot arm that teaches chess openings. You play White, it plays Black, watches the board through a camera, checks every move and puts it back when it is wrong. Stuck? Say',
		pitchHelp: '“Help”',
		pitchEnd: '.',
		lessonLabel: '01 - HOW A LESSON RUNS',
		lessonTitle: 'Patient. Unlike humans.',
		lesson: [
			{ k: '01', t: 'Say “Start”', d: 'Chessica introduces herself and waits for the voice command. Then the lesson begins.' },
			{ k: '02', t: 'You play White', d: 'The camera reads your move from the board. The lesson follows one line of the London System.' },
			{ k: '03 · WRONG', t: 'Taken back', d: 'Chessica says it is not the right move, tells you she will reset it, and the arm puts the piece back.', wrong: true },
			{ k: '04 · RIGHT', t: 'Black replies', d: 'She names your move out loud, and the arm plays Black’s answer from the line.' },
			{ k: '05', t: 'Say “Help”', d: 'She speaks the solution: the next move and why it matters in the London System.', hot: true }
		],
		hoodLabel: '03 - UNDER THE HOOD',
		hoodTitle: 'Three modules, three people.',
		hoodText: 'We split Chessica into three modules and each of us owned one. The hardware: a Universal Robots UR3e, a webcam, a laptop with a speaker and a paper chessboard with blue and brown cubes as pieces.',
		modules: [
			{ t: 'Game logic + voice', who: 'EMIR AK', tone: 'accent', stack: 'python-chess · gTTS · SpeechRecognition', pts: [
				'python-chess holds the board and validates every move.',
				'Each opening is a list of moves, each with an explanation to speak.',
				'Voice commands “start” and “help”; the player’s moves come from the camera.',
				'A wrong move is announced and the arm is told to put it back.'] },
			{ t: 'Image recognition', who: 'MICHAEL ROOS', tone: 'ink', stack: 'OpenCV · numpy · YAML config', pts: [
				'The camera sits at the side, so the image is warped to a top-down view.',
				'The board is split into 64 squares, and colour and shape detection find the cubes.',
				'Two snapshots are compared, a change becomes a move like h2f2.',
				'A separate thread watches for obstacles and cancels the reading.'] },
			{ t: 'Robotics', who: 'DAN LIVINGSTON', tone: 'paper', stack: 'UR3e · sockets · board_positions.json', pts: [
				'The UR3e is controlled over two network connections, one for the arm, one for the gripper.',
				'A script calculates hover, pickup and place points for all 64 squares.',
				'The positions are stored as JSON and checked with 2D and 3D plots.',
				'Predefined poses (upright, init, watch player, watch board) give the arm body language.'] }
		],
		hoodPics: [
			{ img: 'camera.jpg', alt: 'The board after perspective correction, split into 64 labelled squares, with blue cubes marked on rows 7 and 8 and brown cubes on rows 1 and 2', cap: 'WHAT THE CAMERA SEES · WARPED TO TOP-DOWN, 64 SQUARES, CUBES LABELLED' },
			{ img: 'arm-positions.png', alt: '3D plot of the generated robot positions: for every square a hover point above, and pickup and place points near the board', cap: 'WHERE THE ARM GOES · HOVER, PICKUP AND PLACE FOR EVERY SQUARE' }
		],
		mineLabel: '04 - MY PART',
		mineTitle: 'The lesson itself.',
		mineText: 'I built the game logic: the Game class that runs a lesson, the opening line it teaches and the voice that talks and listens. White’s moves are checked against the line; Black’s replies come from it.',
		flow: [
			['Game()', 'Sets up board, voice, camera and robot. The arm goes upright, then turns to watch the player.'],
			['listen_for_start()', 'Chessica introduces herself and waits for “start”.'],
			['get_move_input()', 'Reads White’s move from the camera and compares it with the line. Wrong: spoken notice, the arm resets it.'],
			['update_board()', 'Checks the move is legal, says it out loud (“Pawn D4”) and plays it.'],
			['Black replies', 'The next move of the line, played on the board by the arm.']
		],
		side: [
			['listen_for_help()', 'Runs in its own thread while White thinks. On “help”, the hint for the current move is spoken and printed.'],
			['expand_san()', 'Turns chess notation into plain words, so Nf3 is spoken as “Knight F3”.']
		],
		humanLabel: '02 - THE HUMAN PART',
		humanTitle: 'A beak and two eyes.',
		humanText: 'Chessica should feel like a patient master across the board, not like a machine. The gripper became a beak, we glued eyes on it, and the arm got poses for playing, listening and watching. Talking does most of the work: spoken feedback should build a bond with the player.',
		sketch: { img: 'pose-sketches.png', alt: 'Three stick-figure sketches of a person at a table with the robot arm: playing with the arm over the board, listening with the arm raised and gripper open, idle or watching with the arm upright', cap: 'OUR POSE SKETCHES · PLAYING, LISTENING, IDLE / WATCHING' },
		human: [
			['VERBAL', 'Voice commands in, spoken feedback and hints out. Google Text-to-Speech for the voice, Google Speech Recognition for listening.'],
			['NON-VERBAL', 'Poses show where the robot’s attention is, and in speaking mode the beak opens and closes as if it talked. Nodding and head-shaking for right and wrong were part of the concept. What it does not do: read the player’s emotions.'],
			['SAFETY', 'The interaction zone is the board. The UR3e has built-in collision reduction, and the camera checks for obstacles such as a hand before it reads the board.']
		],
		resultLabel: '05 - RESULT',
		resultTitle: 'It plays an opening.',
		result: [
			['WHAT WORKS', 'You can play through an opening with it. The arm moves the pieces and takes its poses as planned, and detecting which piece moved is stable.'],
			['WHAT WOBBLES', 'The vision needs the same lighting every time. Speech recognition only works up close, and only partly. Obstacle detection reacts slowly, and at the start the robot occasionally misses a command.'],
			['NEXT TIME', 'More safety measures, more stable recognition, emotions during the game, more than one opening and better speech recognition.']
		],
		learnedLabel: 'LEARNING',
		learned: 'Every module worked on its own. Putting them together was the hard part, because we had not defined clear interfaces between them.',
		learnedSub: 'Good teamwork and communication overall, and we are very happy with the result. A bit more time would have been nice.',
		codeLabel: 'SOURCE CODE',
		repo
	},
	de: {
		meta: 'Chessica – Projektbericht',
		brief: {
			label: 'Projektdetails',
			contribution: 'Ich habe den Ablauf der Schachlektion, die Zugprüfung sowie die Spracherkennung und Sprachausgabe entwickelt.'
		},
		design: {
			steps: 'Schritte einer Lektion',
			stepPrev: 'Vorheriger Schritt',
			stepNext: 'Nächster Schritt',
			architecture: 'Vom Brett zum nächsten Zug',
			zoom: 'Bild vergrössern',
			moduleSummaries: ['Prüft die Züge, steuert die Lektion und gibt mündlich Rückmeldung.', 'Erkennt die Figuren und leitet aus ihrer Bewegung den Schachzug ab.', 'Bewegt die Figuren und zeigt durch seine Haltung, worauf der Roboter achtet.'],
			details: 'Technische Details',
			evidenceTitles: ['Das Brett erkennen.', 'Jedes Feld erreichen.'],
			evidenceCaptions: ['Entzerrtes Kamerabild mit erkannten Figuren.', 'Berechnete Positionen über dem Feld, beim Greifen und beim Absetzen.'],
			voiceTitles: ['Ein Tipp auf Zuruf.', 'Schachzüge laut ansagen.'],
			hint: 'Hinweis zum nächsten Zug',
			sketchCaption: 'Drei Skizzen zeigen die Haltungen beim Spielen, Zuhören und Beobachten.',
			implementation: 'Spiellogik und Funktionsablauf'
		},
		facts: [
			['JAHR', '2025'],
			['MEINE ROLLE', 'Spiellogik und Sprachsteuerung'],
			['TECH', 'Python · python-chess · OpenCV · UR3e'],
			['MODUL', 'Human-Robot Interaction · HSLU']
		],
		team: [
			{ name: 'Emir Ak', role: 'SPIELLOGIK UND SPRACHSTEUERUNG' },
			{ name: 'Dan Livingston', role: 'ROBOTIK', initials: 'DL' },
			{ name: 'Michael Roos', role: 'BILDERKENNUNG', initials: 'MR' }
		],
		partners: [{ name: 'Human-Robot Interaction', role: 'MODUL · HSLU', logo: 'logo-hslu.png', alt: 'Logo der HSLU' }],
		video: {
			aria: 'Demovideo zur Schachlektion: Der Roboterarm setzt Würfel auf einem Schachbrett aus Papier um.',
			cap: 'DEMO / 1:42 / TON AN'
		},
		intro: 'Ein Roboterarm, der dir das Londoner System zeigt, deine Züge prüft und auf Zuruf Tipps gibt.',
		lessonLead: 'Du spielst Weiss, Chessica übernimmt Schwarz. Eine Kamera erkennt deine Züge. Mit «Start» beginnst du die Lektion, mit «Help» fragst du nach einem Tipp.',
		responseLabels: ['Wenn ein Zug von der Variante abweicht', 'Wenn du Hilfe brauchst'],
		flowLabel: 'Funktionsablauf im Detail',
		pitch: 'Der Roboterarm zeigt dir eine Schach­eröffnung. Spielst du einen anderen Zug als in der Lektion vorgesehen, setzt Chessica die Figur zurück. Kommst du nicht weiter? Sag',
		pitchHelp: '«Help»',
		pitchEnd: '.',
		lessonLabel: '01 - SO LÄUFT EINE LEKTION',
		lessonTitle: 'Geduldig. Auch beim dritten Versuch.',
		lesson: [
			{ k: '01', t: 'Sag «Start»', d: 'Chessica stellt sich vor. Sobald du «Start» sagst, beginnt die Lektion.' },
			{ k: '02', t: 'Du spielst Weiss', d: 'Die Kamera erkennt deinen Zug. Chessica prüft, ob er zur Variante des Londoner Systems passt.' },
			{ k: '03 · FALSCH', t: 'Zug zurücknehmen', d: 'Chessica sagt dir, wenn dein Zug von der Variante abweicht. Dann setzt der Arm die Figur zurück.', wrong: true },
			{ k: '04 · RICHTIG', t: 'Schwarz antwortet', d: 'Chessica nennt deinen Zug. Der Arm spielt den passenden Gegenzug für Schwarz.' },
			{ k: '05', t: 'Sag «Help»', d: 'Chessica nennt den nächsten Zug und erklärt, warum er im Londoner System sinnvoll ist.', hot: true }
		],
		hoodLabel: '03 - TECHNIK',
		hoodTitle: 'Drei Module, ein Team.',
		hoodText: 'Wir haben die Entwicklung zu dritt aufgeteilt. Auf dem Schachbrett aus Papier dienen blaue und braune Würfel als Figuren. Eine Webcam erfasst das Brett, der Laptop gibt die Hinweise über den Lautsprecher aus, und ein UR3e von Universal Robots bewegt die Figuren.',
		modules: [
			{ t: 'Spiellogik und Sprachsteuerung', who: 'EMIR AK', tone: 'accent', stack: 'python-chess · gTTS · SpeechRecognition', pts: [
				'python-chess verwaltet die Stellung und prüft, ob ein Zug nach den Schachregeln erlaubt ist.',
				'Die Eröffnungsvariante ist als Zugfolge hinterlegt. Zu jedem Zug kann Chessica eine Erklärung vorlesen.',
				'Die Spracherkennung verarbeitet «Start» und «Help». Die Züge kommen aus der Bilderkennung.',
				'Weicht ein Zug von der Variante ab, gibt Chessica eine Rückmeldung und lässt den Arm die Figur zurücksetzen.'] },
			{ t: 'Bilderkennung', who: 'MICHAEL ROOS', tone: 'ink', stack: 'OpenCV · numpy · YAML config', pts: [
				'Die Kamera steht seitlich. Eine Perspektivkorrektur macht aus dem schrägen Bild eine Draufsicht.',
				'Die Software teilt das Bild in 64 Felder und erkennt die Würfel anhand von Farbe und Form.',
				'Aus zwei Aufnahmen ermittelt die Software Start- und Zielfeld. Das Ergebnis ist zum Beispiel h2f2.',
				'Ein separater Thread bricht die Bilderkennung ab, wenn er ein Hindernis erkennt.'] },
			{ t: 'Robotik', who: 'DAN LIVINGSTON', tone: 'paper', stack: 'UR3e · sockets · board_positions.json', pts: [
				'Zwei Netzwerkverbindungen steuern den UR3e: eine für den Arm, eine für den Greifer.',
				'Ein Skript berechnet für jedes der 64 Felder drei Positionen: über dem Feld, zum Greifen und zum Absetzen.',
				'Die berechneten Positionen stehen in einer JSON-Datei. Zur Kontrolle wurden sie in 2D und 3D dargestellt.',
				'Vordefinierte Haltungen (upright, init, watch player, watch board) machen sichtbar, worauf der Arm gerade ausgerichtet ist.'] }
		],
		hoodPics: [
			{ img: 'camera.jpg', alt: 'Entzerrte Draufsicht mit 64 beschrifteten Feldern. Markiert sind blaue Würfel auf den Reihen 7 und 8 und braune Würfel auf den Reihen 1 und 2.', cap: 'KAMERABILD · ENTZERRTE DRAUFSICHT MIT 64 FELDERN UND MARKIERTEN FIGUREN' },
			{ img: 'arm-positions.png', alt: '3D-Diagramm mit drei Positionen pro Feld: eine darüber und zwei nahe am Brett zum Greifen und Absetzen', cap: 'ROBOTERPOSITIONEN · ANFAHREN, GREIFEN UND ABSETZEN' }
		],
		mineLabel: '04 - MEIN BEITRAG',
		mineTitle: 'Was die Lektion steuert.',
		mineText: 'Ich habe die Klasse Game für den Lektionsablauf geschrieben, die Eröffnungsvariante hinterlegt und die Sprachfunktionen eingebunden. Die Spiellogik prüft die weissen Züge anhand der Variante und wählt daraus die Antworten für Schwarz.',
		flow: [
			['Game()', 'Startet Spiellogik, Sprachfunktionen, Kamera und Roboter. Der Arm richtet sich auf und wendet sich dann der Person am Brett zu.'],
			['listen_for_start()', 'Chessica stellt sich vor und wartet auf «start».'],
			['get_move_input()', 'Übernimmt den Zug von Weiss aus der Bilderkennung und prüft ihn anhand der Variante. Bei einer Abweichung meldet sich Chessica zu Wort und setzt die Figur zurück.'],
			['update_board()', 'Prüft, ob der Zug regelkonform ist, sagt ihn laut an («Pawn D4») und führt ihn aus.'],
			['Schwarz antwortet', 'Der Roboterarm spielt den nächsten Zug der Variante.']
		],
		side: [
			['listen_for_help()', 'Hört in einem eigenen Thread zu, während Weiss überlegt. Auf «Help» liest Chessica den Tipp für den nächsten Zug vor und gibt ihn auch als Text aus.'],
			['expand_san()', 'Schreibt die Schachnotation für die Sprachausgabe aus. Aus Nf3 wird «Knight F3».']
		],
		humanLabel: '02 - INTERAKTION',
		humanTitle: 'Ein Schnabel und zwei Augen.',
		humanText: 'Chessica sollte am Brett wie eine geduldige Schachlehrerin wirken. Wir haben dem Greifer Augen aufgeklebt und ihn zum Schnabel gemacht. An der Haltung des Arms lässt sich erkennen, ob Chessica spielt, zuhört oder beobachtet. Vor allem die gesprochenen Rückmeldungen sollen das Gegenüber persönlich ansprechen.',
		sketch: { img: 'pose-sketches.png', alt: 'Drei Skizzen mit einer Person und dem Roboterarm am Tisch. Beim Spielen ist der Arm über dem Brett, beim Zuhören ist er erhoben und der Greifer offen. Beim Beobachten oder Warten steht der Arm aufrecht.', cap: 'SKIZZEN ZUR KÖRPERHALTUNG · SPIELEN, ZUHÖREN, WARTEN ODER BEOBACHTEN' },
		human: [
			['VERBAL', 'Chessica erkennt Sprachbefehle mit Google Speech Recognition. Für Rückmeldungen und Tipps nutzt sie Google Text-to-Speech.'],
			['NONVERBAL', 'Die Haltung des Arms zeigt, worauf Chessica achtet. Beim Sprechen bewegt sich der Schnabel. Im Konzept waren auch Nicken und Kopfschütteln als Reaktion auf Züge vorgesehen. Der Prototyp erkennt keine Emotionen.'],
			['SICHERHEIT', 'Die Interaktion findet am Brett statt. Der UR3e hat eingebaute Funktionen zur Kollisionsminderung. Vor dem Auslesen prüft die Bilderkennung, ob zum Beispiel eine Hand auf dem Brett ist.']
		],
		resultLabel: '05 - ERGEBNIS',
		resultTitle: 'Eine Eröffnung ist spielbar.',
		result: [
			['WAS FUNKTIONIERT', 'Mit Chessica lässt sich eine Eröffnungsvariante durchspielen. Der Arm setzt die Figuren und nimmt die geplanten Haltungen ein. Die Software erkennt zuverlässig, welche Figur gezogen wurde.'],
			['WO ES HAKT', 'Die Bilderkennung braucht gleichbleibendes Licht. Selbst aus der Nähe versteht Chessica manche Sprachbefehle nicht. Die Hinderniserkennung reagiert langsam, und gelegentlich geht beim Start ein Befehl verloren.'],
			['NÄCHSTES MAL', 'Als Nächstes würden wir die Sicherheit verbessern und Bild- und Spracherkennung zuverlässiger machen. Dazu kämen weitere Eröffnungen und mehr Ausdruck während des Spiels.']
		],
		learnedLabel: 'ERKENNTNIS',
		learned: 'Einzeln liefen alle Module. Beim Zusammensetzen fehlten klare Schnittstellen. Die würden wir beim nächsten Mal früher festlegen.',
		learnedSub: 'Die Zusammenarbeit hat gut funktioniert, und wir sind mit dem Ergebnis sehr zufrieden. Ein bisschen mehr Zeit hätten wir trotzdem gern gehabt.',
		codeLabel: 'QUELLCODE',
		repo
	}
};
