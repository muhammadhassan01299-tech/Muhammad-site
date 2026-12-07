import { useEffect, useRef } from "react";
import type { BufferAttribute } from "three";
import { pointer, retainPointer } from "../lib/interaction";

type ThreeModule = typeof import("three");

/**
 * One Three.js canvas for the whole site. Particles behave like a digital
 * organism: they hold a formation per story scene (elements marked with
 * `data-scene="n"`), morph smoothly while scrolling, and react to the pointer
 * and to hovered cards. No duplicate WebGL contexts are created.
 */
export function SwarmBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const saveData = Boolean(connection?.saveData);
    if (reduced.matches || saveData || (!canvas.getContext("webgl2") && !canvas.getContext("webgl"))) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    void import("three").then((THREE) => {
      if (disposed) return;
      cleanup = createSwarm(THREE, canvas);
    });
    return () => { disposed = true; cleanup?.(); };
  }, []);

  return <canvas className="swarm-background" ref={canvasRef} aria-hidden="true" />;
}

/* ---------- formations ---------- */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Formation = (count: number, rand: () => number) => Float32Array;

// 0 — orbital rings around a bright core (hero)
const orbitalRings: Formation = (count, rand) => {
  const out = new Float32Array(count * 3);
  const rings = [
    { r: 3.4, tiltX: 1.15, tiltZ: 0.2 },
    { r: 4.7, tiltX: 0.55, tiltZ: -0.5 },
    { r: 6.0, tiltX: 1.4, tiltZ: 0.75 },
  ];
  for (let i = 0; i < count; i += 1) {
    let x: number, y: number, z: number;
    if (i % 10 < 2) {
      const r = Math.pow(rand(), 0.6) * 1.2;
      const a = rand() * Math.PI * 2, b = Math.acos(2 * rand() - 1);
      x = r * Math.sin(b) * Math.cos(a); y = r * Math.sin(b) * Math.sin(a); z = r * Math.cos(b);
    } else {
      const ring = rings[i % 3];
      const a = rand() * Math.PI * 2;
      const wobble = (rand() - 0.5) * 0.28;
      const px = Math.cos(a) * (ring.r + wobble), py = Math.sin(a) * (ring.r + wobble), pz = (rand() - 0.5) * 0.2;
      const cy = Math.cos(ring.tiltX), sy = Math.sin(ring.tiltX);
      const y1 = py * cy - pz * sy, z1 = py * sy + pz * cy;
      const cz = Math.cos(ring.tiltZ), sz = Math.sin(ring.tiltZ);
      x = px * cz - y1 * sz; y = px * sz + y1 * cz; z = z1;
    }
    out.set([x, y, z], i * 3);
  }
  return out;
};

// 1 — digital sphere (who am I)
const digitalSphere: Formation = (count, rand) => {
  const out = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const shell = i % 7 === 0 ? 5.3 : 4.1;
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    const jitter = 1 + (rand() - 0.5) * 0.03;
    out.set([Math.cos(t) * r * shell * jitter, y * shell * jitter, Math.sin(t) * r * shell * jitter], i * 3);
  }
  return out;
};

// 2 — layered neural network (services)
const neuralNetwork: Formation = (count, rand) => {
  const out = new Float32Array(count * 3);
  const layers = [4, 7, 8, 7, 4];
  const nodes: Array<Array<[number, number, number]>> = layers.map((n, layer) => {
    const x = (layer / (layers.length - 1) - 0.5) * 12.5;
    return Array.from({ length: n }, (_, k): [number, number, number] => [x, (k - (n - 1) / 2) * (6.4 / Math.max(n - 1, 1)) * 1.15, (rand() - 0.5) * 2.2]);
  });
  for (let i = 0; i < count; i += 1) {
    if (i % 10 < 4) {
      const layer = nodes[Math.floor(rand() * nodes.length)];
      const node = layer[Math.floor(rand() * layer.length)];
      const r = Math.pow(rand(), 0.5) * 0.38;
      const a = rand() * Math.PI * 2, b = Math.acos(2 * rand() - 1);
      out.set([node[0] + r * Math.sin(b) * Math.cos(a), node[1] + r * Math.sin(b) * Math.sin(a), node[2] + r * Math.cos(b)], i * 3);
    } else {
      const l = Math.floor(rand() * (nodes.length - 1));
      const from = nodes[l][Math.floor(rand() * nodes[l].length)];
      const to = nodes[l + 1][Math.floor(rand() * nodes[l + 1].length)];
      const t = rand();
      out.set([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t], i * 3);
    }
  }
  return out;
};

