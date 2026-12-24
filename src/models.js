import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const { PI, sin, cos, pow, abs, sign } = Math;
export const colors = [0x159dff, 0x8561ff, 0xff753f];
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent?.add(g);
  g.position.set(x, y, z);
  return g;
}
function finish(color, metalness = 0.26, roughness = 0.22, coat = 0) {
  return new T.MeshPhysicalMaterial({
    color,
    metalness,
    roughness,
    clearcoat: coat,
    clearcoatRoughness: 0.17,
  });
}
const flat = (color) => new T.MeshBasicMaterial({ color });
const chrome = finish(0xcad3ef, 0.94, 0.145);
const porcelain = finish(0xe9eeff, 0.13, 0.235, 0.48);
const screen = finish(0x070b20, 0.46, 0.19, 0.18);
const alloy = finish(0x24293e, 0.75, 0.22);
const lacquer = colors.map((x) => finish(x, 0.52, 0.22, 0.58));
const neon = [0x77f9ff, 0xb0adff, 0xffce89].map(flat);
const frost = finish(0xcfe6ff, 0.38, 0.16, 0.33);
const black = flat(0x071027);
const led = flat(0xe7fbff);

function mesh(parent, geo, mat, x, y, z) {
  const m = new T.Mesh(geo, mat);
  parent.add(m);
  m.position.set(x, y, z);
  return m;
}
// Rounded shells parameterized with signed powers. Cache shared surfaces.
const shapes = new Map();
function hull(p, ma, x, y, z, a, b, c, k = 0.76, j = 0.78) {
  const id = k + ":" + j;
  if (!shapes.has(id)) {
    const geom = new T.SphereGeometry(1, 36, 24);
    const vertices = geom.attributes.position;
    const power = (x, k) => (abs(x) < 1e-6 ? 0 : sign(x) * pow(abs(x), k));
    for (let i = 0; i < vertices.count; i++) {
      const y = vertices.getY(i),
        r = Math.hypot(vertices.getX(i), vertices.getZ(i)) || 1;
      vertices.setXYZ(
        i,
        power(vertices.getX(i) / r, j) * r ** k,
        power(y, k),
        power(vertices.getZ(i) / r, j) * r ** k,
      );
    }
    geom.computeVertexNormals();
    shapes.set(id, geom);
  }
  const m = mesh(p, shapes.get(id), ma, x, y, z);
  m.scale.set(a, b, c);
  return m;
}
const ball = new T.SphereGeometry(1, 24, 16);
function bead(p, ma, x, y, z, r, h = r, d = r) {
  const m = mesh(p, ball, ma, x, y, z);
  m.scale.set(r, h, d);
  return m;
}
function slab(p, ma, x, y, z, a, b, c, r) {
  return mesh(p, new RoundedBoxGeometry(a, b, c, 4, r), ma, x, y, z);
}
function round(p, ma, x, y, z, r, h) {
  return mesh(p, new T.CylinderGeometry(r, r, h, 80), ma, x, y, z);
}
function ring(p, ma, x, y, z, r, t) {
  return mesh(p, new T.TorusGeometry(r, t, 10, 96), ma, x, y, z);
}
function wire(p, ma, path, t) {
  const curve = new T.CatmullRomCurve3(path.map((v) => new T.Vector3(...v)));
  for (const pt of [path[0], path.at(-1)]) bead(p, ma, ...pt, t);
  return mesh(p, new T.TubeGeometry(curve, 32, t, 8), ma, 0, 0, 0);
}
function radial() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d"),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [k, a] of [
    [0, 1],
    [0.24, 0.72],
    [0.52, 0.26],
    [1, 0],
  ])
    g.addColorStop(k, "rgba(255,255,255," + a + ")");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(canvas);
}
const fade = radial();
function glow(p, color, x, y, z, w, h, opacity = 0.6, shadow = false) {
  const mat = new T.SpriteMaterial({
    color,
    map: fade,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: shadow ? T.NormalBlending : T.AdditiveBlending,
  });
  const m = new T.Sprite(mat);
  m.position.set(x, y, z);
  m.scale.set(w, h, 1);
  p.add(m);
  return m;
}

