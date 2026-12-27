// The phone menu (OKF-TOGAF#295): a link followed closes the menu, the link to the page already showing included.
// Opening it, closing it on a second tap or a tap beside it, and the Escape key are the browser's. The address is
// left alone, because the part after the # holds in-page state here (lib/address-state.js).
"use strict";

function closeMenu(event) {
  const menu = event.currentTarget;
  if (event.target.closest("a") && menu.hidePopover) menu.hidePopover();
}

module.exports = { closeMenu };
