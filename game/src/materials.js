// Bloomvale materials — the Pixar toy look: warm, rounded, glossy.
// Every asset builds from these helpers so the whole garden shares one palette
// and one soft-shaded material language (MeshStandardMaterial, no flat boxes).

import * as THREE from '../vendor/three.module.min.js';

export const COLORS = {
  soil: 0x8a5a33,
  soilDark: 0x6e4525,
  soilWet: 0x5d3a20,
  soilDry: 0xa97a4e,
  leaf: 0x7ec850,
  leafDark: 0x4f9e3a,
  leafLight: 0xa8e07a,
  grass: 0x8fd35f,
  sky: 0xbfe8ff,
  cream: 0xfff6e3,
  wood: 0xa9744f,
  woodDark: 0x7d5233,
  woodLight: 0xc99a68,
  straw: 0xe8c96a,
  strawDark: 0xc9a94a,
  white: 0xffffff,
  pink: 0xff9ec4,
  red: 0xe84a4a,
  orange: 0xff9a3c,
  yellow: 0xffd23c,
  brown: 0x6b4423,
  skin: 0xffd9b0,
  skinShade: 0xf2b98a,
  green: 0x3f9e4d,
  teal: 0x4ecdc4,
  blue: 0x5aa9e6,
  purple: 0x9b7ede,
  grey: 0x9aa0a6,
};

/** Soft toy-plastic standard material: low gloss by default, never shiny metal. */
export function std(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.rough ?? 0.6,
    metalness: 0,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 1,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
    flatShading: opts.flat ?? false,
  });
}

/** Glossy candy material for berries, ladybug shell, apples: shiny highlights. */
export function gloss(color, opts = {}) {
  return std(color, { ...opts, rough: opts.rough ?? 0.22 });
}

/** A mesh with shadows on, positioned and rotated in one call. */
export function put(mesh, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function ball(r, color, opts = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), opts.mat ?? std(color, opts));
  return put(m, opts.x, opts.y, opts.z, opts.rx, opts.ry, opts.rz);
}

export function squashedBall(r, color, opts = {}) {
  const m = ball(r, color, opts);
  m.scale.set(opts.sx ?? 1, opts.sy ?? 1, opts.sz ?? 1);
  return m;
}

export function capsule(r, len, color, opts = {}) {
  const m = new THREE.Mesh(
    new THREE.CapsuleGeometry(r, len, 8, 20),
    opts.mat ?? std(color, opts),
  );
  return put(m, opts.x, opts.y, opts.z, opts.rx, opts.ry, opts.rz);
}

export function tube(rt, rb, h, color, opts = {}) {
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(rt, rb, h, opts.seg ?? 20),
    opts.mat ?? std(color, opts),
  );
  return put(m, opts.x, opts.y, opts.z, opts.rx, opts.ry, opts.rz);
}

export function cone(r, h, color, opts = {}) {
  const m = new THREE.Mesh(
    new THREE.ConeGeometry(r, h, opts.seg ?? 24),
    opts.mat ?? std(color, opts),
  );
  return put(m, opts.x, opts.y, opts.z, opts.rx, opts.ry, opts.rz);
}

export function box(w, h, d, color, opts = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), opts.mat ?? std(color, opts));
  return put(m, opts.x, opts.y, opts.z, opts.rx, opts.ry, opts.rz);
}

export function torus(r, t, color, opts = {}) {
  const m = new THREE.Mesh(
    new THREE.TorusGeometry(r, t, 14, 28, opts.arc ?? Math.PI * 2),
    opts.mat ?? std(color, opts),
  );
  return put(m, opts.x, opts.y, opts.z, opts.rx, opts.ry, opts.rz);
}

/** Lathe profile from [x, y] points — teardrops, vases, pumpkins, skep hives. */
export function lathe(points, color, opts = {}) {
  const pts = points.map(([x, y]) => new THREE.Vector2(x, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, opts.seg ?? 28), opts.mat ?? std(color, opts));
  return put(m, opts.x, opts.y, opts.z, opts.rx, opts.ry, opts.rz);
}

/** A group with every child added at once. */
export function group(...children) {
  const g = new THREE.Group();
  for (const c of children) if (c) g.add(c);
  return g;
}

/** Tiny glossy eyes: two white balls with dark pupils, on a face plane. */
export function eyes(parent, x, y, z, gap = 0.16, r = 0.055) {
  const white = gloss(0xffffff, { rough: 0.15 });
  const dark = gloss(0x222222, { rough: 0.15 });
  for (const s of [-1, 1]) {
    parent.add(ball(r, 0xffffff, { mat: white, x: x + s * gap, y, z }));
    parent.add(ball(r * 0.55, 0x222222, { mat: dark, x: x + s * gap, y: y - 0.005, z: z + r * 0.62 }));
  }
  return parent;
}
