// "Skip to content" (OKF-TOGAF#292): moves the keyboard's place to the page's main content and leaves the
// address alone, because the part after the # holds in-page state here (lib/address-state.js). Where the
// main content is not found, the browser follows the link as it would any other.
"use strict";

function skipToContent(event) {
  const main = event.currentTarget.ownerDocument.getElementById("main-content");
  if (!main) return;
  event.preventDefault();
  main.focus({ preventScroll: true });
  main.scrollIntoView();
}

module.exports = { skipToContent };
