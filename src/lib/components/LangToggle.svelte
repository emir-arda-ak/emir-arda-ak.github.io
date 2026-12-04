<script>
	import { i18n, pickLang, t } from '$lib/i18n/index.svelte.js';

	/** compact = one button that flips EN/DE (mobile header) */
	let { compact = false } = $props();

	const shown = $derived(i18n.lang === 'en' ? 'en' : 'de');
</script>

{#if compact}
	<button
		type="button"
		class="one"
		aria-label="{t().a11y.language}: {shown === 'en' ? 'English' : 'Deutsch'}"
		onclick={() => pickLang(shown === 'en' ? 'de' : 'en')}>
		{shown.toUpperCase()}
	</button>
{:else}
	<div class="group" role="group" aria-label={t().a11y.language}>
		{#each ['en', 'de'] as code (code)}
			<button
				type="button"
				class:on={shown === code}
				aria-pressed={shown === code}
				onclick={() => pickLang(/** @type {'en'|'de'} */ (code))}>
				{code.toUpperCase()}
			</button>
		{/each}
	</div>
{/if}

<style>
	.group {
		display: flex;
		gap: 3px;
	}
	button {
		width: 44px;
		height: 44px;
		padding: 0;
		border: 2px solid var(--ink);
		background: transparent;
		color: var(--ink);
		font-family: var(--mono);
		font-weight: 700;
		font-size: 14px;
	}
	button.on,
	.one {
		background: var(--ink);
		color: var(--paper);
		/* split-flap seam */
		background-image: linear-gradient(transparent 49%, var(--muted-2) 49%, var(--muted-2) 51%, transparent 51%);
	}
</style>
