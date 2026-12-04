/**
 * The EmirPoints claw machine (home page, after a jackpot): the offer under the knob, the machine,
 * the six plush prizes and their one-liners. Text on the machine's own panel (brand, GRIP, TRIES) is
 * device UI and stays English in every language.
 */
export default {
	en: {
		offer: 'Redeem points',
		offerKicker: 'Only today',
		expired: 'Offer expired.',
		aria: 'Claw machine',
		hint: 'Lever or ← → to move, then Grab.',
		left: 'Move the claw left',
		right: 'Move the claw right',
		lever: 'Lever: move the claw with ← →',
		grab: 'Grab',
		close: 'Close',
		fee: '6 200 EP = 3 tries × 2 000 + 200 service fee',
		ready: 'Insert coin: done. Aim, then grab.',
		slip1: 'Slipped. Grip 47 %. As advertised.',
		slip2: 'So close. That was the plan.',
		win: 'The perfectionist recalibrated. You win: {name}.',
		// after a win: where the plush went
		where: 'Your plush now sits next to the knob on the home page.',
		noTries: 'No tries left. Spin the knob for another jackpot.',
		soldOut: 'Sold out. The perfectionist is reordering.',
		shelf: 'Your prizes',
		show: 'Show {name}',
		remove: 'Put {name} away',
		prizes: {
			emir: { name: 'Mini-Emir', line: 'Introverted. Will not make eye contact.' },
			level: { name: 'Spirit level', line: 'Still reads 0.0°. Of course.' },
			pawn: { name: 'Pawn', line: 'Plays the London System. Every time.' },
			dumbbell: { name: 'Dumbbell', line: 'Filled with cotton. Still feels like progress.' },
			keycap: { name: 'Keycap', line: 'One key. The rest of the keyboard is on order.' },
			ak: { name: 'AK cushion', line: 'Turns 62°. Then stops.' }
		}
	},
	de: {
		offer: 'Punkte einlösen',
		offerKicker: 'Nur heute',
		expired: 'Angebot abgelaufen.',
		aria: 'Greifautomat',
		hint: 'Bewege den Greifer mit dem Hebel oder ← →. Drücke dann auf «Greifen».',
		left: 'Greifer nach links bewegen',
		right: 'Greifer nach rechts bewegen',
		lever: 'Steuerhebel: Greifer mit ← → bewegen',
		grab: 'Greifen',
		close: 'Schliessen',
		fee: '6 200 EP = 3 Versuche × 2 000 + 200 Servicegebühr',
		ready: 'Münze eingeworfen. Jetzt zielen und zugreifen.',
		slip1: 'Abgerutscht. Greifkraft: 47 %. Stand ja dran.',
		slip2: 'Fast geschafft. Genau so war’s geplant.',
		win: 'Der Perfektionist hat nachjustiert. Gewonnen: {name}.',
		where: 'Dein Gewinn sitzt jetzt neben dem Drehknopf auf der Startseite.',
		noTries: 'Alle Versuche aufgebraucht. Drehe den Knopf für die nächste Chance auf einen Jackpot.',
		soldOut: 'Ausverkauft. Der Perfektionist bestellt nach.',
		shelf: 'Deine Gewinne',
		show: '{name} zeigen',
		remove: '{name} wegräumen',
		prizes: {
			emir: { name: 'Mini-Emir', line: 'Introvertiert. Vermeidet Blickkontakt.' },
			level: { name: 'Wasserwaage', line: 'Zeigt immer noch 0,0°. Natürlich.' },
			pawn: { name: 'Bauer', line: 'Spielt das Londoner System. Jedes Mal.' },
			dumbbell: { name: 'Hantel', line: 'Mit Watte gefüllt. Fühlt sich trotzdem nach Fortschritt an.' },
			keycap: { name: 'Tastenkappe', line: 'Eine Taste. Der Rest der Tastatur ist bestellt.' },
			ak: { name: 'AK-Kissen', line: 'Dreht sich um 62°. Dann ist Schluss.' }
		}
	}
};
