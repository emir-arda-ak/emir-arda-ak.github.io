/** Language-neutral data for the hobbies page. Copy lives in $lib/i18n/pages/hobbies.js. */

/** [title, author, series, spineWidth, spineHeight, colour ('ink' | 'paper' | 'accent'), rating (number | 'NOW' | 'TBR')] */
export const books = [
	['Red Rising', 'Pierce Brown', 'RED RISING #1', 50, 262, 'ink', 8],
	['Golden Son', 'Pierce Brown', 'RED RISING #2', 46, 248, 'ink', 9.5],
	['Morning Star', 'Pierce Brown', 'RED RISING #3', 54, 270, 'ink', 9],
	['Iron Gold', 'Pierce Brown', 'RED RISING #4', 56, 280, 'ink', 7],
	['Dark Age', 'Pierce Brown', 'RED RISING #5', 60, 286, 'ink', 9],
	['Light Bringer', 'Pierce Brown', 'RED RISING #6', 62, 292, 'ink', 'NOW'],
	['Fourth Wing', 'Rebecca Yarros', 'EMPYREAN #1', 48, 240, 'paper', 8.5],
	['Iron Flame', 'Rebecca Yarros', 'EMPYREAN #2', 54, 252, 'paper', 7],
	['Onyx Storm', 'Rebecca Yarros', 'EMPYREAN #3', 58, 258, 'paper', 8],
	['Threshing Day', 'Rebecca Yarros', 'EMPYREAN STORIES', 44, 236, 'paper', 'TBR'],
	['Starside', 'Alex Aster', 'STARSIDE #1', 46, 232, 'accent', 'TBR']
];

/** Original publisher covers, stored locally. Keys keep artwork tied to titles when the shelf changes. */
export const bookCovers = {
	'Red Rising': { file: 'red-rising', width: 299, height: 450, publisher: 'Del Rey', source: 'https://images.penguinrandomhouse.com/cover/9780345539809' },
	'Golden Son': { file: 'golden-son', width: 299, height: 450, publisher: 'Del Rey', source: 'https://images.penguinrandomhouse.com/cover/9780345539830' },
	'Morning Star': { file: 'morning-star', width: 304, height: 450, publisher: 'Del Rey', source: 'https://images.penguinrandomhouse.com/cover/9780345539861' },
	'Iron Gold': { file: 'iron-gold', width: 304, height: 450, publisher: 'Del Rey', source: 'https://images.penguinrandomhouse.com/cover/9780425285930' },
	'Dark Age': { file: 'dark-age', width: 306, height: 450, publisher: 'Del Rey', source: 'https://images.penguinrandomhouse.com/cover/9780425285961' },
	'Light Bringer': { file: 'light-bringer', width: 301, height: 450, publisher: 'Del Rey', source: 'https://images.penguinrandomhouse.com/cover/9780425285992' },
	'Fourth Wing': { file: 'fourth-wing', width: 400, height: 600, publisher: 'Red Tower Books', source: 'https://entangledpublishing.com/books/fourth-wing' },
	'Iron Flame': { file: 'iron-flame', width: 400, height: 600, publisher: 'Red Tower Books', source: 'https://entangledpublishing.com/books/iron-flame' },
	'Onyx Storm': { file: 'onyx-storm', width: 333, height: 500, publisher: 'Red Tower Books', source: 'https://entangledpublishing.com/books/onyx-storm' },
	'Threshing Day': { file: 'threshing-day', width: 353, height: 529, publisher: 'Red Tower Books', source: 'https://entangledpublishing.com/books/threshing-day' },
	'Starside': { file: 'starside', width: 300, height: 450, publisher: 'Bloomsbury', source: 'https://www.bloomsbury.com/uk/starside-9781037202377/' }
};

/**
 * Mate-in-2 puzzle for the chess module, white to move. Stand-in position (checked with a chess
 * engine: one key move, every black defence still allows mate). Swap in a position from Emir's own
 * games: FEN + the key move(s) as [from, to] square names. Any mating second move is accepted.
 */
export const puzzle = { fen: '1Q6/8/8/7p/8/k2K1P2/5Np1/8 w - - 0 1', keys: [['d3', 'c3']] };

/** Static Chess.com snapshot (live API is a later round). */
export const chess = { rapid: 1697, more: [['BLITZ', 1673], ['BULLET', 1435], ['DAILY', 998]] };

