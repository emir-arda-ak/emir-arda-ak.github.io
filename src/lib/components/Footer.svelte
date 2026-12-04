<script>
	import { t } from '$lib/i18n/index.svelte.js';
	import ModeSwitch from './ModeSwitch.svelte';
</script>

<footer class="mono">
	<span>{t().footer.copy}</span>
	<span class="mid"><ModeSwitch variant="footer" /></span>
	<span class="end">{t().footer.made}</span>
</footer>

<style>
	footer {
		min-height: 80px;
		padding: 20px var(--pad-r) 20px var(--pad);
		/* three equal outer columns, so the mode switch sits in the true centre */
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 8px 24px;
		font-size: 13px;
	}
	.mid {
		justify-self: center;
	}
	.end {
		justify-self: end;
		text-align: right;
	}
	@media (max-width: 760px) {
		footer {
			grid-template-columns: 1fr;
			justify-items: start;
		}
		.mid,
		.end {
			justify-self: start;
			text-align: left;
		}
	}
</style>