// HDR studio light cards, ceiling diffuser, dark horizon and cool floor bounce.
export function studio() {
  const w = 256,
    h = 128,
    pixels = new Float32Array(w * h * 4);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const theta = (i / w - 0.5) * 2 * PI,
        phi = (j / h - 0.5) * PI;
      const x = cos(theta) * cos(phi),
        y = sin(phi),
        z = sin(theta) * cos(phi);
      const strip = (cx, cy, sx, sy) =>
        Math.exp(-pow((x - cx) / sx, 8) - pow((y - cy) / sy, 8));
      const a =
        z > 0
          ? strip(-0.53, 0.62, 0.36, 0.088) * 6 +
            strip(0.79, 0.16, 0.048, 0.48) * 4
          : strip(0.24, 0.56, 0.57, 0.25) * 6;
      const b = 0.13 + Math.max(0, y) * 0.68 + Math.max(0, -y) * 0.4;
      const rim = z < 0 && abs(x) > 0.77 ? 2 : 0;
      pixels.set(
        [b + a + rim * 0.45, b + a + rim * 0.68, b * 1.24 + a + rim, 1],
        4 * (i + j * w),
      );
    }
  const tex = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType);
  tex.mapping = T.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}

export function agent(parent, id) {
  const base = group(parent),
    body = group(base),
    head = group(body, 0, 0.39, 0.012);
  const paint = lacquer[id],
    light = neon[id];
  const pearl = finish([0xa4deff, 0xc8bcff, 0xffc198][id], 0.28, 0.19, 0.45);
  const face = group(head, 0, -0.048, 0);
  const arms = [],
    eyes = [];
  hull(body, porcelain, 0, -0.92, -0.04, 0.75, 0.68, 0.61, 0.83, 0.88);
  hull(body, alloy, 0, -1.48, -0.05, 0.51, 0.115, 0.41);
  hull(body, paint, 0, -1.54, -0.05, 0.46, 0.095, 0.37);
  bead(body, chrome, 0, -0.96, 0.555, 0.168, 0.168, 0.045);
  bead(body, paint, 0, -0.96, 0.59, 0.13, 0.13, 0.039);
  bead(body, light, 0, -0.96, 0.62, 0.058, 0.058, 0.018);
  glow(body, colors[id], 0, -0.96, 0.65, 0.43, 0.43, 0.78);
  hull(
    head,
    id === 1 ? porcelain : pearl,
    0,
    0,
    0,
    1.406,
    0.975,
    0.956,
    0.72,
    0.77,
  );
  hull(face, chrome, 0, 0, 0.65, 1.245, 0.775, 0.398, 0.72, 0.8);
  hull(face, paint, 0, 0, 0.687, 1.225, 0.751, 0.388, 0.72, 0.8);
  hull(face, screen, 0, 0, 0.733, 1.177, 0.707, 0.393, 0.71, 0.835);
  for (const d of [-1, 1]) {
    const arm = group(body, d * 0.77, -0.61, 0);
    arms.push(arm);
    bead(arm, alloy, 0, 0, 0, 0.204);
    hull(arm, pearl, 0, -0.325, 0, 0.235, 0.485, 0.33, 0.94, 1);
    hull(arm, paint, 0, -0.636, 0, 0.17, 0.155, 0.225, 0.92, 1);
    hull(head, chrome, d * 1.354, -0.025, 0, 0.164, 0.505, 0.465);
    hull(head, paint, d * 1.46, -0.025, 0.008, 0.2, 0.45, 0.415);
    bead(head, pearl, d * 1.614, -0.025, 0, 0.05, 0.304, 0.274);
    ring(head, light, d * 1.656, -0.025, 0, 0.179, 0.012).rotation.y = PI / 2;
    const eye = group(face, d * 0.434, 0.075, 1.108);
    eye.rotation.y = d * 0.21;
    eyes.push(eye);
    if (id === 2)
      wire(
        eye,
        light,
        [
          [-0.134, -0.036, 0],
          [-0.085, 0.04, 0.003],
          [0, 0.065, 0.003],
          [0.085, 0.04, 0.003],
          [0.134, -0.036, 0],
        ],
        0.046,
      );
    else hull(eye, light, 0, 0, 0, 0.087, 0.196, 0.034, 0.87, 1);
    glow(eye, colors[id], 0, 0, 0.043, 0.59, 0.72, 0.5);
    glow(face, 0xff4cab, d * 0.71, -0.129, 1.056, 0.32, 0.113, 0.39);
  }
  wire(
    face,
    light,
    [
      [-0.15, -0.172, 1.119],
      [-0.075, -0.226, 1.113],
      [0, -0.239, 1.11],
      [0.075, -0.226, 1.113],
      [0.15, -0.172, 1.119],
    ],
    0.027,
  );
  if (id === 0) {
    wire(
      head,
      chrome,
      [
        [0, 0.88, 0],
        [0.04, 1.21, 0],
      ],
      0.045,
    );
    bead(head, paint, 0.045, 1.255, 0, 0.145);
  } else if (id === 2) {
    for (const d of [-1, 1])
      bead(head, paint, d * 0.8, 0.863, -0.04, 0.17, 0.34, 0.175).rotation.z =
        -d * 0.54;
  } else {
    for (const d of [-1, 1])
      bead(
        head,
        paint,
        d * 0.13,
        1.04,
        -0.01,
        0.145,
        d > 0 ? 0.263 : 0.2,
        0.15,
      ).rotation.z = -d * 0.65;
  }
  // Neck, shoulders, gaze and eyelids have separate local pivots.
  function pose(t, px, py, focus = 0, spin = 0) {
    const phase = id * 1.85;
    body.position.y = 0.072 * sin(t * 1.83 + phase) + focus * 0.11;
    body.rotation.set(
      0.03 * sin(t + phase),
      0.38 - id * 0.38 + spin + 0.074 * sin(t * 0.78 + phase),
      0.037 * sin(t + phase),
    );
    head.rotation.set(
      -0.138 + py * 0.16 + 0.041 * sin(t * 1.4 + phase),
      px * 0.32 + 0.06 * cos(t + phase),
      0.062 * cos(t * 0.95 + phase) + 0.12 * focus,
    );
    const blink = (t + id * 1.37) % (4.7 + id * 0.47);
    eyes.forEach(
      (eye) =>
        (eye.scale.y = 1 - 0.94 * Math.exp(-(((blink - 2.72) / 0.063) ** 2))),
    );
    arms.forEach((arm, i) => {
      const d = i ? 1 : -1;
      arm.rotation.x = 0.1 * cos(phase + t * 1.5 + i) - 0.08;
      arm.rotation.z =
        d *
        (0.36 +
          0.095 * sin(t * 2 + phase + i) +
          (i === 1 ? focus * (1.45 + 0.24 * sin(t * 7)) : 0));
    });
  }
  return { base, pose };
}

