/** Global UI state shared by header, ticket overlay and mobile nav. */
export const ui = $state({ ticketOpen: false, navOpen: false });

/** @type {HTMLElement | null} */
let lastFocus = null;

export function openTicket() {
	lastFocus = /** @type {HTMLElement|null} */ (document.activeElement);
	ui.navOpen = false;
	ui.ticketOpen = true;
}
export function closeTicket() {
	ui.ticketOpen = false;
	lastFocus?.focus?.();
}
