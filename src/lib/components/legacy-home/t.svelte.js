import { t as current, pick } from '$lib/i18n/index.svelte.js';
import legacy from '$lib/i18n/pages/legacy-home.js';

/** the site's copy, with the start-page blocks as they were before the redesign of 2026-12-02 */
export const t = () => ({ ...current(), ...pick(legacy) });