// 3 — DNA-inspired double helix (technology)
const dnaHelix: Formation = (count, rand) => {
  const out = new Float32Array(count * 3);
  const turns = 3.2;
  for (let i = 0; i < count; i += 1) {
    const t = rand();
    const y = (t - 0.5) * 11;
    const angle = t * Math.PI * 2 * turns;
    if (i % 12 === 0) {
      const k = rand();
      out.set([Math.cos(angle) * 2 * (1 - 2 * k), y, Math.sin(angle) * 2 * (1 - 2 * k)], i * 3);
    } else {
      const strand = i % 2 === 0 ? 0 : Math.PI;
      const r = 2 + (rand() - 0.5) * 0.25;
      out.set([Math.cos(angle + strand) * r, y, Math.sin(angle + strand) * r], i * 3);
    }
  }
  return out;
};

// 4 — geometric lattice (projects)
const geometricGrid: Formation = (count, rand) => {
  const out = new Float32Array(count * 3);
  const cols = 13, rows = 8, depth = 4;
  for (let i = 0; i < count; i += 1) {
    const axis = i % 3;
    const gx = Math.floor(rand() * cols), gy = Math.floor(rand() * rows), gz = Math.floor(rand() * depth);
    const along = rand();
    out.set([
      (axis === 0 ? gx + along : gx) - cols / 2,
      (axis === 1 ? gy + along : gy) - rows / 2,
      ((axis === 2 ? gz + along : gz) - depth / 2) * 1.4,
    ], i * 3);
  }
  return out;
};

// 5 — abstract brain / network (apps)
const brainNetwork: Formation = (count, rand) => {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    if (i % 25 === 0) { out.set([(rand() - 0.5) * 0.9, -2.9 - rand() * 1.8, (rand() - 0.5) * 0.9], i * 3); continue; }
    const side = i % 2 === 0 ? -1 : 1;
    const a = rand() * Math.PI * 2, b = Math.acos(2 * rand() - 1);
    const fold = 1 + 0.09 * Math.sin(7 * a) * Math.sin(5 * b) + 0.05 * Math.sin(11 * b);
    const shell = i % 6 === 0 ? 0.6 : 1;
    out.set([
      Math.sin(b) * Math.cos(a) * 3.1 * fold * shell + side * 1.55,
      Math.sin(b) * Math.sin(a) * 2.7 * fold * shell + 0.4,
      Math.cos(b) * 2.4 * fold * shell,
    ], i * 3);
  }
  return out;
};

// 6 — contact portal: concentric rings facing the visitor
const contactPortal: Formation = (count, rand) => {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const ring = i % 8;
    const r = 1.1 + ring * 0.72;
    const a = rand() * Math.PI * 2;
    out.set([Math.cos(a) * r, Math.sin(a) * r * 0.86, -ring * 0.45 + (rand() - 0.5) * 0.25], i * 3);
  }
  return out;
};

const FORMATIONS: Formation[] = [orbitalRings, digitalSphere, neuralNetwork, dnaHelix, geometricGrid, brainNetwork, contactPortal];

/* ---------- engine ---------- */

function smoothstep(value: number) {
  const x = Math.min(1, Math.max(0, value));
  return x * x * (3 - 2 * x);
}

