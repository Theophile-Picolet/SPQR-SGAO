import "@testing-library/jest-dom";

// jsdom does not implement the modal methods of <dialog>. This stand-in does what the browser does for the
// state (the open attribute) and for the close event. The focus trap and the Escape key stay the browser's:
// they are checked by hand on /styleguide.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.setAttribute("open", "");
};
HTMLDialogElement.prototype.close = function close() {
  if (!this.hasAttribute("open")) {
    return;
  }
  this.removeAttribute("open");
  this.dispatchEvent(new Event("close"));
};
