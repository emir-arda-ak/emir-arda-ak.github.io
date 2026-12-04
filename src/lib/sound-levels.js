/**
 * One loudness for the whole site. Every sound effect gets a trim here (dB), so a gag, a
 * minigame and a page click land at about the same volume, whatever gains the sound itself uses.
 *
 * How the trims were found: each sound played once in the browser into a silent meter
 * (roughly K-weighted, loudest 100 ms window), then trimmed to its tier:
 *   EVENT  -32 dB  something happens: a click that does a thing, a gag, a minigame moment
 *   RUN    -38 dB  repeats or runs on while you act: typing, the siren, the printer, page shutter
 *   TICK   -44 dB  hover and step feedback, anything that fires many times in a row
 * A new sound: measure it the same way and add its line. Keys are module.function(.variant).
 * Each sound module applies the trim through its own `speakers(c)` output.
 */
const TRIM = {
	// $lib/sfx.js
	'sfx.tearSound': -10.5, // EVENT
	'sfx.peelSound': -1, // EVENT
	'sfx.coverSound': -12.5, // TICK (hover on the manual link)
	'sfx.knobClick': -4.5, // EVENT
	'sfx.navClick': 0.5, // TICK
	'sfx.slideClick': 2.5, // TICK
	'sfx.bulbSound.flicker': 1.5, // EVENT
	'sfx.bulbSound.pop': -23, // EVENT
	'sfx.bulbSound.screw': 4, // EVENT
	'sfx.bulbSound.on': -7.5, // EVENT
	'sfx.hoverTick': -2, // TICK
	'sfx.spinTick': -7.5, // TICK
	'sfx.coinClink': -7, // TICK
	'sfx.jackpotFanfare': -1, // EVENT
	'sfx.tapeSound.slap': -2, // EVENT
	'sfx.tapeSound.rip': 0, // EVENT
	'sfx.paperSound.mess': 0.5, // EVENT
	'sfx.paperSound.tidy': 7.5, // EVENT
	'sfx.shutterClack': 5, // RUN (every page change)
	'sfx.levelTick': -4.5, // TICK
	'sfx.printSound': -5, // RUN
	'sfx.sirenStart': 4.5, // RUN
	'sfx.stampThud': 4, // EVENT
	'sfx.kaChing': 1.5, // EVENT
	'sfx.clawHum': 4, // RUN
	'sfx.wahWah': 8, // EVENT
	// career/flap.js
	'flap.clack': 2.5, // RUN
	// case-emirpi/audio.js
	'emirpi.chirp': -0.5, // RUN (every device button)
	// manual/flipSound.js
	'manual.flipSound': 4.5, // EVENT
	'manual.cardSound': 6, // EVENT
	'manual.pen': 0.5, // RUN
	'manual.stampSound': -8, // EVENT
	'manual.deviceBeep.tick': 3.5, // TICK
	'manual.deviceBeep.done': 6, // EVENT
	// hobbies/sound.js
	'hob.bookPull': -11.5, // TICK
	'hob.bookFlip': -2, // TICK (hover along the shelf)
	'hob.bookOpen': -1, // EVENT
	'hob.gymGrip': 3, // EVENT
	'hob.gymHold': 2, // RUN
	'hob.gymRep': -9, // EVENT
	'hob.gymFail': -11, // EVENT
	'hob.plateSwap': -2.5, // EVENT
	'hob.partHover': 7.5, // TICK
	'hob.partInstall.cpu': 7, // EVENT
	'hob.partInstall.ram': 7, // EVENT
	'hob.partInstall.gpu': -5, // EVENT
	'hob.partInstall.psu': -9, // EVENT
	'hob.priceNope': 1.5, // EVENT
	'hob.powerDead': 9, // EVENT
	'hob.powerSwitch.on': 2, // EVENT
	'hob.powerSwitch.off': 8, // EVENT
	'hob.ballSet': -5, // TICK (hover on the ball)
	'hob.penalty': -10, // EVENT
	'hob.tvZap': 3.5, // EVENT
	'hob.guideBlip': 4.5, // TICK
	'hob.caseTap': 3.5, // TICK
	'hob.gameOut': 2, // EVENT
	'hob.gameBack': 2, // EVENT
	'hob.kbCase.black': -10.5, // EVENT
	'hob.kbCase.white': -7, // EVENT
	'hob.kbCase.other': -4.5, // EVENT
	'hob.kbSwitches': 3, // EVENT
	'hob.kbBrush': 15, // RUN
	'hob.kbLubeDone': 0.5, // EVENT
	'hob.kbCaps': 9.5, // EVENT
	'hob.keyClick.linear': -10.5, // RUN (typing)
	'hob.keyClick.tactile': -7.5, // RUN
	'hob.keyClick.clicky': -15.5, // RUN
	'hob.keyClick.space': -6.5, // RUN
	'hob.kaChing': -5, // EVENT
	'hob.chessMove': 0, // EVENT
	'hob.chessLift': 13.5, // TICK
	'hob.chessNope': -1, // EVENT
	'hob.chessMate': 0 // EVENT
};

/** Linear gain for a sound's key; unknown keys play as they are. @param {string} key */
export function level(key) {
	const db = /** @type {Record<string, number>} */ (TRIM)[key];
	return db ? 10 ** (db / 20) : 1;
}
