/** Compatibility check sliders. In memory only: nothing is stored, as promised on the page. */
export const compat = $state({ small: 30, direct: 70, structure: 60 });

export function compatScore() {
	return Math.round((100 - compat.small + compat.direct + compat.structure) / 3);
}
