<script>
	import Stub from '$lib/components/Stub.svelte';

	let { data } = $props();
</script>

<svelte:head><title>{data.project.title} – Emir Ak</title><meta property="og:title" content="{data.project.title} – Emir Ak" /></svelte:head>
<Stub n="01" title={data.project.title} />
