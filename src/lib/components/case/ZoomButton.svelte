<script>
	import { t } from '$lib/i18n/index.svelte.js';
	import { openViewer } from './viewer.svelte.js';

	/**
	 * Corner button on a carousel that opens its slides in the full-screen viewer, on the slide shown.
	 * Styled by the global .zoom-btn (app.css), the same button the viewer adds to single images.
	 * @type {{ items: import('./viewer.svelte.js').ViewerItem[], i: number }}
	 */
	let { items, i } = $props();
</script>

<button
	type="button"
	class="zoom-btn"
	aria-label={t().viewer.open}
	onpointerdown={(e) => e.stopPropagation()}
	onclick={(e) => openViewer(items, i, e.currentTarget)}>
	<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 8V2h6M12 2h6v6M18 12v6h-6M8 18H2v-6" /></svg>
</button>
