// Scroll to a section by its settled (un-lifted) position. Sections rise into view with a transform,
// so the browser's own anchor jump would overshoot by however far the section is still lifted.
export function scrollToTarget(el, behavior = "smooth") {
  if (!el) return;
  let lift = 0;
  const wrap = el.closest(".reveal");
  if (wrap) lift = new DOMMatrix(getComputedStyle(wrap).transform).f || 0;
  // elements can ask to stop a bit below the fixed header (data-scroll-offset, in px)
  const offset = Number(el.dataset?.scrollOffset || 0);
  window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - lift - offset), behavior });
}
export function scrollToSelector(sel, behavior) {
  scrollToTarget(document.querySelector(sel), behavior);
}
