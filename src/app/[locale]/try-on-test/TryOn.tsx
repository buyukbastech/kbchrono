"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useRef, useState } from "react";

type Item =
  | { id: string; name: string; src: string; kind: "watch"; mm: number; thick: number }
  | { id: string; name: string; src: string; kind: "bangle"; metal: "yellow" | "pave" };

const ITEMS: Item[] = [
  { id: "ro41", name: "Royal Oak 41 Rose Gold", src: "/tryon/ap-royal-oak-41.png", kind: "watch", mm: 41, thick: 10.4 },
  { id: "roc", name: "Royal Oak Chrono", src: "/tryon/ap-royal-oak-chrono.png", kind: "watch", mm: 38, thick: 11 },
  { id: "rm", name: "RM 67-02", src: "/tryon/rm-67-02.png", kind: "watch", mm: 38.7, thick: 7.8 },
  { id: "love", name: "Love Bracelet Yellow Gold", src: "/tryon/cartier-love-yellow.png", kind: "bangle", metal: "yellow" },
  { id: "pave", name: "Love Bracelet Pavé", src: "/tryon/cartier-love-pave-white.png", kind: "bangle", metal: "pave" },
];

const VER = "0.10.14";
const MP = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}`;
const MODEL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
const dyn = new Function("u", "return import(u)") as (u: string) => Promise<any>;

/* ---------- 3D engine (wrist modelled as an elliptic cylinder) ---------- */
type Pose = { px: number; py: number; s: number; q: any; A: number };

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
}

function envTexture(T: any) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.3, "#f4f0e8"); gr.addColorStop(0.5, "#9c968b");
  gr.addColorStop(0.62, "#4a443d"); gr.addColorStop(1, "#191714");
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "rgba(255,255,255,.95)";
  [[80, 60, 180, 90], [420, 40, 140, 120], [760, 70, 200, 80]].forEach(([x, y, w, h]) => g.fillRect(x, y, w, h));
  const t = new T.CanvasTexture(c);
  t.mapping = T.EquirectangularReflectionMapping;
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

function loveTexture(T: any, metal: "yellow" | "pave") {
  const W = 2048, H = 96, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const base = metal === "yellow" ? ["#b8893f", "#f3d58f", "#c99a48"] : ["#9a9a9a", "#f2f2f2", "#a8a8a8"];
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, base[0]); gr.addColorStop(0.5, base[1]); gr.addColorStop(1, base[2]);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  if (metal === "pave") {
    for (let y = 9; y < H; y += 13) for (let x = (y / 13) % 2 ? 6 : 12; x < W; x += 12) {
      g.fillStyle = "#6f6f6f"; g.beginPath(); g.arc(x, y, 5.4, 0, 7); g.fill();
      g.fillStyle = Math.random() > 0.85 ? "#ffffff" : "#e4e7ea"; g.beginPath(); g.arc(x, y, 4.2, 0, 7); g.fill();
    }
  }
  const n = 10;
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * (W / n), y = H / 2, r = 27;
    g.fillStyle = metal === "yellow" ? "#8a6428" : "#777";
    g.beginPath(); g.arc(x, y, r + 3, 0, 7); g.fill();
    const rg = g.createRadialGradient(x - 8, y - 8, 2, x, y, r);
    rg.addColorStop(0, base[1]); rg.addColorStop(1, base[0]);
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.save(); g.translate(x, y); g.rotate(-0.6 + (i % 2) * 0.25);
    g.fillStyle = metal === "yellow" ? "#5e4318" : "#555"; g.fillRect(-r * 0.8, -3, r * 1.6, 6);
    g.restore();
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = T.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

function analyse(im: HTMLImageElement) {
  const c = document.createElement("canvas");
  c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext("2d")!;
  g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  const w = c.width, h = c.height;
  const span = (y: number, th: number) => {
    let a = -1, b = -1;
    for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] >= th) { if (a < 0) a = x; b = x; }
    return [a, b];
  };
  let y0 = 0, y1 = h - 1, maxW = 0;
  for (let y = 0; y < h; y++) { const [a] = span(y, 250); if (a >= 0) { y0 = y; break; } }
  for (let y = h - 1; y >= 0; y--) { const [a] = span(y, 250); if (a >= 0) { y1 = y; break; } }
  for (let y = y0; y <= y1; y++) { const [a, b] = span(y, 200); if (a >= 0) maxW = Math.max(maxW, b - a); }
  // strap/bracelet sample: the rows just outside the case (the faded strap ends), made opaque
  const K = Math.max(8, Math.min(40, Math.round((y1 - y0) / 12)));
  let fv = 0;
  for (let y = 0; y < h; y++) { const [a] = span(y, 50); if (a >= 0) { fv = y; break; } }
  const sy = Math.min(fv + 3, Math.max(0, y0 - K));
  let sx0: number, sx1: number;
  sx0 = 0; sx1 = w;
  for (let y = sy; y < sy + K; y++) { const [a, b] = span(y, 40); if (a >= 0) { sx0 = Math.max(sx0, a); sx1 = Math.min(sx1, b); } }
  if (sx1 - sx0 < w * 0.2) { sx0 = Math.round(w * 0.3); sx1 = Math.round(w * 0.7); }
  sx0 += 5; sx1 -= 5;
  const strap = document.createElement("canvas");
  strap.width = Math.max(4, sx1 - sx0); strap.height = K;
  const sg = strap.getContext("2d")!;
  sg.drawImage(c, sx0, sy, sx1 - sx0, K, 0, 0, sx1 - sx0, K);
  const sd = sg.getImageData(0, 0, strap.width, K);
  for (let i = 3; i < sd.data.length; i += 4) sd.data[i] = 255;
  sg.putImageData(sd, 0, 0);
  return { w, h, y0, y1, maxW, strap, strapCols: sx1 - sx0, K, outline: traceOutline(d, w, y0, y1) };
}


/* trace the outline of the watch case from the photo's alpha (Moore neighbour tracing + simplification) */
function traceOutline(d: Uint8ClampedArray, w: number, y0: number, y1: number, step = 2): [number, number][] {
  const gw = Math.floor(w / step), gy0 = Math.ceil(y0 / step), gy1 = Math.floor(y1 / step);
  const filled = (gx: number, gy: number) =>
    gx >= 0 && gx < gw && gy >= gy0 && gy <= gy1 && d[((gy * step) * w + gx * step) * 4 + 3] >= 200;
  let sx = -1, sy = -1;
  outer: for (let gy = gy0; gy <= gy1; gy++) for (let gx = 0; gx < gw; gx++) if (filled(gx, gy)) { sx = gx; sy = gy; break outer; }
  if (sx < 0) return [];
  const D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const pts: [number, number][] = [[sx, sy]];
  let cx = sx, cy = sy, dir = 0;
  for (let n = 0; n < 40000; n++) {
    let found = false;
    for (let k = 0; k < 8; k++) {
      const nd = (dir + 6 + k) % 8, nx = cx + D[nd][0], ny = cy + D[nd][1];
      if (filled(nx, ny)) { cx = nx; cy = ny; dir = nd; found = true; break; }
    }
    if (!found || (cx === sx && cy === sy)) break;
    pts.push([cx, cy]);
  }
  const simp = (p: [number, number][], eps: number): [number, number][] => {
    if (p.length < 3) return p;
    const [ax, ay] = p[0], [bx, by] = p[p.length - 1];
    let mi = 0, md = 0;
    const L = Math.hypot(bx - ax, by - ay) || 1;
    for (let i = 1; i < p.length - 1; i++) {
      const dd = Math.abs((bx - ax) * (ay - p[i][1]) - (ax - p[i][0]) * (by - ay)) / L;
      if (dd > md) { md = dd; mi = i; }
    }
    if (md <= eps) return [p[0], p[p.length - 1]];
    return [...simp(p.slice(0, mi + 1), eps).slice(0, -1), ...simp(p.slice(mi), eps)];
  };
  const half = Math.floor(pts.length / 2);
  const out = [...simp(pts.slice(0, half + 1), 0.6).slice(0, -1), ...simp(pts.slice(half), 0.6).slice(0, -1)];
  return out.map(([x, y]) => [x * step, y * step]);
}

function quad(T: any, x0: number, x1: number, y0: number, y1: number, z: number, uv: number[]) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute([x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z], 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute("normal", new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}

function stripGeom(T: any, pts: [number, number][], halfW: number, vScale: number, mirror: boolean) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let L = 0;
  pts.forEach(([x, z], i) => {
    if (i) L += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
    const X = mirror ? -x : x;
    pos.push(X, -halfW, z, X, halfW, z);
    uv.push(0, L * vScale, 1, L * vScale);
    if (i) { const k = i * 2; if (mirror) idx.push(k - 2, k - 1, k, k - 1, k + 1, k); else idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function ellipseCyl(T: any, A: number, B: number, y0: number, y1: number) {
  const pos: number[] = [], idx: number[] = [], n = 64;
  for (let i = 0; i <= n; i++) {
    const f = (i / n) * Math.PI * 2, x = A * Math.sin(f), z = B * Math.cos(f);
    pos.push(x, y0, z, x, y1, z);
    if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

function ringGeom(T: any, Ao: number, Bo: number, Ai: number, Bi: number, w: number) {
  // outer textured band + flat rims
  const n = 180, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const add = (x: number, y: number, z: number, u: number, v: number) => { pos.push(x, y, z); uv.push(u, v); return pos.length / 3 - 1; };
  const outer: number[] = [];
  for (let i = 0; i <= n; i++) {
    const f = (i / n) * Math.PI * 2, s = Math.sin(f), c = Math.cos(f);
    outer.push(add(Ao * s, -w / 2, Bo * c, i / n, 0), add(Ao * s, w / 2, Bo * c, i / n, 1));
  }
  for (let i = 1; i <= n; i++) { const a = outer[(i - 1) * 2], b = outer[(i - 1) * 2 + 1], c2 = outer[i * 2], d = outer[i * 2 + 1]; idx.push(a, b, c2, b, d, c2); }
  for (const side of [-1, 1]) {
    const rim: number[] = [];
    for (let i = 0; i <= n; i++) {
      const f = (i / n) * Math.PI * 2, s = Math.sin(f), c = Math.cos(f);
      rim.push(add(Ao * s, (side * w) / 2, Bo * c, 0.001, 0.5), add(Ai * s, (side * w) / 2, Bi * c, 0.001, 0.5));
    }
    for (let i = 1; i <= n; i++) { const a = rim[(i - 1) * 2], b = rim[(i - 1) * 2 + 1], c2 = rim[i * 2], d = rim[i * 2 + 1]; idx.push(a, b, c2, b, d, c2); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

class Engine {
  T: any; r: any; scene: any; cam: any; root: any; wrist: any; content: any = null;
  W = 0; H = 0; builtKey = ""; cache: Record<string, any> = {};
  constructor(T: any, canvas: HTMLCanvasElement) {
    this.T = T;
    this.r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
    this.r.setClearColor(0x000000, 0);
    this.scene = new T.Scene();
    this.scene.environment = envTexture(T);
    this.scene.add(new T.AmbientLight(0xffffff, 0.95));
    const dl = new T.DirectionalLight(0xffffff, 0.75);
    dl.position.set(0.2, 0.6, 1);
    this.scene.add(dl);
    this.cam = new T.OrthographicCamera(0, 1, 0, -1, 0.1, 40000);
    this.cam.position.z = 20000;
    this.root = new T.Group();
    this.wrist = new T.Group();
    this.root.add(this.wrist);
    this.scene.add(this.root);
  }
  size(W: number, H: number) {
    if (W === this.W && H === this.H) return;
    this.W = W; this.H = H;
    this.r.setSize(W, H, false);
    Object.assign(this.cam, { left: 0, right: W, top: 0, bottom: -H });
    this.cam.updateProjectionMatrix();
  }
  async build(item: Item, A: number, fit: number) {
    const key = `${item.id}|${A.toFixed(4)}|${fit}`;
    if (key === this.builtKey) return;
    this.builtKey = key;
    const T = this.T;
    if (this.content) { this.wrist.remove(this.content); this.content.traverse((o: any) => o.geometry?.dispose()); }
    const g = new T.Group();
    const a = A * fit, b = a * 0.68;
    // occluder: the wrist/forearm itself hides whatever goes behind it
    // occluder (bangle only): the wrist hides the far side of the ring. Watch parts use back-face culling instead.
    const occ = new T.Mesh(ellipseCyl(T, a, b, -0.12, 0.05), new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide }));
    occ.renderOrder = -1;
    occ.visible = item.kind === "bangle";
    g.add(occ);
    if (item.kind === "watch") {
      const im = this.cache[item.src] ?? (this.cache[item.src] = await loadImg(item.src));
      const an = this.cache[item.src + "#a"] ?? (this.cache[item.src + "#a"] = analyse(im));
      const tex = this.cache[item.src + "#t"] ?? (this.cache[item.src + "#t"] = Object.assign(new T.Texture(im), { colorSpace: T.SRGBColorSpace, anisotropy: 8, needsUpdate: true }));
      const mpp = (item.mm * 1.08) / 1000 / an.maxW;
      const h0 = ((an.y1 - an.y0) / 2) * mpp;
      const th = item.thick / 1000;
      const zb = b + 0.0015;
      // solid case: the photo's own silhouette extruded into 3D, with bevelled metal edges
      const rc = (an.y0 + an.y1) / 2;
      const toLocal = (col: number, row: number) => new T.Vector2((row - rc) * mpp, (col - an.w / 2) * mpp);
      const shape = new T.Shape(an.outline.map(([c, r]: [number, number]) => toLocal(c, r)));
      const bevT = th * 0.22, bevS = 0.0007;
      const geo = new T.ExtrudeGeometry(shape, { depth: th - 2 * bevT, bevelEnabled: true, bevelThickness: bevT, bevelSize: bevS, bevelOffset: -bevS, bevelSegments: 4, curveSegments: 1 });
      const pos = geo.attributes.position, uvs = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        uvs[i * 2] = (y / mpp + an.w / 2) / an.w;
        uvs[i * 2 + 1] = 1 - (x / mpp + rc) / an.h;
      }
      geo.setAttribute("uv", new T.BufferAttribute(uvs, 2));
      geo.computeVertexNormals();
      const capMat = new T.MeshBasicMaterial({ map: tex });
      const sideMat = new T.MeshStandardMaterial({ map: tex, metalness: 0.55, roughness: 0.32, envMapIntensity: 1 });
      const body = new T.Mesh(geo, [capMat, sideMat]);
      body.position.z = zb + bevT;
      g.add(body);
      // soft contact shadow on the skin under the case
      const sc = document.createElement("canvas");
      sc.width = sc.height = 128;
      const sg2 = sc.getContext("2d")!;
      const rg = sg2.createRadialGradient(64, 64, 10, 64, 64, 64);
      rg.addColorStop(0, "rgba(0,0,0,.5)"); rg.addColorStop(0.6, "rgba(0,0,0,.25)"); rg.addColorStop(1, "rgba(0,0,0,0)");
      sg2.fillStyle = rg; sg2.fillRect(0, 0, 128, 128);
      const cw = an.maxW * mpp;
      const shadow = new T.Mesh(new T.PlaneGeometry(h0 * 2.5, cw * 1.35), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false }));
      shadow.position.set(0.001, -0.001, b + 0.0004);
      g.add(shadow);
      // strap / bracelet: continues from the lugs and wraps round the wrist
      const st = this.cache[item.src + "#s"] ?? (this.cache[item.src + "#s"] = Object.assign(new T.CanvasTexture(an.strap), { colorSpace: T.SRGBColorSpace, wrapT: T.MirroredRepeatWrapping }));
      const sw = an.strapCols * mpp, tile = an.K * mpp;
      const ea = a + 0.0012, eb = b + 0.0012;
      const zl = zb + th * 0.35;
      const f1 = Math.asin(Math.min((h0 + 0.002) / ea, 0.97));
      for (const mirror of [false, true]) {
        const pts: [number, number][] = [[h0 - 0.003, zl], [h0 + 0.0015, zl - 0.001]];
        for (let k = 0; k <= 40; k++) { const f = f1 + ((Math.PI - f1) * k) / 40; pts.push([ea * Math.sin(f), eb * Math.cos(f)]); }
        const geo = stripGeom(T, pts, sw / 2, 1 / tile, mirror);
        const m = new T.Mesh(geo, new T.MeshLambertMaterial({ map: st }));
        g.add(m);
      }
    } else {
      const tex = this.cache[item.id + "#love"] ?? (this.cache[item.id + "#love"] = loveTexture(T, item.metal));
      const ao = a * 1.16, bo = b * 1.32;
      const geo = ringGeom(T, ao, bo, ao - 0.0026, bo - 0.0026, 0.0061);
      const mat = new T.MeshStandardMaterial({ map: tex, metalness: 1, roughness: 0.24, envMapIntensity: 1.15, side: T.DoubleSide });
      const ring = new T.Mesh(geo, mat);
      ring.rotation.x = 0.04;
      ring.position.y = 0.006;
      g.add(ring);
    }
    this.content = g;
    this.wrist.add(g);
  }
  render(p: Pose | null, shift: number) {
    this.root.visible = !!p;
    if (p) {
      this.root.position.set(p.px, -p.py, 0);
      this.root.quaternion.copy(p.q);
      this.root.scale.setScalar(p.s);
      this.wrist.position.set(0, -p.A * 0.55 + shift * p.A, 0);
    }
    this.r.render(this.scene, this.cam);
  }
}

function computePose(T: any, lm: any[], wl: any[], label: string | undefined, W: number, H: number) {
  const raw5 = Math.hypot(wl[5].x - wl[17].x, wl[5].y - wl[17].y, wl[5].z - wl[17].z) || 0.05;
  const k = 0.055 / raw5; // average adult knuckle span (index→little finger joints) ≈ 55 mm
  const t = (i: number) => new T.Vector3(wl[i].x * k, -wl[i].y * k, -wl[i].z * k * 0.6); // depth is noisy: damp it
  const P = (i: number) => ({ x: lm[i].x * W, y: lm[i].y * H });
  const w0 = t(0), w5 = t(5), w9 = t(9), w17 = t(17);
  const Y = w9.clone().sub(w0);
  Y.normalize();
  const N = new T.Vector3().crossVectors(w5.clone().sub(w0), w17.clone().sub(w0)).normalize();
  // back of the hand: -N for a right hand, +N for a left hand
  let Z = N.clone().multiplyScalar(label === "Right" ? -1 : 1);
  const d517 = w5.distanceTo(w17);
  const centroid = w0.clone().add(w5).add(w17).multiplyScalar(1 / 3);
  const tips = [8, 12, 16, 20].map(t).reduce((acc: any, v: any) => acc.add(v), new T.Vector3()).multiplyScalar(0.25);
  const curl = tips.sub(centroid).dot(N);
  if (Math.abs(curl) > d517 * 0.6) Z = N.clone().multiplyScalar(curl > 0 ? -1 : 1); // fingers bend towards the palm
  Z.sub(Y.clone().multiplyScalar(Z.dot(Y))).normalize();
  const U = new T.Vector3().crossVectors(Y, Z).normalize();
  const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(U, Y, Z));
  // guard against wild depth estimates: never tilt the face more than ~57° away from the camera
  const cosMax = 0.55, view = new T.Vector3(0, 0, 1);
  if (Z.z > -0.2 && Z.z < cosMax) {
    const axis = new T.Vector3().crossVectors(Z, view).normalize();
    const extra = Math.acos(Math.max(-1, Math.min(1, Z.z))) - Math.acos(cosMax);
    q.premultiply(new T.Quaternion().setFromAxisAngle(axis, extra));
  }
  let pix = 0, met = 0;
  for (const [i, j] of [[0, 5], [0, 17], [5, 17], [0, 9]]) {
    const a = P(i), b = P(j), A = t(i), B = t(j);
    pix += Math.hypot(a.x - b.x, a.y - b.y);
    met += Math.hypot(A.x - B.x, A.y - B.y);
  }
  const p0 = P(0);
  return { px: p0.x, py: p0.y, s: pix / Math.max(met, 1e-4), q, A: d517 * 0.57 } as Pose;
}

export function TryOn() {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const glc = useRef<HTMLCanvasElement>(null);
  const lmRef = useRef<any>(null);
  const eng = useRef<Engine | null>(null);
  const smooth = useRef<Pose | null>(null);
  const photo = useRef<HTMLImageElement | null>(null);
  const raf = useRef(0);
  const [item, setItem] = useState<Item>(ITEMS[0]);
  const [mode, setMode] = useState<"idle" | "live" | "photo">("idle");
  const [status, setStatus] = useState("");
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [fit, setFit] = useState(1);
  const [shift, setShift] = useState(0);
  const st = useRef({ item, fit, shift });
  st.current = { item, fit, shift };

  const init = useCallback(async (runningMode: "VIDEO" | "IMAGE") => {
    if (!eng.current) {
      setStatus("Preparing try-on… (a few seconds)");
      const [v, T] = await Promise.all([dyn(`${MP}/vision_bundle.mjs`), dyn(THREE_URL)]);
      const fs = await v.FilesetResolver.forVisionTasks(`${MP}/wasm`);
      lmRef.current = await v.HandLandmarker.createFromOptions(fs, {
        baseOptions: { modelAssetPath: MODEL, delegate: "GPU" }, numHands: 1, runningMode,
      });
      eng.current = new Engine(T, glc.current!);
      setStatus("");
    } else await lmRef.current.setOptions({ runningMode });
    return { lm: lmRef.current, e: eng.current! };
  }, []);

  const place = async (res: any, W: number, H: number, smoothK: number) => {
    const e = eng.current!;
    const lm = res?.landmarks?.[0], wl = res?.worldLandmarks?.[0];
    if (!lm || !wl) { smooth.current = null; e.render(null, 0); return false; }
    const label = (res.handedness ?? res.handednesses)?.[0]?.[0]?.categoryName;
    const raw = computePose(e.T, lm, wl, label, W, H);
    const s = smooth.current;
    if (s && smoothK < 1) {
      s.px += (raw.px - s.px) * smoothK; s.py += (raw.py - s.py) * smoothK; s.s += (raw.s - s.s) * smoothK;
      s.A += (raw.A - s.A) * smoothK * 0.3; s.q.slerp(raw.q, smoothK);
    } else smooth.current = raw;
    const p = smooth.current!;
    const { item: it, fit: f, shift: sh } = st.current;
    await e.build(it, Math.round(p.A / 0.0015) * 0.0015, f);
    e.render(p, sh);
    return true;
  };

  const loop = useCallback(async () => {
    const v = video.current, c = canvas.current, e = eng.current, lm = lmRef.current;
    if (!v || !c || !e || !lm) return;
    if (v.readyState >= 2) {
      if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
      e.size(c.width, c.height);
      c.getContext("2d")!.drawImage(v, 0, 0, c.width, c.height);
      const ok = await place(lm.detectForVideo(v, performance.now()), c.width, c.height, 0.45);
      setStatus(ok ? "" : "Show your wrist and the back of your hand");
    }
    raf.current = requestAnimationFrame(loop);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const startLive = async (f = facing) => {
    try {
      cancelAnimationFrame(raf.current);
      setMode("live");
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: f, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
      const v = video.current!;
      (v.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop());
      v.srcObject = stream;
      await v.play();
      await init("VIDEO");
      smooth.current = null;
      raf.current = requestAnimationFrame(loop);
    } catch {
      setStatus("Camera permission is needed. You can also use a photo.");
      setMode("idle");
    }
  };

  const renderPhoto = useCallback(async () => {
    const im = photo.current, c = canvas.current;
    if (!im || !c) return;
    const { lm, e } = await init("IMAGE");
    c.width = im.naturalWidth; c.height = im.naturalHeight;
    e.size(c.width, c.height);
    c.getContext("2d")!.drawImage(im, 0, 0);
    smooth.current = null;
    const ok = await place(lm.detect(im), c.width, c.height, 1);
    setStatus(ok ? "" : "Wrist not found. Try a clearer photo of your wrist and hand.");
  }, [init]); // eslint-disable-line react-hooks/exhaustive-deps

  const onPhoto = (f?: File) => {
    if (!f) return;
    cancelAnimationFrame(raf.current);
    (video.current?.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop());
    const im = new Image();
    im.onload = () => { photo.current = im; setMode("photo"); renderPhoto(); };
    im.src = URL.createObjectURL(f);
  };

  useEffect(() => { if (mode === "photo") renderPhoto(); }, [item, fit, shift, mode, renderPhoto]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const save = () => {
    const c = canvas.current, g = glc.current;
    if (!c || !g) return;
    const out = document.createElement("canvas");
    out.width = c.width; out.height = c.height;
    const x = out.getContext("2d")!;
    x.drawImage(c, 0, 0); x.drawImage(g, 0, 0, c.width, c.height);
    out.toBlob((b) => {
      if (!b) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = `kbchrono-try-on-${item.id}.jpg`;
      a.click();
    }, "image/jpeg", 0.92);
  };

  const mirror = mode === "live" && facing === "user" ? { transform: "scaleX(-1)" } : undefined;

  return (
    <div className="mx-auto max-w-[560px] px-4 pb-24 pt-20">
      <div className="kb-mono text-[10px] text-[var(--kb-gold)]">Try on · test</div>
      <h1 className="kb-serif mt-1 text-[28px]">See it on your wrist</h1>

      <div className="relative mt-4 aspect-[3/4] w-full overflow-hidden bg-[#111]">
        <video ref={video} playsInline muted className="hidden" />
        <div className="absolute inset-0" style={mirror}>
          <canvas ref={canvas} className="absolute inset-0 h-full w-full object-contain" />
          <canvas ref={glc} className="pointer-events-none absolute inset-0 h-full w-full object-contain" />
        </div>
        {mode === "idle" ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center text-[#F3EFE7]">
            <div className="kb-serif text-[22px]">Point your camera at your wrist</div>
            <div className="text-[13px] text-[#BDB6A8]">Wrist and back of the hand in view, good light.</div>
          </div>
        ) : null}
        {status ? <div className="kb-mono absolute inset-x-0 bottom-3 text-center text-[10px] text-[#C9A96E]">{status}</div> : null}
      </div>

      <div className="mt-3 flex gap-2">
        <button onClick={() => startLive()} className="kb-mono h-12 flex-1 bg-[var(--kb-ink)] text-[10.5px] text-[#F3EFE7]">Live camera</button>
        <label className="kb-mono flex h-12 flex-1 cursor-pointer items-center justify-center border border-[var(--kb-ink)] text-[10.5px]">
          Use a photo
          <input type="file" accept="image/*" className="hidden" onChange={(e) => onPhoto(e.target.files?.[0])} />
        </label>
      </div>
      {mode !== "idle" ? (
        <div className="mt-2 flex gap-2">
          {mode === "live" ? (
            <button onClick={() => { const f = facing === "user" ? "environment" : "user"; setFacing(f); startLive(f); }} className="kb-mono h-10 flex-1 border border-[var(--kb-line)] text-[10px]">Switch camera</button>
          ) : null}
          <button onClick={save} className="kb-mono h-10 flex-1 border border-[var(--kb-line)] text-[10px]">Save picture</button>
        </div>
      ) : null}

      <div className="kb-noscroll mt-5 flex gap-2 overflow-x-auto">
        {ITEMS.map((it) => (
          <button key={it.id} onClick={() => setItem(it)} className={`w-[104px] flex-none border bg-white p-2 text-left ${item.id === it.id ? "border-[var(--kb-gold)] outline outline-1 outline-[var(--kb-gold)]" : "border-[var(--kb-line)]"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={it.src} alt="" className="mx-auto h-[70px] object-contain" />
            <div className="mt-1 line-clamp-2 text-[11px] leading-tight">{it.name}</div>
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3 text-[12px] text-[var(--kb-muted)]">
        <label className="block">Wrist size <input type="range" min={0.85} max={1.2} step={0.01} value={fit} onChange={(e) => setFit(+e.target.value)} className="w-full" /></label>
        <label className="block">Position <input type="range" min={-0.8} max={0.8} step={0.02} value={shift} onChange={(e) => setShift(+e.target.value)} className="w-full" /></label>
      </div>
    </div>
  );
}
