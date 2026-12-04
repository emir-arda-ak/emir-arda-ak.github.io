<script>
	import { fit } from '$lib/actions/fit.js';
	import { base } from '$app/paths';
	import { t } from '$lib/i18n/index.svelte.js';

	/** Placeholder for pages that arrive in the next build round. */
	let { n = '', title = '' } = $props();
</script>

<section class="stub">
	<div class="label">{n} — {t().stub.label}</div>
	<h1 class="display t-h1" use:fit={{ min: 0.6 }}>{title}</h1>
	<div class="tape" aria-hidden="true">{t().stub.label} · {t().stub.label} · {t().stub.label} · {t().stub.label} ·</div>
	<p class="lead">{t().stub.title}</p>
	<p>{t().stub.text}</p>
	<a class="btn-primary" href="{base}/">{t().stub.back} →</a>
</section>

<style>
	.stub {
		padding: clamp(40px, 7vw, 96px) var(--pad) clamp(64px, 9vw, 120px);
		min-height: 70vh;
		overflow: hidden;
		background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px);
		background-size: 40px 40px;
	}
	h1 {
		overflow-wrap: anywhere;
	}
	.tape {
		margin: 40px calc(var(--pad) * -1) 40px;
		padding: 14px 0;
		background: repeating-linear-gradient(45deg, var(--accent) 0 28px, var(--black) 28px 56px);
		color: transparent;
		transform: rotate(-2deg);
		white-space: nowrap;
		overflow: hidden;
		user-select: none;
	}
	.lead {
		margin: 0;
		font-size: clamp(26px, 4vw, 40px);
		font-weight: 900;
		font-stretch: 112%;
		line-height: 1.05;
	}
	p {
		max-width: 640px;
		font-size: 20px;
	}
</style>
