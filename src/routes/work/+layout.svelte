<script>
	import { page } from '$app/state';
	import CaseNav from '$lib/components/case/CaseNav.svelte';
	import Lightbox from '$lib/components/case/Lightbox.svelte';

	let { children } = $props();
	/* every case study (/work/<slug>) gets the section index; the poster wall itself does not */
	const isCase = $derived(!!page.route.id && page.route.id !== '/work');
</script>

{@render children()}

<!-- every case study also gets the full-screen image viewer (keyed: the article is new on each navigation) -->
{#if isCase}
	{#key page.url.pathname}<CaseNav /><Lightbox />{/key}
{/if}