export function ensemble(scene, selectable = false) {
  const robots = colors.map((color, i) => {
    const platform = group(scene, (i - 1) * 3.38, -1.88, i === 1 ? 0 : -0.32);
    const scale = i === 1 ? 1 : 0.808;
    platform.scale.setScalar(scale);
    glow(platform, 0x242555, 0, -0.205, -0.05, 4.68, 0.67, 0.4, true);
    round(platform, chrome, 0, -0.084, 0, 1.697, 0.136);
    round(platform, frost, 0, 0.008, 0, 1.68, 0.06);
    const loop = ring(platform, neon[i], 0, 0.036, 0, 1.59, 0.016);
    loop.rotation.x = PI / 2;
    const rim = ring(platform, lacquer[i], 0, -0.045, 0, 1.703, 0.02);
    rim.rotation.x = PI / 2;
    glow(platform, color, 0, 0.082, 0.16, 2.5, 0.35, 0.96);
    glow(platform, 0x1b1947, 0, 0.09, 0.04, 2.32, 0.34, 0.54, true);
    const robot = agent(platform, i);
    robot.base.position.y = 1.96;
    return { ...robot, platform };
  });
  return (t, pointer, hover, spin, scroll) => {
    robots.forEach(({ pose, platform }, i) => {
      if (selectable)
        platform.visible =
          !!document.querySelectorAll("#members input")[i]?.checked;
      pose(t, pointer.x, pointer.y, hover[i], spin + scroll * (1 - i) * 0.54);
    });
  };
}

