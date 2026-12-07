import { useEffect, useRef } from "react";

/**
 * Shared pointer state. One passive listener feeds every effect (swarm, tilt,
 * parallax) so we never attach a listener per card and never touch React state
 * on pointer move. Mouse effects are disabled on touch and reduced-motion.
 */
export const pointer = {
  /** Normalised pointer position, -1..1 (y is up). */
  nx: 0,
  ny: 0,
  /** True once a real mouse/pen has moved over the page. */
  active: false,
  /** Position of the hovered interactive card in the same -1..1 space. */
  hoverX: 0,
  hoverY: 0,
  /** 0..1 target strength of the hovered-card influence on the swarm. */
  hover: 0,
};

export function canUseFinePointer() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches
    && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

let listeners = 0;
let removeGlobal: (() => void) | undefined;

function onMove(event: PointerEvent) {
  if (event.pointerType === "touch") return;
  pointer.nx = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.ny = -((event.clientY / window.innerHeight) * 2 - 1);
  pointer.active = true;
}

function onLeave() {
  pointer.active = false;
}

/** Reference-counted installation of the single global listener. */
export function retainPointer() {
  if (!canUseFinePointer()) return () => undefined;
  if (listeners === 0) {
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    removeGlobal = () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }
  listeners += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    listeners -= 1;
    if (listeners === 0) { removeGlobal?.(); removeGlobal = undefined; pointer.active = false; }
  };
}

/** 3D perspective tilt + mouse-following light. Writes straight to the DOM. */
export function useTilt<T extends HTMLElement>(max = 9, lift = 10) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !canUseFinePointer()) return;
    let frame = 0;
    let hovering = false;
    let rx = 0, ry = 0, tx = 0, ty = 0;

    const apply = () => {
      frame = 0;
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      const z = hovering ? lift : 0;
      element.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(${z}px)`;
      const settled = Math.abs(tx - rx) < 0.03 && Math.abs(ty - ry) < 0.03;
      if (!settled || hovering) frame = requestAnimationFrame(apply);
      else if (!hovering) element.style.transform = "";
    };
    const start = () => { if (!frame) frame = requestAnimationFrame(apply); };

    const onEnter = () => { hovering = true; start(); };
    const onMoveCard = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      ty = (px - 0.5) * 2 * max;
      tx = -(py - 0.5) * 2 * max;
      element.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      element.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      pointer.hoverX = ((rect.left + rect.width / 2) / window.innerWidth) * 2 - 1;
      pointer.hoverY = -(((rect.top + rect.height / 2) / window.innerHeight) * 2 - 1);
      pointer.hover = 1;
      start();
    };
    const onLeaveCard = () => { hovering = false; tx = 0; ty = 0; pointer.hover = 0; start(); };

    element.addEventListener("pointerenter", onEnter);
    element.addEventListener("pointermove", onMoveCard, { passive: true });
    element.addEventListener("pointerleave", onLeaveCard);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("pointerenter", onEnter);
      element.removeEventListener("pointermove", onMoveCard);
      element.removeEventListener("pointerleave", onLeaveCard);
      element.style.transform = "";
      pointer.hover = 0;
    };
  }, [max, lift]);

  return ref;
}

/** Magnetic hover: element drifts slightly towards the pointer. */
export function useMagnetic<T extends HTMLElement>(strength = 0.28) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !canUseFinePointer()) return;
    let frame = 0;
    let x = 0, y = 0, tx = 0, ty = 0;
    const apply = () => {
      frame = 0;
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      element.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) frame = requestAnimationFrame(apply);
      else if (tx === 0 && ty === 0) element.style.translate = "";
    };
    const start = () => { if (!frame) frame = requestAnimationFrame(apply); };
    const onMoveEl = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      tx = (event.clientX - (rect.left + rect.width / 2)) * strength;
      ty = (event.clientY - (rect.top + rect.height / 2)) * strength;
      start();
    };
    const onLeaveEl = () => { tx = 0; ty = 0; start(); };
    element.addEventListener("pointermove", onMoveEl, { passive: true });
    element.addEventListener("pointerleave", onLeaveEl);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", onMoveEl);
      element.removeEventListener("pointerleave", onLeaveEl);
      element.style.translate = "";
    };
  }, [strength]);

  return ref;
}

/**
 * Writes smoothed --px / --py (-1..1) onto the element for CSS parallax.
 * Runs only while the element is on screen and a fine pointer is present.
 */
export function useParallax<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !canUseFinePointer()) return;
    const release = retainPointer();
    let frame = 0;
    let visible = true;
    let x = 0, y = 0;
    const tick = () => {
      x += (pointer.nx - x) * 0.07;
      y += (pointer.ny - y) * 0.07;
      element.style.setProperty("--px", x.toFixed(3));
      element.style.setProperty("--py", y.toFixed(3));
      frame = visible ? requestAnimationFrame(tick) : 0;
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    observer.observe(element);
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); release(); };
  }, []);

  return ref;
}
