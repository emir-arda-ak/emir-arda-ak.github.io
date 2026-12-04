/** Copy for /work/emirpi-boy/. EN = Case-EmirPiBoy (desktop design), DE = Case-EmirPiBoy-Mobile (German copy).
 * Everything shown ON the device screen (boot log, tabs, hints) is the app's own English UI and stays English. */

const code = [
	'// CRT-style tab transition: the screen collapses into a glowing',
	'// horizontal line, swaps content while invisible, then expands again.',
	'_scaleYAnim = TweenSequence<double>([',
	'  TweenSequenceItem(tween: Tween(begin: 1.0,  end: 0.02), weight: 40), // collapse',
	'  TweenSequenceItem(tween: Tween(begin: 0.02, end: 0.02), weight: 10), // swap tab',
	'  TweenSequenceItem(tween: Tween(begin: 0.02, end: 1.0),  weight: 50), // expand',
	']).animate(CurvedAnimation(parent: _crtCtrl, curve: Curves.easeInOut));',
	'',
	'AnimatedBuilder(',
	'  animation: _crtCtrl,',
	'  builder: (_, child) {',
	'    final scaleY = _scaleYAnim.value;',
	'    // Blur grows as scaleY shrinks: the band bleeds into a glowing line.',
	'    final blur = (1.0 - scaleY) * 14.0;',
	'    Widget content = Transform.scale(scaleY: scaleY, child: child);',
	'    if (blur > 0.3) content = ImageFiltered(',
	'        imageFilter: ImageFilter.blur(sigmaX: 0, sigmaY: blur), child: content);',
	'    return content;',
	'  },',
	'  child: tabContent,',
	')'
].join('\n');

const tabs = ['SYS', 'WX', 'DATA', 'RADIO', 'PET'];
const stepImgs = [null, 'step-desk.jpg', 'step-speaker.jpg', 'step-plate.jpg', 'step-knobs.jpg', 'step-straps.jpg'];
const stepPos = ['', 'center 40%', 'center 45%', 'center 55%', 'center 40%', 'center 50%'];
const shotImgs = ['screen-sys.png', 'screen-wx.png', 'screen-data.png', 'screen-radio.png', 'screen-pet.png'];

