/** Contact handles. No e-mail address on the site, on purpose (2026-12-04): LinkedIn and GitHub only. */
export const contact = {
	linkedin: { label: 'Emir Ak', url: 'https://www.linkedin.com/in/emir-ak-2a0b48106/' },
	github: { label: 'emir-arda-ak', url: 'https://github.com/emir-arda-ak' }
};

/** Main navigation (no numbers since the redesign of 2026-12-02). */
export const navItems = [
	{ id: 'home', path: '/' },
	{ id: 'work', path: '/work/' },
	{ id: 'career', path: '/career/' },
	{ id: 'manual', path: '/manual/' },
	{ id: 'hobbies', path: '/hobbies/' }
];

/** Case studies (pages follow in round 2). */
/** page: true = the case study has its own route (src/routes/work/<slug>/), the rest still use the stub */
export const projects = [
	{ slug: 'emirpi-boy', title: 'EmirPi-Boy', year: '2026', page: true },
	{ slug: 'material-array', title: 'Material Array', year: '2026', page: true },
	{ slug: 'digikick', title: 'DigiKick', year: '2026', page: true },
	{ slug: 'chessica', title: 'Chessica', year: '2025', page: true },
	{ slug: 'linkedindigestion', title: 'LinkedIndigestion', year: '2026', page: true },
	{ slug: 'bewerbmich', title: 'Master Research Thesis', year: '2026', page: true },
	{ slug: 'kampf-um-granada', title: 'Kampf um Granada', year: '2023', page: true },
	{ slug: 'tells-armory', title: 'Tells Armory', year: '2025', page: true }
];
