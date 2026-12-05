<script>
	import { fit } from '$lib/actions/fit.js';
	import { page } from '$app/state';
	import { t } from '$lib/i18n/index.svelte.js';
	import Evacuate from '$lib/components/Evacuate.svelte';

	const digits = $derived(String(page.status).padStart(3, '0').split(''));
</script>

<svelte:head><title>{page.status} – Emir Ak</title><meta property="og:title" content="{page.status} – Emir Ak" /></svelte:head>

<section class="nf">
	<div class="board">
		<div class="head mono"><span>{t().notFound.train}</span><span>{t().notFound.statusLabel}</span></div>
		<div class="flaps" aria-label="{page.status}">
			{#each digits as d, i (i)}
				<span class="flap" style="animation-delay:{i * 120}ms" aria-hidden="true">{d}</span>
			{/each}
		</div>
		<div class="status mono">{t().notFound.status}</div>
	</div>
	<div class="copy">
		<h1 class="display t-h1" use:fit={{ min: 0.6 }}>{t().notFound.title}</h1>
		<p>{t().notFound.body}</p>
		<Evacuate />
	</div>
	<div class="err mono">{t().notFound.error}</div>
</section>

<style>
	.nf {
		position: relative;
		min-height: calc(100vh - var(--header-h) - 80px);
		min-height: calc(100dvh - var(--header-h) - 80px);
		padding: var(--page-top) var(--pad) var(--sec-end);
		display: grid;
		grid-template-columns: minmax(0, 560px) minmax(0, 1fr);
		gap: 48px 64px;
		align-items: start;
		background: var(--red);
		color: #fff;
	}
	.board {
		background: var(--black);
		padding: clamp(16px, 2.5vw, 28px);
		border: 3px solid #fff;
		box-shadow: 12px 12px 0.6px var(--black);
	}
	.head {
		display: flex;
		justify-content: space-between;
		font-size: 13px;
		color: #9a9994;
	}
	.flaps {
		margin-top: 14px;
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
	}
	.flap {
		aspect-ratio: 150 / 210;
		min-width: 0;
		overflow: hidden;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #1c1c1c;
		background-image: linear-gradient(transparent 49%, #000 49%, #000 51%, transparent 51%);
		border-radius: 6px;
		font-family: var(--mono);
		font-weight: 700;
		font-size: clamp(64px, 9vw, 150px);
		color: var(--paper-c);
		animation: flip 0.5s steps(4) both;
	}
	@keyframes flip {
		0% { transform: scaleY(0.1); }
		60% { transform: scaleY(-1); }
		100% { transform: scaleY(1); }
	}
	.status {
		margin-top: 18px;
		padding: 10px 14px;
		background: var(--red);
		font-weight: 700;
		font-size: 20px;
		text-align: center;
	}
	h1 {
		margin: 0;
	}
	/* Uppercase umlauts need more room between lines than the standard display title. */
	h1:lang(de) {
		line-height: 1;
	}
	p {
		margin: 28px 0 0;
		max-width: 640px;
		font-size: clamp(20px, 2.1vw, 30px);
		line-height: 1.3;
		font-weight: 700;
	}
	.err {
		position: absolute;
		left: var(--pad);
		bottom: 24px;
		font-size: 13px;
	}
	@media (max-width: 900px) {
		.nf {
			grid-template-columns: 1fr;
		}
	}
</style>
