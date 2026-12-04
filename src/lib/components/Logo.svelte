<script>
	import { LOGO_D } from '$lib/logoPath.js';
	/** AK monogram. Inherits colour via currentColor. */
	let { size = 44, label = '', style = '', class: cls = '' } = $props();
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	viewBox="0 0 798 798"
	width={size}
	height={size}
	class={cls}
	{style}
	role={label ? 'img' : undefined}
	aria-label={label || undefined}
	aria-hidden={label ? undefined : 'true'}
	focusable="false"><path fill="currentColor" fill-rule="evenodd" d={LOGO_D}></path></svg>
