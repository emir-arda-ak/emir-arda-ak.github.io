<script>
	import { base } from '$app/paths';
	import { pick } from '$lib/i18n/index.svelte.js';
	import copy from '$lib/i18n/pages/case.js';
	import tldrCopy from '$lib/i18n/pages/tldr.js';
	import { mode as siteMode, workBack } from '$lib/mode.svelte.js';
	import { fit } from '$lib/actions/fit.js';

	/** Big black card at the end of a case study, linking to the next poster, and the way back to the wall. @type {{ slug: string, title: string }} */
	let { slug, title } = $props();
	const c = $derived(pick(copy));
</script>

<section class="cs-sec next-wrap">
	<a class="next" href="{base}/work/{slug}/">
		<span class="txt">
			<span class="t-kicker k">{c.next}</span>
			<span class="t" use:fit={{ min: 0.5 }}>{title}</span>
		</span>
		<span class="arr" aria-hidden="true">→</span>
	</a>
	<a class="btn-secondary wall" href="{base}{workBack()}">{siteMode.v === 'tldr' ? pick(tldrCopy).backTldr : c.back}</a>
</section>

<style>
	.next-wrap {
		padding-bottom: var(--sec-end);
	}
	.next {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: clamp(24px, 2.8vw, 40px);
		background: var(--block);
		color: var(--on-block);
		text-decoration: none;
		box-shadow: clamp(6px, 0.7vw, 10px) clamp(6px, 0.7vw, 10px) 0 var(--paper);
		transition: transform 0.18s, box-shadow 0.18s;
	}
	.next:hover,
	.next:focus-visible {
		transform: translate(-3px, -3px);
		box-shadow: 13px 13px 0.6px var(--accent);
	}
	.txt {
		min-width: 0;
		flex: 1;
	}
	.arr {
		flex: none;
	}
	.k {
		display: block;
	}
	.t {
		display: block;
		margin-top: 8px;
		font-size: clamp(54px, 6.4vw, 88px);
		line-height: 0.85;
		font-weight: 900;
		font-stretch: 62%;
		text-transform: uppercase;
	}
	.arr {
		font-size: clamp(48px, 5.4vw, 80px);
		font-weight: 900;
		line-height: 1;
		transition: transform 0.18s;
	}
	/* the way back: a plain brutalist button under the card */
	.wall {
		margin-top: clamp(28px, 3vw, 40px);
	}
	.wall:active {
		transform: translate(3px, 3px);
		box-shadow: 0 0 0 var(--hard);
		transition-duration: 0.06s;
	}
	.wall:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 3px;
	}
	@media (max-width: 720px) {
		.wall {
			display: flex;
			justify-content: center;
		}
	}
	.next:hover .arr,
	.next:focus-visible .arr {
		transform: translateX(8px);
	}
</style>
