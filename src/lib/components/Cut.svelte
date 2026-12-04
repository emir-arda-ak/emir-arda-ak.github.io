<!--
	The diagonal cut: lime on the left (above on upright screens), the page's paper on the right (below), and the
	portrait's disc in the middle with its colours swapped at the cut. Used by the mode menu and by the split on
	the start page. It fills its parent (position: relative or fixed), which sets:
	--H height of the parent · --cy middle of the disc · --w portrait width · --shift where the cut stands · --ease
	and may swap the colours: --cut-bar (left half) · --cut-disc (right half of the disc) · --cut-disc-bar (its left)

	Only plain bars move, lime on the page and paper in the disc, all with the same transform; nothing that has
	content rides on them. (Content on a sliding sheet, held still by the opposite transform, tears in Firefox: the
	two run a frame apart.) Each bar stays below 1.125 × the screen, or Firefox paints only part of it ahead; so
	the page needs four, overlapping. The slant is the logo's 62°.
	Layers: bars 1, disc and ring 2; the parent puts its words and the portrait around them.
-->
<div class="bars" aria-hidden="true">{#each [0, 1, 2, 3] as k (k)}<i class="bar" style:--k={k}></i>{/each}</div>
<div class="disc" aria-hidden="true"><i class="bar"></i></div>
<div class="ring" aria-hidden="true"></div>

<style>
	.bars {
		position: absolute;
		inset: 0;
		z-index: 1;
		overflow: hidden;
		pointer-events: none;
	}
	.bar {
		position: absolute;
		top: 0;
		bottom: 0;
		right: calc(50% + var(--k) * 50vw);
		width: 60vw;
		background: var(--cut-bar, var(--accent));
		transform-origin: 0 var(--cy);
		transform: translateX(var(--shift)) skewX(-28deg);
		transition: transform var(--ease);
		will-change: transform;
	}
	.bars .bar:first-child,
	.disc .bar {
		border-right: 4px solid var(--ink);
	}
	/* the disc: colours swapped at the cut (size and place follow the portrait's viewBox) */
	.disc {
		position: absolute;
		z-index: 2;
		left: 50%;
		top: var(--cy);
		width: calc(var(--w) * 0.9756 - 2px);
		aspect-ratio: 1;
		translate: -50% -50%;
		overflow: hidden;
		border-radius: 50%;
		background: var(--cut-disc, var(--accent));
		pointer-events: none;
	}
	.disc .bar {
		inset: -5% 50% -5% auto;
		width: calc(50vw + var(--H) * 0.3 + var(--w));
		background: var(--cut-disc-bar, var(--paper-c));
		transform-origin: 0 50%;
	}
	/* Firefox redraws the round mask for a moving bar on every frame unless the disc is a surface of its own;
	   the invisible filter makes it one (hover 14 ms → 8 ms per frame) */
	@supports (-moz-appearance: none) {
		.disc {
			filter: opacity(0.999);
		}
	}
	/* its ring, outside the mask */
	.ring {
		position: absolute;
		z-index: 2;
		left: 50%;
		top: var(--cy);
		width: calc(var(--w) * 0.9756 + 6px);
		aspect-ratio: 1;
		translate: -50% -50%;
		border: 5px solid var(--ink);
		border-radius: 50%;
		pointer-events: none;
	}
	/* upright screens: the cut lies down */
	@media (max-width: 760px), (max-aspect-ratio: 1/1) {
		.bar {
			inset: auto 0 calc(100% - var(--cy) + var(--k) * 50% );
			width: auto;
			height: 60%;
			transform-origin: 50% 0;
			transform: translateY(var(--shift)) skewY(-28deg);
		}
		.bars .bar:first-child,
		.disc .bar {
			border-right: 0;
			border-bottom: 4px solid var(--ink);
		}
		.disc .bar {
			inset: auto -5% 50%;
			width: auto;
			height: calc(var(--H) * 0.5 + 30vw + var(--w));
			transform-origin: 50% 0; /* the slant turns around the middle, like the bars outside */
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bar {
			transition: none;
		}
	}
</style>
