<script>
	import { fit } from '$lib/actions/fit.js';

	/**
	 * A hobby module's title as a black tab that breaks out over the card's top edge:
	 * the number in mono, the name in wide display type (shrinks to fit, never wraps).
	 * `head` is the copy's "01 · BOOKS"; it is split at the first " · ".
	 * Styles live in hobbies.css (.hob-tab), so dark mode and the game themes follow.
	 */
	let { head = '' } = $props();
	const at = $derived(head.indexOf(' · '));
	const n = $derived(at > 0 ? head.slice(0, at) : '');
	const name = $derived(at > 0 ? head.slice(at + 3) : head);
</script>

<h2 class="hob-tab hatch">{#if n}<span class="hob-tab-n">{n}</span>{/if}<span class="hob-tab-name akHd" use:fit={{ min: 0.5 }}>{name}</span></h2>
