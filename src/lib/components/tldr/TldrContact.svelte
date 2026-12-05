<script>
	import { contact } from '$lib/config.js';
	import Icon from './Icon.svelte';

	/** Contact for the TL;DR page: LinkedIn and GitHub as two tiles. */
	let { c } = $props();
	const links = $derived([
		{ icon: 'profile', k: c.linkedin, v: contact.linkedin.label, href: contact.linkedin.url },
		{ icon: 'code', k: c.github, v: contact.github.label, href: contact.github.url }
	]);
</script>

<ul class="tiles">
	{#each links as l (l.href)}
		<li>
			<a class="tile" href={l.href}>
				<span class="ic"><Icon name={l.icon} size={24} /></span>
				<span class="k t-meta">{l.k}</span>
				<span class="v">{l.v}</span>
				<span class="out" aria-hidden="true"><Icon name="external" size={20} /></span>
			</a>
		</li>
	{/each}
</ul>

<style>
	.tiles {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(20px, 2.4vw, 32px);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.tile {
		position: relative;
		display: grid;
		align-content: start;
		gap: 6px;
		height: 100%;
		padding: clamp(22px, 2.4vw, 30px);
		color: var(--ink);
		background: var(--card);
		border: var(--rule) solid var(--ink);
		box-shadow: 5px 5px 0.6px var(--hard);
		text-decoration: none;
		transition: transform 0.15s, box-shadow 0.15s;
	}
	.tile:hover,
	.tile:focus-visible {
		transform: translate(-3px, -3px);
		box-shadow: 8px 8px 0.6px var(--hard);
	}
	.tile:active {
		transform: translate(4px, 4px);
		box-shadow: 0 0 0 var(--hard);
	}
	.ic {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		margin-bottom: clamp(20px, 2.4vw, 32px);
		background: var(--accent);
		color: var(--on-accent);
		border: 2px solid var(--black);
	}
	.v {
		font-size: clamp(20px, 1.8vw, 24px);
		font-weight: 800;
		line-height: 1.2;
		letter-spacing: -0.01em;
		overflow-wrap: anywhere;
	}
	.out {
		position: absolute;
		top: clamp(22px, 2.4vw, 30px);
		right: clamp(22px, 2.4vw, 30px);
		transition: translate 0.15s;
	}
	.tile:hover .out,
	.tile:focus-visible .out {
		translate: 3px -3px;
	}
	@media (max-width: 520px) {
		.tiles {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.tile,
		.out {
			transition: none;
		}
	}
</style>