function createSwarm(THREE: ThreeModule, canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.z = 14;
  const mobile = window.innerWidth < 600;
  const tablet = window.innerWidth < 1000;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const count = mobile ? 1500 : tablet ? 3000 : 6500;
  const releasePointer = retainPointer();

  const rand = mulberry32(20260);
  const targets = FORMATIONS.map((build) => build(count, rand));
  const positions = new Float32Array(count * 3);
  positions.set(targets[0]);
  const velocities = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const palette = [new THREE.Color("#b6ff45"), new THREE.Color("#00e5ff"), new THREE.Color("#9d4edd"), new THREE.Color("#3d7bff")];
  for (let i = 0; i < count; i += 1) {
    phases[i] = rand() * Math.PI * 2;
    const color = palette[(i * 7 + (i % 5)) % palette.length];
    colors.set([color.r, color.g, color.b], i * 3);
  }

  // Soft round sprite shared by every point material.
  const sprite = document.createElement("canvas");
  sprite.width = 64;
  sprite.height = 64;
  const ctx = sprite.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.35, "rgba(255,255,255,0.55)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(sprite);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({ size: mobile ? 0.07 : 0.085, map: texture, vertexColors: true, transparent: true, opacity: 0.68, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geometry, material);
  const group = new THREE.Group();
  group.add(points);
  scene.add(group);

  // Interactive glowing nodes that ride on the swarm, joined by faint links.
  const nodeCount = mobile ? 8 : 14;
  const nodeIndex = Array.from({ length: nodeCount }, (_, k) => Math.floor((k + 0.5) * (count / nodeCount)));
  const nodePositions = new Float32Array(nodeCount * 3);
  const nodeGeometry = new THREE.BufferGeometry();
  nodeGeometry.setAttribute("position", new THREE.BufferAttribute(nodePositions, 3));
  const nodeMaterial = new THREE.PointsMaterial({ size: mobile ? 0.22 : 0.3, map: texture, color: new THREE.Color("#7dfbff"), transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
  group.add(new THREE.Points(nodeGeometry, nodeMaterial));
  const maxLinks = (nodeCount * (nodeCount - 1)) / 2;
  const linkPositions = new Float32Array(maxLinks * 6);
  const linkGeometry = new THREE.BufferGeometry();
  linkGeometry.setAttribute("position", new THREE.BufferAttribute(linkPositions, 3));
  linkGeometry.setDrawRange(0, 0);
  const linkMaterial = new THREE.LineBasicMaterial({ color: new THREE.Color("#00e5ff"), transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending });
  group.add(new THREE.LineSegments(linkGeometry, linkMaterial));

  // Cursor trail (fine pointers only).
  const trailCount = 28;
  const trailPositions = new Float32Array(trailCount * 3);
  const trailColors = new Float32Array(trailCount * 3);
  const trailBase = new THREE.Color("#b6ff45");
  for (let i = 0; i < trailCount; i += 1) {
    const fade = Math.pow(1 - i / trailCount, 1.6);
    trailColors.set([trailBase.r * fade, trailBase.g * fade, trailBase.b * fade], i * 3);
  }
  const trailGeometry = new THREE.BufferGeometry();
  trailGeometry.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
  trailGeometry.setAttribute("color", new THREE.BufferAttribute(trailColors, 3));
  const trailMaterial = new THREE.PointsMaterial({ size: 0.16, map: texture, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
  const trail = new THREE.Points(trailGeometry, trailMaterial);
  trail.visible = finePointer;
  scene.add(trail);

  const positionAttribute = geometry.getAttribute("position") as BufferAttribute;
  const nodeAttribute = nodeGeometry.getAttribute("position") as BufferAttribute;
  const linkAttribute = linkGeometry.getAttribute("position") as BufferAttribute;
  const trailAttribute = trailGeometry.getAttribute("position") as BufferAttribute;

  let frame = 0;
  let running = false;
  let progress = 0;
  let sceneElements: HTMLElement[] = [];
  let sceneRefresh = 0;
  let power = 0;
  let pointerX = 0, pointerY = 0, hoverX = 0, hoverY = 0, hoverPower = 0;
  let slowFrames = 0;
  let drawn = count;
  let previousTime = performance.now();
  let halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
  let halfW = halfH * camera.aspect;

  const computeProgress = () => {
    if (sceneRefresh % 40 === 0) sceneElements = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
    sceneRefresh += 1;
    const last = FORMATIONS.length - 1;
    if (sceneElements.length < 2) {
      const ratio = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
      return ratio * last;
    }
    // Each scene boundary morphs over a window around the viewport's reading line.
    const mid = window.innerHeight * 0.55;
    const span = window.innerHeight * 0.32;
    let total = 0;
    for (let i = 1; i < sceneElements.length; i += 1) {
      total += smoothstep((mid - sceneElements[i].getBoundingClientRect().top + span) / (2 * span));
    }
    return Math.min(last, total);
  };

  const onResize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    halfW = halfH * camera.aspect;
  };

  const render = (time: number) => {
    if (!running) return;
    progress += (computeProgress() - progress) * 0.06;
    const a = Math.min(FORMATIONS.length - 1, Math.floor(progress));
    const b = Math.min(FORMATIONS.length - 1, a + 1);
    const t = smoothstep(progress - a);
    const bump = Math.sin(Math.PI * t) * 1.1;
    const from = targets[a];
    const to = targets[b];

    power += ((pointer.active ? 1 : 0) - power) * 0.06;
    pointerX += (pointer.nx * halfW - pointerX) * 0.14;
    pointerY += (pointer.ny * halfH - pointerY) * 0.14;
    hoverPower += (pointer.hover - hoverPower) * 0.08;
    hoverX += (pointer.hoverX * halfW - hoverX) * 0.1;
    hoverY += (pointer.hoverY * halfH - hoverY) * 0.1;
    const radius = 2.7, radiusSq = radius * radius;
    const hoverRadius = 3.4, hoverSq = hoverRadius * hoverRadius;
    const seconds = time * 0.001;

    for (let i = 0; i < count; i += 1) {
      const k = i * 3;
      const ph = phases[i];
      const tx = from[k] + (to[k] - from[k]) * t + Math.sin(seconds * 0.6 + ph) * 0.05 + Math.sin(ph * 3 + i) * bump * 0.35;
      const ty = from[k + 1] + (to[k + 1] - from[k + 1]) * t + Math.cos(seconds * 0.5 + ph * 1.3) * 0.05 + Math.cos(ph * 5) * bump * 0.35;
      const tz = from[k + 2] + (to[k + 2] - from[k + 2]) * t + Math.sin(seconds * 0.4 + ph * 0.7) * 0.05;
      let vx = velocities[k] + (tx - positions[k]) * 0.04;
      let vy = velocities[k + 1] + (ty - positions[k + 1]) * 0.04;
      let vz = velocities[k + 2] + (tz - positions[k + 2]) * 0.04;

      if (power > 0.01) {
        const dx = positions[k] - pointerX, dy = positions[k + 1] - pointerY;
        const d2 = dx * dx + dy * dy;
        if (d2 < radiusSq && d2 > 0.0004) {
          const d = Math.sqrt(d2);
          const f = 1 - d / radius;
          // Close particles are pushed away; the outer ring is gently drawn in.
          const push = d < radius * 0.42 ? f * 0.09 : -f * 0.018;
          vx += (dx / d) * push * power;
          vy += (dy / d) * push * power;
          vz += f * 0.01 * power;
        }
      }
      if (hoverPower > 0.01) {
        const dx = positions[k] - hoverX, dy = positions[k + 1] - hoverY;
        const d2 = dx * dx + dy * dy;
        if (d2 < hoverSq && d2 > 0.0004) {
          const d = Math.sqrt(d2);
          const f = (1 - d / hoverRadius) * hoverPower;
          vx += (-dx / d) * f * 0.014 + (-dy / d) * f * 0.012;
          vy += (-dy / d) * f * 0.014 + (dx / d) * f * 0.012;
        }
      }
      vx *= 0.86; vy *= 0.86; vz *= 0.86;
      velocities[k] = vx; velocities[k + 1] = vy; velocities[k + 2] = vz;
      positions[k] += vx; positions[k + 1] += vy; positions[k + 2] += vz;
    }
    positionAttribute.needsUpdate = true;

    for (let n = 0; n < nodeCount; n += 1) {
      const src = nodeIndex[n] * 3;
      nodePositions[n * 3] = positions[src];
      nodePositions[n * 3 + 1] = positions[src + 1];
      nodePositions[n * 3 + 2] = positions[src + 2];
    }
    nodeAttribute.needsUpdate = true;
    let linkVertices = 0;
    for (let n = 0; n < nodeCount; n += 1) {
      for (let m = n + 1; m < nodeCount; m += 1) {
        const dx = nodePositions[n * 3] - nodePositions[m * 3];
        const dy = nodePositions[n * 3 + 1] - nodePositions[m * 3 + 1];
        const dz = nodePositions[n * 3 + 2] - nodePositions[m * 3 + 2];
        if (dx * dx + dy * dy + dz * dz < 12) {
          linkPositions.set([nodePositions[n * 3], nodePositions[n * 3 + 1], nodePositions[n * 3 + 2], nodePositions[m * 3], nodePositions[m * 3 + 1], nodePositions[m * 3 + 2]], linkVertices * 3);
          linkVertices += 2;
        }
      }
    }
    linkAttribute.needsUpdate = true;
    linkGeometry.setDrawRange(0, linkVertices);
    nodeMaterial.opacity = 0.75 + Math.sin(seconds * 1.4) * 0.2;

    if (finePointer) {
      trailPositions[0] = pointerX; trailPositions[1] = pointerY; trailPositions[2] = 0.5;
      for (let i = 1; i < trailCount; i += 1) {
        const k = i * 3;
        trailPositions[k] += (trailPositions[k - 3] - trailPositions[k]) * 0.34;
        trailPositions[k + 1] += (trailPositions[k - 2] - trailPositions[k + 1]) * 0.34;
        trailPositions[k + 2] = 0.5;
      }
      trailAttribute.needsUpdate = true;
      trailMaterial.opacity = 0.9 * power;
    }

    // Depth parallax: the swarm leans towards the pointer with a slow ambient drift.
    group.rotation.y += ((Math.sin(seconds * 0.07) * 0.22 + pointer.nx * 0.16 * power) - group.rotation.y) * 0.05;
    group.rotation.x += ((-pointer.ny * 0.1 * power) - group.rotation.x) * 0.05;
    camera.position.x += (pointer.nx * 0.5 * power - camera.position.x) * 0.04;
    camera.position.y += (pointer.ny * 0.3 * power - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);

    // Adaptive quality: shed particles if the device cannot keep up.
    const delta = time - previousTime;
    previousTime = time;
    if (delta > 24) slowFrames += 1; else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames > 150) {
      drawn = Math.max(500, Math.floor(drawn * 0.75));
      geometry.setDrawRange(0, drawn);
      slowFrames = 0;
    }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };

  const start = () => {
    if (running || document.hidden) return;
    running = true;
    previousTime = performance.now();
    frame = requestAnimationFrame(render);
  };
  const stop = () => { running = false; cancelAnimationFrame(frame); };

  const onVisibility = () => { if (document.hidden) stop(); else start(); };
  const onContextLost = (event: Event) => { event.preventDefault(); stop(); };
  const onContextRestored = () => start();
  const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) start(); else stop(); });

  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);
  observer.observe(canvas);
  onResize();
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", onVisibility);
  start();

  return () => {
    stop();
    observer.disconnect();
    releasePointer();
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("webglcontextrestored", onContextRestored);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", onVisibility);
    geometry.dispose(); material.dispose();
    nodeGeometry.dispose(); nodeMaterial.dispose();
    linkGeometry.dispose(); linkMaterial.dispose();
    trailGeometry.dispose(); trailMaterial.dispose();
    texture.dispose();
    renderer.dispose();
  };
}