/** [kind key, title, year, favourite, image, vertical focus] */
export const channels = [
	['series', 'AVATAR: THE LAST AIRBENDER', '2005', true, 'tv-avatar', '30%'],
	['series', 'DAREDEVIL', '2015', true, 'tv-daredevil', '30%'],
	['film', 'THE MATRIX', '1999', true, 'tv-matrix', '55%'],
	['series', 'ARCANE', '2021', false, 'tv-arcane', '35%'],
	['series', 'CYBERPUNK: EDGERUNNERS', '2022', false, 'tv-edgerunners', '30%'],
	['series', 'DAREDEVIL: BORN AGAIN', '2025', false, 'tv-born-again', '30%'],
	['series', 'PRISON BREAK', '2005', false, 'tv-prison-break', '30%'],
	['mini', "THE QUEEN'S GAMBIT", '2020', false, 'tv-queens-gambit', '20%'],
	['series', 'THE MENTALIST', '2008', false, 'tv-mentalist', '25%'],
	['film', 'THE DARK KNIGHT', '2008', false, 'tv-dark-knight', '42%'],
	['film', 'BLADE RUNNER 2049', '2017', false, 'tv-blade-runner', '40%'],
	['film', 'TOP GUN: MAVERICK', '2022', false, 'tv-top-gun', '30%']
];

/** Favourite games. `key` is the page theme it switches on. */
export const games = [
	{ key: 'elden', name: 'Elden Ring', meta: '2022 · ACTION · RPG', dev: 'FROMSOFTWARE' },
	{ key: 'gta6', name: 'Grand Theft Auto VI', meta: '2026 · ACTION · ADVENTURE', dev: 'ROCKSTAR GAMES', digital: true },
	{ key: 'cyber', name: 'Cyberpunk 2077', meta: '2020 · RPG', dev: 'CD PROJEKT RED' },
	{ key: 'detroit', name: 'Detroit: Become Human', meta: '2018 · ACTION · ADVENTURE', dev: 'QUANTIC DREAM' },
	{ key: 'ds2', name: 'Death Stranding 2: On the Beach', meta: '2025 · ACTION · ADVENTURE', dev: 'KOJIMA PRODUCTIONS' },
	{ key: 'valheim', name: 'Valheim', meta: '2021 · ACTION · ADVENTURE', dev: 'IRON GATE AB' },
	{ key: 'minecraft', name: 'Minecraft', meta: '2011 · SANDBOX · SURVIVAL', dev: 'MOJANG STUDIOS' },
	{ key: 'mw2', name: 'Call of Duty: Modern Warfare 2 (2009)', meta: '2009 · ACTION', dev: 'INFINITY WARD' },
	{ key: 'itt', name: 'It Takes Two', meta: '2021 · ACTION · ADVENTURE', dev: 'HAZELIGHT STUDIOS' },
	{ key: 'pokemon', name: 'Pokémon Emerald', meta: '2004 · RPG · GAME BOY ADVANCE', dev: 'GAME FREAK', cart: true },
	{ key: 'doglife', name: "Dog's Life", meta: '2003 · ADVENTURE · PLAYSTATION 2', dev: 'FRONTIER DEVELOPMENTS', note: true }
];

/**
 * Wallpaper + colours per theme. Phones (`mpos`, `msize`, `mimg`): the hero is upright, so each
 * wallpaper is framed to put its subject to the right of the game case, above the text.
 * Tablets, only where the phone or desktop framing hides the subject behind the case:
 * `tpos`/`tsize`/`tgrid` (portrait: phone layout on a wide card), `lpos`/`lsize`/`lgrid` (landscape: desktop layout, short row).
 * `accent` = page accent while the theme is on,
 * `gAccent` = accent inside the games module. Images live in static/img/hobbies/.
 */
