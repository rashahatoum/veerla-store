"use client";
// "Add to bag" feedback: a copy of the product photo glides into the header
// bag icon, which then gives a small bump. Web Animations API only (no
// library); skipped entirely with prefers-reduced-motion.

const BAG_SELECTOR = "[data-bag-target]";

export async function flyToBag(source: Element | null | undefined): Promise<void> {
  // Two bag icons exist (laptop capsule, phone tab bar): fly to the visible one.
  const target = [...document.querySelectorAll<HTMLElement>(BAG_SELECTOR)].find(
    (element) => element.getClientRects().length > 0,
  );
  if (!source || !target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (from.width === 0 || from.height === 0) return;

  const clone = source.cloneNode(true) as HTMLElement;
  clone.removeAttribute("id");
  clone.setAttribute("aria-hidden", "true");
  Object.assign(clone.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: "0",
    zIndex: "2147483647",
    pointerEvents: "none",
    objectFit: "cover",
    borderRadius: "var(--radius-card)",
    boxShadow: "var(--shadow-lift)",
    transformOrigin: "center",
  });
  document.body.appendChild(clone);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const end = Math.max(0.06, 24 / from.width);

  const flight = clone.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.35 - 40}px) scale(0.5)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) scale(${end})`, opacity: 0.2 },
    ],
    { duration: 700, easing: "cubic-bezier(0.55, 0, 0.3, 1)" },
  );
  try {
    await flight.finished;
  } catch {
    // Cancelled (e.g. navigation): nothing to clean up beyond the clone.
  }
  clone.remove();

  target.animate(
    [{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(0.95)" }, { transform: "scale(1)" }],
    { duration: 380, easing: "ease-out" },
  );
}