export default {
	en: {
		meta: 'EmirPi-Boy – Case study',
		brief: {
			label: 'Project details',
			contribution: 'A solo project: the Flutter app, the Python service for the knobs and the 3D-printed body.',
			partners: 'WORKSHOPS'
		},
		design: {
			zoom: 'Enlarge image',
			heroCap: 'ON THE FOREARM · WX TAB ON SCREEN',
			heroCaption: 'The EmirPi-Boy on the forearm.',
			resultTitle: 'It runs on the arm.',
			resultCaption: 'A visitor in front of the project wall with the poster and the iteration documentation.'
		},
		facts: [
			['YEAR', '2026'],
			['MY ROLE', 'Software + build'],
			['TECH', 'Flutter · Python · Raspberry Pi 4'],
			['HARDWARE', '480×320 display · 2 rotary encoders · battery']
		],
		team: [{ name: 'Emir Ak', role: 'SOFTWARE + BUILD' }],
		partners: [
			{ name: 'HSLU 3D printing workshop', role: 'WORKSHOP', logo: 'logo-hslu.png', alt: 'HSLU logo' },
			{ name: 'MediaDock', role: 'WORKSHOP', text: 'MD' }
		],
		try: {
			label: '01 — TRY IT',
			title: 'Take it for a spin.',
			text: 'The five screens of the Flutter app, rebuilt for the browser from its code. Same tabs, same boot log, same two encoders. No Raspberry Pi required.',
			steps: ['PRESS PWR', 'TOP KNOB: TABS', 'SIDE KNOB: CURSOR'],
			stepsMob: ['PRESS PWR', '◀ ▶: TABS', '▲ ▼: CURSOR'],
			stepsDone: 'ALL YOURS',
			stepDone: 'done',
			tipPwrOn: 'Switch on the UPS board',
			tipPwrOff: 'Switch it off again',
			tipK1: 'Drag ← → · switch tabs',
			tipK2: 'Drag ↑ ↓ · cursor · click · select',
			tipNoPower: 'Off. Press PWR first',
			tipIdle: 'Nothing to do on this screen',
			note: 'KEYBOARD: FOCUS A KNOB, THEN USE THE ARROW KEYS AND ENTER · RECREATED IN HTML · SAMPLE DATA',
			// touch screens: no keyboard part
			noteTouch: 'RECREATED IN HTML · SAMPLE DATA',
			dragTabs: '← DRAG → TABS',
			dragSide: ['↑ DRAG ↓', 'CLICK = X'],
			tabsLabel: 'TABS',
			cursorLabel: 'CURSOR',
			screenAria: 'EmirPi-Boy screen, recreated in HTML',
			k1Aria: 'Top encoder: drag sideways or use the arrow keys to switch tabs',
			k2Aria: 'Side encoder: drag up or down or use the arrow keys to move the cursor, click or press Enter to select',
			pwrAria: 'Power switch on the UPS board',
			prevTab: 'Previous tab',
			nextTab: 'Next tab',
			up: 'Cursor up',
			down: 'Cursor down',
			clickBtn: 'Click',
			select: 'Select (X)'
		},
		pitch: 'A wearable wrist computer in retro-futuristic style, built on a Raspberry Pi, with its own software and a pet that lives on it.',
		screensLabel: '02 — THE SCREENS',
		screensTitle: 'Five tabs, two knobs.',
		screensNote: 'REAL SCREENSHOTS · FLUTTER DEV BUILD',
		screensAria: 'App screens',
		fig: 'FIG.',
		scale: '480×320 ON THE DEVICE · SHOWN 1.73×',
		scaleSmall: '480×320 ON THE DEVICE',
		screens: [
			{ name: 'How the Pi is doing', body: 'CPU, RAM, disk, battery, core temperature and uptime, read from the Pi every two seconds.', cap: 'SYS · SYSTEM MONITOR', alt: 'SYS tab of the Flutter app: host name, CPU, RAM, disk and battery bars, core temperature and uptime' },
			{ name: 'What it is like outside', body: 'Finds its location by IP and pulls the forecast from Open-Meteo. Press X for hourly or 7-day.', cap: 'WX · WEATHER', alt: 'WX tab: pixel-art cloud, 17.2 °C cloudy in Dietikon, feels-like, wind, humidity, UV and an hourly forecast list' },
			{ name: 'My degree as a data file', body: 'My master’s programme as a data file: every module with its type and ECTS.', cap: 'DATA · MA MODULES', alt: 'DATA tab: list of the MA Digital Ideation modules with category, detail pane for the Core Module with 6 ECTS' },
			{ name: 'Seven stations, no static', body: 'Seven stations, from Study FM to Free WiFi. Each one named after a piece of student life.', cap: 'RADIO · STATIONS', alt: 'RADIO tab: track list with Deadline Radio playing and an equaliser visualisation' },
			{ name: 'Something that needs feeding', body: 'A virtual pet. Hunger runs out in two hours, happiness in three. Saved to disk, so it keeps ageing.', cap: 'PET · VAULT PET', alt: 'PET tab: smiling pixel vault pet, vitals for hunger, happiness and energy, actions feed, play, sleep' }
		],
		screensHint: 'Want to click through them yourself? Turn the knobs on the device above ↑',
		why: 'I’m a trained software developer. Building applications is what I know. Hardware, on the other hand, was mostly new territory for me, and this project was my way to change that.',
		whyLabel: '03 — WHY',
		processLabel: '04 — PROCESS',
		processTitle: 'From code to wrist.',
		codeAria: 'Flutter code of the CRT effect, scrollable',
		processAria: 'Build steps',
		stepWord: 'STEP',
		prevStep: 'Previous step',
		nextStep: 'Next step',
		steps: [
			{ title: 'Software in Flutter', body: 'One codebase: fullscreen kiosk app on the Pi, fixed 480×320 window on the Mac for development. Every tab switch plays a CRT effect: the screen collapses into a glowing line, swaps content while it is invisible, then expands again.' },
			{ title: 'First boot on the desk', body: 'Before anything went near my arm: Raspberry Pi 4 with the UPS HAT, the display on a ribbon cable and two EC11 rotary encoders, all loose on the table. A small Python service reads the encoders over GPIO and hands them to Flutter as key presses.', alt: 'Test setup on a desk: Raspberry Pi with UPS HAT and two battery cells, the display showing the PET tab, two loose rotary encoder modules and a keyboard' },
			{ title: 'Giving it a voice', body: 'Every turn of a knob chirps. A small speaker is mounted behind the display, fed by a little amplifier board.', alt: 'Close-up inside the black 3D-printed case: a round speaker behind a small amplifier board with colourful jumper wires' },
			{ title: 'Everything on one plate', body: 'Pi, UPS HAT with two 21700 cells and the display share a single 3D-printed base plate. The jumper wires still run in the open for now.', alt: 'Top view of the device on the forearm: battery pack and Pi on the left, display on the right, jumper wires on top' },
			{ title: 'Two knobs, two axes', body: 'One encoder sits on top of the display case and switches tabs, the second sits on its side and moves the cursor. Pressing it selects.', alt: 'Close-up of the display case with one rotary knob on top and one on the side' },
			{ title: 'Making it wearable', body: 'A padded base and two velcro straps hold it on the forearm. Printed and assembled in the HSLU 3D printing workshop and MediaDock.', alt: 'The EmirPi-Boy strapped to the forearm with velcro straps, resting on a table' }
		],
		resultLabel: '05 — RESULT',
		resultPics: [
			{ img: 'result-arm.jpg', pos: '50% 55%', alt: 'The EmirPi-Boy strapped to Emir’s forearm: Raspberry Pi with battery pack on the left, screen showing the weather tab on the right, rotary encoders on top and on the side' },
			{ img: 'result-wall.jpg', pos: '50% 62%', alt: 'A visitor tries the EmirPi-Boy on his arm in front of the project wall with the EMIRBOY PI poster and iteration documentation' }
		],
		works: ['WHAT WORKS', 'It runs on a Raspberry Pi 4 with only 2 GB of RAM and the stock Raspberry Pi OS. To my surprise, Flutter runs really smoothly on it.'],
		next: ['NEXT TIME', 'I would make the base plate wider instead of long. The centre of gravity sits in an awkward spot, so after wearing it for a while my arm starts to hurt.'],
		code,
		tabs,
		stepImgs,
		stepPos,
		shotImgs
	},
	de: {
		meta: 'EmirPi-Boy – Projektbericht',
		brief: {
			label: 'Projektdetails',
			contribution: 'Ich habe die Flutter-App und die Python-Anbindung der Drehgeber selbst entwickelt und das Gehäuse im 3D-Druck gefertigt.',
			partners: 'WERKSTÄTTEN'
		},
		design: {
			zoom: 'Bild vergrössern',
			heroCap: 'AM UNTERARM · WETTER-TAB (WX)',
			heroCaption: 'Der EmirPi-Boy am Unterarm.',
			resultTitle: 'Am Arm im Einsatz.',
			resultCaption: 'Ein Besucher probiert den EmirPi-Boy aus. Das Plakat und die Dokumentation dahinter zeigen, wie der Prototyp entstanden ist.'
		},
		facts: [
			['JAHR', '2026'],
			['MEINE ROLLE', 'Softwareentwicklung und Gerätebau'],
			['TECH', 'Flutter · Python · Raspberry Pi 4'],
			['HARDWARE', 'Display mit 480 × 320 Pixeln · 2 Drehgeber · Akku']
		],
		team: [{ name: 'Emir Ak', role: 'SOFTWAREENTWICKLUNG UND GERÄTEBAU' }],
		partners: [
			{ name: '3D-Druckwerkstatt der HSLU', role: 'WERKSTATT', logo: 'logo-hslu.png', alt: 'Logo der HSLU' },
			{ name: 'MediaDock', role: 'WERKSTATT', text: 'MD' }
		],
		try: {
			label: '01 — AUSPROBIEREN',
			title: 'Dreh an den Knöpfen.',
			text: 'Ich habe die fünf Tabs der Flutter-App für den Browser nachgebaut. Mit den beiden Drehknöpfen bedienst du das Gerät wie das Original, vom Startprotokoll bis zum virtuellen Haustier.',
			steps: ['PWR DRÜCKEN', 'KNOPF OBEN: TABS', 'KNOPF SEITLICH: CURSOR'],
			stepsMob: ['PWR DRÜCKEN', '◀ ▶: TABS', '▲ ▼: CURSOR'],
			stepsDone: 'JETZT BIST DU DRAN',
			stepDone: 'erledigt',
			tipPwrOn: 'Gerät einschalten',
			tipPwrOff: 'Wieder ausschalten',
			tipK1: '← → ziehen · Tabs wechseln',
			tipK2: '↑ ↓ ziehen: Cursor bewegen. Klicken: auswählen.',
			tipNoPower: 'Aus. Zuerst PWR drücken',
			tipIdle: 'In diesem Tab hat dieser Knopf keine Funktion',
			note: 'MIT TAB ZUM DREHKNOPF, MIT PFEILTASTEN UND ENTER BEDIENEN · BROWSERDEMO MIT BEISPIELDATEN',
			noteTouch: 'BROWSERDEMO MIT BEISPIELDATEN',
			dragTabs: '← ZIEHEN → TABS',
			dragSide: ['↑ ZIEHEN ↓', 'KLICK = X'],
			tabsLabel: 'TABS',
			cursorLabel: 'CURSOR',
			screenAria: 'Bildschirm des EmirPi-Boy, in HTML nachgebaut',
			k1Aria: 'Oberer Drehknopf. Ziehe nach links oder rechts oder nutze die Pfeiltasten, um den Tab zu wechseln.',
			k2Aria: 'Seitlicher Drehknopf. Ziehe nach oben oder unten oder nutze die Pfeiltasten, um den Cursor zu bewegen. Klicke, tippe oder drücke Enter zum Auswählen.',
			pwrAria: 'Ein- und Ausschalter auf der Stromversorgungsplatine',
			prevTab: 'Vorheriger Tab',
			nextTab: 'Nächster Tab',
			up: 'Cursor nach oben',
			down: 'Cursor nach unten',
			clickBtn: 'X',
			select: 'Auswählen (X)'
		},
		pitch: 'Ein Computer fürs Handgelenk im retrofuturistischen Stil. In dem Gehäuse steckt ein Raspberry Pi. Die Software habe ich selbst geschrieben. Ein virtuelles Haustier wohnt auch darin.',
		screensLabel: '02 — DIE APP',
		screensTitle: 'Fünf Tabs, zwei Drehknöpfe.',
		screensNote: 'SCREENSHOTS AUS DER FLUTTER-ENTWICKLUNGSVERSION',
		screensAria: 'Tabs der App',
		fig: 'ABB.',
		scale: 'GERÄTEAUFLÖSUNG 480 × 320 · HIER 1,73-FACH VERGRÖSSERT',
		scaleSmall: 'GERÄTEAUFLÖSUNG 480 × 320',
		screens: [
			{ name: 'Wie es dem Pi geht', body: 'Die App liest alle zwei Sekunden die CPU- und RAM-Auslastung, die Laufwerksbelegung, den Akkustand, die Prozessortemperatur und die Betriebszeit direkt vom Pi aus.', cap: 'SYS · SYSTEMMONITOR', alt: 'SYS-Tab der Flutter-App mit Hostname, Balken für CPU, RAM, Laufwerk und Akku sowie Prozessortemperatur und Betriebszeit' },
			{ name: 'Wie es draussen aussieht', body: 'Die App schätzt den Standort anhand der IP-Adresse und ruft die Vorhersage von Open-Meteo ab. Mit X wechselst du zwischen der Stundenansicht und der Vorschau für sieben Tage.', cap: 'WX · WETTER', alt: 'WX-Tab mit Pixelwolke und Wetter für Dietikon: 17,2 °C und bewölkt. Dazu gefühlte Temperatur, Wind, Luftfeuchtigkeit, UV-Index und Stundenprognose.' },
			{ name: 'Mein Studium als Datei', body: 'In einer Datei stecken alle Module meines Masterstudiums, jeweils mit Modultyp und ECTS-Punkten.', cap: 'DATA · MA-MODULE', alt: 'DATA-Tab mit den Modulen des MA Digital Ideation nach Kategorie. Geöffnet ist das Core Module mit 6 ECTS-Punkten.' },
			{ name: 'Sieben Sender, kein Rauschen', body: 'Sieben Sender von Study FM bis Free WiFi. Ihre Namen stammen aus dem Studienalltag.', cap: 'RADIO · SENDER', alt: 'RADIO-Tab mit Senderliste. Deadline Radio läuft, daneben zeigt ein Equalizer den Ton an.' },
			{ name: 'Ein Mitbewohner mit Hunger', body: 'Das virtuelle Haustier braucht Futter und Beschäftigung. Ein voller Sättigungsbalken reicht für zwei Stunden, ein voller Launebalken für drei. Die App speichert seinen Zustand, damit es weiter altern kann.', cap: 'PET · VAULT PET', alt: 'PET-Tab mit einem lächelnden Pixelhaustier, Balken für Sättigung, Laune und Energie sowie Aktionen zum Füttern, Spielen und Schlafen' }
		],
		screensHint: 'Probier die Tabs selbst aus. Die Drehknöpfe findest du am Gerät weiter oben. ↑',
		why: 'Ich bin gelernter Softwareentwickler und weiss, wie man eine App baut. Bei Hardware hatte ich noch wenig Erfahrung. Mit dem EmirPi-Boy wollte ich lernen, auch das Gerät dazu selbst zu bauen.',
		whyLabel: '03 — WARUM',
		processLabel: '04 — ENTWICKLUNG',
		processTitle: 'Vom Code ans Handgelenk.',
		codeAria: 'Scrollbarer Flutter-Code für den Röhreneffekt',
		processAria: 'Schritte vom Code zum Gerät',
		stepWord: 'SCHRITT',
		prevStep: 'Vorheriger Schritt',
		nextStep: 'Nächster Schritt',
		steps: [
			{ title: 'Software in Flutter', body: 'Dieselbe Flutter-App läuft auf dem Pi im Vollbild und auf dem Mac zur Entwicklung in einem festen Fenster mit 480 × 320 Pixeln. Beim Wechsel des Tabs zieht sich das Bild wie bei einem alten Röhrenmonitor zu einer leuchtenden Linie zusammen. In diesem Moment wechselt die App den Inhalt. Dann öffnet sich das Bild wieder.' },
			{ title: 'Der erste Start auf dem Tisch', body: 'Für den ersten Test lagen der Raspberry Pi 4 mit Akkuplatine (UPS HAT), das Display am Flachbandkabel und die zwei EC11-Drehgeber lose auf dem Tisch. Ein kleiner Python-Dienst liest die Signale der Drehgeber über die GPIO-Pins ein und gibt sie als Tastendrücke an die Flutter-App weiter.', alt: 'Testaufbau auf einem Tisch: Raspberry Pi mit UPS HAT und zwei Akkuzellen, das Display zeigt den PET-Tab, dazu zwei lose Drehgebermodule und eine Tastatur' },
			{ title: 'Eine Stimme', body: 'Bei jeder Rastung der Drehknöpfe ertönt ein kurzes Zirpen. Der Lautsprecher sitzt hinter dem Display und ist an eine kleine Verstärkerplatine angeschlossen.', alt: 'Innenansicht des schwarzen 3D-Druckgehäuses mit rundem Lautsprecher, Verstärkerplatine und bunten Steckkabeln' },
			{ title: 'Alles auf einer Platte', body: 'Pi, UPS HAT mit zwei 21700-Akkuzellen und Display sitzen auf einer gemeinsamen Grundplatte aus dem 3D-Drucker. Die Steckkabel verlaufen bei diesem Prototyp noch offen.', alt: 'Draufsicht auf das Gerät am Unterarm: Akkupack und Pi links, Display rechts, offen verlegte Steckkabel dazwischen' },
			{ title: 'Drehen und drücken', body: 'Mit dem oberen Drehknopf wechselst du den Tab. Der seitliche bewegt den Cursor. Drückst du ihn, bestätigst du die Auswahl.', alt: 'Nahaufnahme des Displaygehäuses mit einem Drehknopf oben und einem an der Seite' },
			{ title: 'Befestigung am Arm', body: 'Eine gepolsterte Auflage und zwei Klettbänder halten das Gerät am Unterarm. Gedruckt und zusammengebaut habe ich es in der 3D-Druckwerkstatt der HSLU und im MediaDock.', alt: 'Der EmirPi-Boy ist mit Klettbändern am Unterarm befestigt. Der Arm liegt auf einem Tisch.' }
		],
		resultLabel: '05 — ERGEBNIS',
		resultPics: [
			{ img: 'result-arm.jpg', pos: '50% 55%', alt: 'Der EmirPi-Boy an Emirs Unterarm: Raspberry Pi mit Akkupack links, Display mit dem Wetter-Tab rechts, Drehgeber oben und an der Seite' },
			{ img: 'result-wall.jpg', pos: '50% 62%', alt: 'Ein Besucher trägt den EmirPi-Boy am Unterarm. Dahinter hängen das EMIRBOY-PI-Plakat und die Dokumentation der einzelnen Prototypen.' }
		],
		works: ['WAS FUNKTIONIERT', 'Im EmirPi-Boy steckt ein Raspberry Pi 4 mit nur 2 GB RAM und einem Raspberry Pi OS in der Standardkonfiguration. Ich war überrascht, wie flüssig die Flutter-App darauf läuft.'],
		next: ['NÄCHSTES MAL', 'Die nächste Grundplatte würde ich breiter und kürzer bauen. Der Schwerpunkt liegt beim Prototyp ungünstig. Nach einer Weile tut mir deshalb der Arm weh.'],
		code,
		tabs,
		stepImgs,
		stepPos,
		shotImgs
	}
};
