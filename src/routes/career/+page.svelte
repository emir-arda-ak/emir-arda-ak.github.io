<script>
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/career.js';
	import Board from '$lib/components/career/Board.svelte';

	const c = $derived(pick(copy));
</script>

<svelte:head><title>{c.title} – Emir Ak</title><meta property="og:title" content="{c.title} – Emir Ak" /></svelte:head>

<Board />
