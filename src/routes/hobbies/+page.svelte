<script>
	import { fit } from '$lib/actions/fit.js';
	import '$lib/components/hobbies/hobbies.css';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/hobbies.js';
	import { games } from '$lib/components/hobbies/data.js';
	import Books from '$lib/components/hobbies/Books.svelte';
	import Chess from '$lib/components/hobbies/Chess.svelte';
	import Strength from '$lib/components/hobbies/Strength.svelte';
	import PcBuild from '$lib/components/hobbies/PcBuild.svelte';
	import Keyboard from '$lib/components/hobbies/Keyboard.svelte';
	import Football from '$lib/components/hobbies/Football.svelte';
	import Tv from '$lib/components/hobbies/Tv.svelte';
	import Games from '$lib/components/hobbies/Games.svelte';
	import { refit } from '$lib/actions/fit.js';
	import { game, setGame } from '$lib/game.svelte.js';

	const c = $derived(pick(copy));

	// the picked game is site-wide (lib/game.svelte.js): coming back here shows it inserted
	const selected = $derived(games.findIndex((x) => x.key === game.key));
	const theme = $derived(selected >= 0 ? games[selected].key : '');
	// theme fonts change text width without resizing the boxes: measure fitted headings again
	$effect(() => {
		void theme;
		refit();
	});

	// toast after a game is inserted
	let toast = $state(0); // bumps per pick so the animation restarts
	let toastOn = $state(false);
	/** @type {ReturnType<typeof setTimeout>|undefined} */
	let tt;
	/** @param {number} k */
	function onpick(k) {
		setGame(k >= 0 ? games[k].key : '');
		clearTimeout(tt);
		toastOn = k >= 0;
		if (k >= 0) {
			toast += 1;
			tt = setTimeout(() => (toastOn = false), 2700);
		}
	}
	$effect(() => () => clearTimeout(tt));

	const TOAST_CLS = { cyber: 'akCyMsg', detroit: 'akDtMsg', ds2: 'akMsg-ds2', valheim: 'akMsg-valheim', minecraft: 'akMsg-minecraft', mw2: 'akMsg-mw2', itt: 'akMsg-itt', pokemon: 'akMsg-pokemon', doglife: 'akMsg-doglife', gta6: 'akMsg-gta6' };
</script>

<svelte:head>
	<title>{c.meta} – Emir Ak</title>
	<meta property="og:title" content="{c.meta} – Emir Ak" />
</svelte:head>

<div class="hob-root {theme ? 'akT-' + theme : ''}">
	<div class="hob-top">
		<div class="label">{c.label}</div>
		<h1 class="display t-h1" use:fit={{ min: 0.6 }}>{c.title}</h1>
	</div>

	<div class="hob-grid">
		<Books />
		<Chess />
		<Strength />
		<PcBuild />
		<Keyboard />
		<Football />
		<Tv />
		<Games {selected} {onpick} />
	</div>
</div>

<div class="sr-only" aria-live="polite">{toastOn && theme ? c.games.toast[theme] : ''}</div>
{#if toastOn && theme}
	{#key toast}
		<div class="akGraceMsg {TOAST_CLS[/** @type {keyof typeof TOAST_CLS} */ (theme)] ?? ''}" aria-hidden="true">
			<i></i><span>{c.games.toast[theme]}{#if theme === 'detroit'}<b>▲</b>{/if}</span><i></i>
		</div>
	{/key}
{/if}
