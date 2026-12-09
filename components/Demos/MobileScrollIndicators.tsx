"use client";

import { useEffect } from "react";
import s from "./MobileScrollIndicators.module.scss";

/** Phone previews retain native scrolling with temporary, non-interactive overlays. */
export function MobileScrollIndicators() {
  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 640px) and (forced-colors: none)");
    const vertical = document.createElement("span");
    const horizontal = document.createElement("span");
    const indicators = [vertical, horizontal];
    for (const indicator of indicators) {
      indicator.className = s.indicator;
      indicator.setAttribute("aria-hidden", "true");
    }
    let target: HTMLElement | null = null;
    let frame = 0;
    let timer = 0;

    function hide() {
      window.clearTimeout(timer);
      for (const indicator of indicators) indicator.style.opacity = "0";
    }

    function update() {
      frame = 0;
      if (!mobile.matches || !target?.isConnected) return;
      const root = target === document.scrollingElement;
      const rect = target.getBoundingClientRect();
      const left = root ? 0 : rect.left + target.clientLeft;
      const top = root ? 0 : rect.top + target.clientTop;
      const width = root ? window.innerWidth : target.clientWidth;
      const height = root ? window.innerHeight : target.clientHeight;
      // A dialog or popover needs its indicators in the same top layer.
      const host = target.closest("dialog[open], [popover]:popover-open") ?? document.body;
      for (const indicator of indicators) {
        if (indicator.parentElement !== host) host.appendChild(indicator);
      }

      function draw(indicator: HTMLSpanElement, viewport: number, total: number, offset: number, axis: "x" | "y") {
        if (total <= viewport + 1 || viewport <= 8) {
          indicator.style.opacity = "0";
          return;
        }
        const track = viewport - 8;
        const length = Math.min(track, Math.max(28, track * viewport / total));
        const progress = Math.max(0, Math.min(1, offset / (total - viewport)));
        const start = (axis === "y" ? top : left) + 4 + (track - length) * progress;
        const visibleStart = Math.max(2, start);
        const visibleEnd = Math.min(axis === "y" ? window.innerHeight - 2 : window.innerWidth - 2, start + length);
        const cross = axis === "y" ? left + width - 6 : top + height - 6;
        const crossLimit = axis === "y" ? window.innerWidth : window.innerHeight;
        if (visibleEnd <= visibleStart || cross < 0 || cross > crossLimit - 3) {
          indicator.style.opacity = "0";
          return;
        }
        Object.assign(indicator.style, {
          left: `${axis === "y" ? cross : visibleStart}px`,
          top: `${axis === "y" ? visibleStart : cross}px`,
          width: `${axis === "y" ? 3 : visibleEnd - visibleStart}px`,
          height: `${axis === "y" ? visibleEnd - visibleStart : 3}px`,
          opacity: "1",
        });
      }

      draw(vertical, height, target.scrollHeight, target.scrollTop, "y");
      draw(horizontal, width, target.scrollWidth, target.scrollLeft, "x");
      window.clearTimeout(timer);
      timer = window.setTimeout(hide, 700);
    }

    function onScroll(event: Event) {
      if (!mobile.matches) return;
      const next = event.target === document ? document.scrollingElement : event.target;
      if (!(next instanceof HTMLElement)) return;
      target = next;
      if (!frame) frame = requestAnimationFrame(update);
    }

    function syncMode() {
      document.documentElement.classList.toggle(s.enabled, mobile.matches);
      hide();
      if (!mobile.matches) for (const indicator of indicators) indicator.remove();
    }

    syncMode();
    mobile.addEventListener("change", syncMode);
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("resize", syncMode);
    return () => {
      document.documentElement.classList.remove(s.enabled);
      mobile.removeEventListener("change", syncMode);
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", syncMode);
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      for (const indicator of indicators) indicator.remove();
    };
  }, []);

  return null;
}