export const themes = {
	elden: {
		accent: '#D8B460', gAccent: '#B9C8FF', img: 'bg-elden.jpg', pos: 'center center', mpos: '43% center',
		credit: 'YouTube', creditUrl: 'https://i.ytimg.com/vi/AkBwDB-EAPw/maxresdefault.jpg'
	},
	cyber: {
		accent: '#FCEE0A', gAccent: '#FCEE0A', img: 'bg-cyber.jpg', pos: '32% center', size: 'auto 100%', mpos: '52% center',
		credit: 'cyberpunk.net', creditUrl: 'https://www.cyberpunk.net/hu/en/cyberpunk-2077'
	},
	detroit: {
		accent: '#1F9BDE', gAccent: '#5BB8FF', img: 'bg-detroit.jpg', pos: '44% center', size: 'auto 100%', mpos: '0% center',
		// tablets: Kara between the disc and the text instead of behind the case
		tpos: '200px 10%', tsize: 'auto 120%', lpos: '75% center',
		base: '#11110f', rgb: '17,17,15', credit: 'Alpha Coders',
		creditUrl: 'https://wall.alphacoders.com/big.php?i=921118'
	},
	ds2: {
		accent: '#FFB21A', gAccent: '#E3B65A', img: 'bg-ds2.jpg', pos: 'center 72%', mpos: '21% 100%', msize: 'auto 140%', base: '#0c0f12', rgb: '12,15,18',
		// one more layer of dark behind the text
		grid: 'linear-gradient(90deg, rgba(12,15,18,0) 0%, rgba(12,15,18,0) 42%, rgba(12,15,18,0.72) 58%, rgba(12,15,18,0.72) 100%)',
		mgrid: 'linear-gradient(180deg, rgba(12,15,18,0) 0%, rgba(12,15,18,0.1) 44%, rgba(12,15,18,0.82) 58%, rgba(12,15,18,0.82) 100%)',
		credit: 'Kojima Productions / SIE', creditUrl: 'https://www.playstation.com/en-us/games/death-stranding-2-on-the-beach/'
	},
	valheim: {
		accent: '#DD6119', gAccent: '#E06A22', img: 'bg-valheim.jpg', pos: '0% 100%', size: 'auto 169%', mpos: '36% 100%', msize: 'auto 125%', base: '#061314', rgb: '6,19,20',
		credit: 'WallpapersDen', creditUrl: 'https://images.wallpapersden.com/image/download/valheim-game_bGtoaWiUmZqaraWkpJRnamVlrWZqamc.jpg'
	},
	minecraft: {
		accent: '#5DB531', gAccent: '#8BD450', img: 'bg-minecraft.jpg', pos: 'center 45%', mpos: '59% center', base: '#0f1a10', rgb: '10,22,12',
		credit: 'Reddit r/wallpaper', creditUrl: 'https://www.reddit.com/r/wallpaper/comments/1rg6ct7/minecraft_scenery_2560x1440/'
	},
	mw2: {
		accent: '#9FD356', gAccent: '#E8B92F', img: 'bg-mw2.jpg', mimg: 'bgm-mw2.jpg', pos: 'center 0%', mpos: '54% center', base: '#10100e', rgb: '16,16,14',
		credit: 'WallpaperSafari', creditUrl: 'https://wallpapersafari.com/w/YEexcT'
	},
	itt: {
		accent: '#F29B38', gAccent: '#FFB65C', img: 'bg-itt.jpg', pos: 'center 18%', mpos: '37% center', base: '#120e26', rgb: '18,14,38',
		credit: 'Interface In Game', creditUrl: 'https://interfaceingame.com/screenshots/it-takes-two-4/'
	},
	pokemon: {
		accent: '#2FBF71', gAccent: '#3DDC97', img: 'bg-pokemon.png', pixel: true, pos: '-48px -432px', size: '1440px 960px',
		grid: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.3) 0 1px, transparent 1px 6px), repeating-linear-gradient(90deg, rgba(0,0,0,0.3) 0 1px, transparent 1px 6px)',
		mpos: '-284px -320px', msize: '960px 640px',
		// tablets: Rayquaza's ring right of the cartridge, the logo above and the copyright line below
		// stay out of the card (landscape: 10× and anchored to the bottom edge, whatever the card height)
		lpos: '-780px calc(100% + 170px)', lsize: '2400px 1600px', lgrid: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.3) 0 1px, transparent 1px 10px), repeating-linear-gradient(90deg, rgba(0,0,0,0.3) 0 1px, transparent 1px 10px)',
		tpos: '-464px -640px', tsize: '1920px 1280px', tgrid: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.3) 0 1px, transparent 1px 8px), repeating-linear-gradient(90deg, rgba(0,0,0,0.3) 0 1px, transparent 1px 8px)',
		mgrid: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgba(0,0,0,0.28) 0 1px, transparent 1px 4px)',
		base: '#071a17', rgb: '7,26,23'
	},
	doglife: {
		accent: '#F6B93B', gAccent: '#F28C28', img: 'bg-doglife.jpg', mimg: 'bgm-doglife.jpg', pos: 'center 55%', mpos: '38% center', base: '#14100b', rgb: '20,16,11',
		credit: 'xTimelessGaming / YouTube', creditUrl: 'https://www.youtube.com/watch?v=rsHANLoTgo4'
	},
	gta6: {
		accent: '#FFB52E', gAccent: '#FFB52E', img: 'bg-gta6.jpg', pos: '30% center', mpos: '24% center', base: '#7d1468', rgb: '125,20,104',
		// the official palms, recoloured to pink; a deeper pink behind the text
		grid: 'linear-gradient(90deg, rgba(125,20,104,0) 0%, rgba(125,20,104,0) 36%, rgba(125,20,104,0.7) 56%, rgba(125,20,104,0.7) 100%)',
		mgrid: 'linear-gradient(180deg, rgba(125,20,104,0) 0%, rgba(125,20,104,0.1) 30%, rgba(125,20,104,0.8) 50%, rgba(125,20,104,0.8) 100%)',
		credit: 'Rockstar Games / GTABase', creditUrl: 'https://www.gtabase.com/gta-6/artworks/'
	}
};