function page(root, y, depth, paint) {
  const paper = group(root, 0, y, depth);
  slab(paper, porcelain, 0, 0, 0, 2, 2.55, 0.1, 0.05);
  slab(paper, paint, -0.32, 0.65, 0.061, 0.83, 0.16, 0.04, 0.02);
  for (let i = 0; i < 5; i++)
    slab(
      paper,
      i === 4 ? paint : chrome,
      i === 4 ? -0.26 : 0,
      0.24 - i * 0.295,
      0.06,
      i === 4 ? 0.92 : 1.44,
      0.077,
      0.036,
      0.015,
    );
  return paper;
}
export function sculpture(root, name) {
  const parts = [];
  if (name === "layers") {
    for (let i = 0; i < 4; i++) {
      const part = group(root, 0, (i - 1.5) * 0.62, 0);
      slab(
        part,
        i === 1 ? lacquer[1] : frost,
        0,
        0,
        0,
        2.35,
        0.215,
        2.35,
        0.098,
      );
      slab(
        part,
        i % 2 ? neon[1] : chrome,
        0,
        -0.065,
        0,
        2.36,
        0.039,
        2.36,
        0.019,
      );
      parts.push(part);
    }
    for (let i = 0; i < 3; i++)
      bead(parts[3], lacquer[i], (i - 1) * 0.59, 0.14, 0, 0.225);
  } else if (name === "safe") {
    slab(root, lacquer[0], 0, -0.35, 0, 2.46, 1.94, 1.13, 0.29);
    slab(root, porcelain, 0, -0.32, 0.15, 2.42, 1.87, 1.02, 0.28);
    wire(
      root,
      chrome,
      [
        [-0.76, 0.21, 0],
        [-0.76, 1, 0],
        [-0.54, 1.47, 0],
        [0, 1.66, 0],
        [0.54, 1.47, 0],
        [0.76, 1, 0],
        [0.76, 0.21, 0],
      ],
      0.17,
    );
    bead(root, alloy, 0, -0.23, 0.63, 0.246, 0.246, 0.064);
    slab(root, alloy, 0, -0.46, 0.65, 0.181, 0.59, 0.078, 0.036);
  } else if (name === "folder") {
    slab(root, lacquer[0], 0, -0.24, -0.42, 3.2, 2.08, 0.17, 0.084);
    slab(root, lacquer[0], -0.97, 0.83, -0.42, 1.26, 0.48, 0.166, 0.082);
    for (let i = 0; i < 2; i++)
      parts.push(page(root, 0.28, 0.04 - i * 0.23, lacquer[i]));
    slab(
      root,
      finish(0x70c2ff, 0.37, 0.2, 0.5),
      0,
      -0.44,
      0.43,
      3.26,
      1.78,
      0.18,
      0.089,
    ).rotation.x = -0.19;
  } else if (name === "mail") {
    slab(root, chrome, 0, -0.21, -0.24, 3.24, 2.18, 0.25, 0.12);
    parts.push(page(root, 0.38, 0, lacquer[1]));
    slab(root, porcelain, 0, -0.35, 0.24, 3.16, 1.92, 0.2, 0.08);
    wire(
      root,
      lacquer[1],
      [
        [-1.5, 0.52, 0.35],
        [0, -0.51, 0.35],
        [1.5, 0.52, 0.35],
      ],
      0.062,
    );
  } else if (name === "code") {
    slab(root, alloy, 0, 0.13, 0, 3.6, 2.26, 0.216, 0.106);
    slab(root, screen, 0, 0.14, 0.109, 3.42, 2.07, 0.052, 0.025);
    for (let j = 0; j < 3; j++)
      bead(root, neon[2 - j], -1.43 + j * 0.18, 0.954, 0.144, 0.054);
    for (let i = 0; i < 7; i++) {
      const l = [1.55, 0.9, 1.86, 1.47, 0.75, 2.08, 1.13][i];
      parts.push(
        slab(
          root,
          neon[i % 3],
          -1.4 + l / 2 + (i % 3) * 0.22,
          0.66 - i * 0.212,
          0.152,
          l,
          0.069,
          0.024,
          0.012,
        ),
      );
    }
    slab(root, chrome, 0, -1.1, 0.61, 3.84, 0.15, 1.68, 0.072);
    slab(root, alloy, 0, -1.017, 0.49, 3.15, 0.021, 0.78, 0.01);
  } else {
    const r = agent(root, name === "hello" ? 2 : 0);
    return (t, scroll, x, spin) => {
      r.pose(t, x, scroll, 0.7, spin + scroll * 0.54);
      root.rotation.y = name === "hello" ? 0.51 : -0.4;
    };
  }
  return (t, scroll, x, spin) => {
    root.rotation.set(
      name === "layers" ? 0.39 + scroll * 0.22 : 0.11 + scroll * 0.12,
      spin +
        (name === "layers" ? 0.58 : -0.42) +
        scroll * 0.64 +
        x * 0.15 +
        sin(t * 0.6) * 0.14,
      -0.08 + sin(t * 0.86) * 0.034,
    );
    root.position.y = 0.075 * sin(t * 1.46);
    parts.forEach((part, i) => {
      if (name === "layers") {
        part.rotation.y = 0.13 * sin(t * 0.9 + i * 0.42) + scroll * 0.22 * i;
        part.position.y = (i - 1.5) * (0.62 + 0.08 * sin(t * 1.25));
      }
      if (name === "folder" || name === "mail") {
        part.rotation.z = (i ? -0.19 : 0.09) + 0.08 * sin(t);
        part.position.y = 0.17 + i * 0.14 + 0.19 * sin(t + i);
      }
      if (name === "code") part.scale.x = 0.79 + 0.2 * sin(t * 1.5 + i);
    });
  };
}
