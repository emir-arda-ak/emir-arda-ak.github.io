import EmirPiBoy from './art/EmirPiBoy.svelte';
import MaterialArray from './art/MaterialArray.svelte';
import DigiKick from './art/DigiKick.svelte';
import Chessica from './art/Chessica.svelte';
import LinkedIndigestion from './art/LinkedIndigestion.svelte';
import KampfUmGranada from './art/KampfUmGranada.svelte';
import BewerbMich from './art/BewerbMich.svelte';

/**
 * The 8 projects on the wall, in design order.
 * skin: poster paper (dark | night | white | paper | accent). rot/dy: desktop wall placement,
 * mrot/ml: phone placement (ml = left offset in px at 390 px, scaled down on narrower screens).
 * tape: inline style for the tape strip (percent of poster width), null = no tape.
 * aw: art width (share of poster width), long: smaller title for long names.
 */
export const projects = [
	{ slug: 'emirpi-boy', n: '01', title: 'EmirPi-Boy', lines: ['EmirPi-', 'Boy'], year: '2026', cat: 'hardware', skin: 'dark', rot: -4, dy: 10, mrot: -3, ml: 20, art: EmirPiBoy, aw: 0.84, tape: 'left:33.3%;transform:rotate(4deg)' },
	{ slug: 'material-array', n: '02', title: 'Material Array', lines: ['Material', 'Array'], year: '2026', cat: 'web', skin: 'white', rot: 3, dy: 80, mrot: 2.5, ml: 64, art: MaterialArray, aw: 0.8, tape: 'left:10%;transform:rotate(-6deg);background:color-mix(in srgb,var(--accent) 75%,transparent)' },
	{ slug: 'digikick', n: '03', title: 'DigiKick', lines: ['Digi-', 'Kick'], year: '2026', cat: 'research', skin: 'white', rot: -2, dy: 0, mrot: -2, ml: 28, art: DigiKick, aw: 0.73, tape: 'right:13.3%;transform:rotate(5deg)' },
	{ slug: 'chessica', n: '04', title: 'Chessica', lines: ['Chess-', 'ica'], year: '2025', cat: 'hardware', skin: 'paper', rot: 4, dy: 60, mrot: 3, ml: 58, art: Chessica, aw: 0.85, tape: 'left:36.7%;transform:rotate(-3deg);background:color-mix(in srgb,var(--accent) 75%,transparent)' },
	{ slug: 'linkedindigestion', n: '05', title: 'LinkedIndigestion', lines: ['Linked-', 'Indigestion'], year: '2026', cat: 'web', skin: 'white', rot: 2, dy: 10, mrot: -1.5, ml: 18, art: LinkedIndigestion, aw: 0.84, long: true, tape: 'left:53.3%;transform:rotate(7deg);background:rgba(245,244,239,.9);outline:1px solid rgba(10,10,10,.15)' },
	{ slug: 'bewerbmich', n: '06', title: 'Master Research Thesis', lines: ['Master', 'Research Thesis'], long: true, year: '2026', cat: 'research', skin: 'paper', rot: -3, dy: 40, mrot: 2, ml: 60, art: BewerbMich, aw: 0.5, tape: 'left:36.7%;transform:rotate(-5deg);background:rgba(245,244,239,.9);outline:1px solid rgba(10,10,10,.2)' },
	{ slug: 'kampf-um-granada', n: '07', title: 'Kampf um Granada', lines: ['Kampf um', 'Granada'], year: '2023', cat: 'game', skin: 'night', rot: -1, dy: 0, mrot: -2.5, ml: 30, art: KampfUmGranada, aw: 0.5, long: true, tape: 'left:13.3%;transform:rotate(-4deg);background:color-mix(in srgb,var(--accent) 75%,transparent)' },
	{ slug: 'tells-armory', n: '08', title: 'Tells Armory', lines: ['Tells', 'Armory'], year: '2025', cat: 'web', skin: 'night', rot: 3, dy: 60, mrot: 2, ml: 56, art: null, shot: 'tells-armory.jpg', tape: 'left:40%;transform:rotate(-5deg)' }
];

export const categories = ['all', 'hardware', 'web', 'game', 'research'];
