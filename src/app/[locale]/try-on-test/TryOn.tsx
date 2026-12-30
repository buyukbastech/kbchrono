"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Item = { id: string; name: string; src: string; kind: "watch" | "bangle"; mm: number };
const ITEMS: Item[] = [
  { id: "ro41", name: "Royal Oak 41 Rose Gold", src: "/tryon/ap-royal-oak-41.png", kind: "watch", mm: 41 },
  { id: "roc", name: "Royal Oak Chrono Frosted", src: "/tryon/ap-royal-oak-chrono.png", kind: "watch", mm: 38 },
  { id: "rm", name: "RM 67-02", src: "/tryon/rm-67-02.png", kind: "watch", mm: 38.7 },
  { id: "love", name: "Love Bracelet Yellow Gold", src: "/tryon/cartier-love-yellow.png", kind: "bangle", mm: 6 },
  { id: "pave", name: "Love Bracelet Pavé White Gold", src: "/tryon/cartier-love-pave-white.png", kind: "bangle", mm: 6 },
];
const VER = "0.10.14";
const WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}/wasm`;
const MODEL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const WRIST_MM = 56; // average wrist width (≈17 cm wrist)

type P = { x: number; y: number };
type Pose = { cx: number; cy: number; ang: number; wrist: number };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Landmarker = any;

const dyn = new Function("u", "return import(u)") as (u: string) => Promise<any>; // eslint-disable-line @typescript-eslint/no-explicit-any

function poseFrom(lm: P[], w: number, h: number): Pose {
  const p = (i: number) => ({ x: lm[i].x * w, y: lm[i].y * h });
  const p0 = p(0), p5 = p(5), p9 = p(9), p17 = p(17);
  const palm = Math.hypot(p5.x - p17.x, p5.y - p17.y);
  let ax = p0.x - p9.x, ay = p0.y - p9.y;
  const L = Math.hypot(ax, ay) || 1;
  ax /= L; ay /= L;
  const wrist = palm * 0.86;
  return { cx: p0.x + ax * palm * 0.42, cy: p0.y + ay * palm * 0.42, ang: Math.atan2(ay, ax) - Math.PI / 2, wrist };
}

export function TryOn() {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const lmRef = useRef<Landmarker>(null);
  const imgs = useRef<Record<string, HTMLImageElement>>({});
  const smooth = useRef<Pose | null>(null);
  const photo = useRef<HTMLImageElement | null>(null);
  const [item, setItem] = useState<Item>(ITEMS[0]);
  const [mode, setMode] = useState<"idle" | "live" | "photo">("idle");
  const [status, setStatus] = useState("");
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [size, setSize] = useState(1);
  const [shift, setShift] = useState(0);
  const st = useRef({ item, size, shift, facing });
  st.current = { item, size, shift, facing };

  useEffect(() => {
    ITEMS.forEach((it) => {
      const im = new Image();
      im.src = it.src;
      imgs.current[it.id] = im;
    });
  }, []);

  const load = useCallback(async (runningMode: "VIDEO" | "IMAGE") => {
    if (!lmRef.current) {
      setStatus("Preparing try-on… (a few seconds)");
      const v = await dyn(`https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VER}/vision_bundle.mjs`);
      const fs = await v.FilesetResolver.forVisionTasks(WASM);
      lmRef.current = await v.HandLandmarker.createFromOptions(fs, {
        baseOptions: { modelAssetPath: MODEL, delegate: "GPU" },
        numHands: 1,
        runningMode,
      });
    } else {
      await lmRef.current.setOptions({ runningMode });
    }
    setStatus("");
    return lmRef.current;
  }, []);

  const drawItem = (ctx: CanvasRenderingContext2D, pose: Pose) => {
    const { item: it, size: s, shift: sh } = st.current;
    const im = imgs.current[it.id];
    if (!im?.complete) return;
    const dir = { x: Math.cos(pose.ang + Math.PI / 2), y: Math.sin(pose.ang + Math.PI / 2) };
    const extra = it.kind === "bangle" ? pose.wrist * 0.25 : 0;
    const cx = pose.cx + dir.x * (sh * pose.wrist + extra);
    const cy = pose.cy + dir.y * (sh * pose.wrist + extra);
    const w = (it.kind === "watch" ? pose.wrist * (it.mm / WRIST_MM) * 1.12 : pose.wrist * 1.2) * s;
    const h = w * (im.naturalHeight / im.naturalWidth);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(pose.ang);
    ctx.shadowColor = "rgba(0,0,0,.35)";
    ctx.shadowBlur = w * 0.06;
    ctx.shadowOffsetY = w * 0.03;
    ctx.drawImage(im, -w / 2, -h / 2, w, h);
    ctx.restore();
  };

  const loop = useCallback(() => {
    const v = video.current, c = canvas.current, lm = lmRef.current;
    if (!v || !c || !lm || v.readyState < 2) return requestAnimationFrame(loop);
    if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
    const ctx = c.getContext("2d")!;
    const mirror = st.current.facing === "user";
    ctx.save();
    if (mirror) { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(v, 0, 0, c.width, c.height);
    const res = lm.detectForVideo(v, performance.now());
    const hand = res?.landmarks?.[0];
    if (hand) {
      const raw = poseFrom(hand, c.width, c.height);
      const s = smooth.current;
      const k = 0.35;
      if (s) {
        let da = raw.ang - s.ang;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        smooth.current = { cx: s.cx + (raw.cx - s.cx) * k, cy: s.cy + (raw.cy - s.cy) * k, ang: s.ang + da * k, wrist: s.wrist + (raw.wrist - s.wrist) * k };
      } else smooth.current = raw;
      drawItem(ctx, smooth.current!);
      setStatus("");
    } else {
      smooth.current = null;
      setStatus("Show the back of your hand and wrist");
    }
    ctx.restore();
    requestAnimationFrame(loop);
  }, []);

  const startLive = async (f = facing) => {
    try {
      setMode("live");
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: f, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
      const v = video.current!;
      (v.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop());
      v.srcObject = stream;
      await v.play();
      await load("VIDEO");
      requestAnimationFrame(loop);
    } catch {
      setStatus("Camera permission is needed. You can also use a photo.");
      setMode("idle");
    }
  };

  const renderPhoto = useCallback(async () => {
    const im = photo.current, c = canvas.current;
    if (!im || !c) return;
    const lm = await load("IMAGE");
    c.width = im.naturalWidth; c.height = im.naturalHeight;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(im, 0, 0);
    const hand = lm.detect(im)?.landmarks?.[0];
    if (!hand) return setStatus("Wrist not found. Try a clearer photo of the back of your hand.");
    drawItem(ctx, poseFrom(hand, c.width, c.height));
  }, [load]);

  const onPhoto = (f?: File) => {
    if (!f) return;
    (video.current?.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop());
    const im = new Image();
    im.onload = () => { photo.current = im; setMode("photo"); renderPhoto(); };
    im.src = URL.createObjectURL(f);
  };

  useEffect(() => { if (mode === "photo") renderPhoto(); }, [item, size, shift, mode, renderPhoto]);

  const save = () => canvas.current?.toBlob((b) => {
    if (!b) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = `kbchrono-try-on-${item.id}.jpg`;
    a.click();
  }, "image/jpeg", 0.92);

  return (
    <div className="mx-auto max-w-[560px] px-4 pb-24 pt-20">
      <div className="kb-mono text-[10px] text-[var(--kb-gold)]">Try on · test</div>
      <h1 className="kb-serif mt-1 text-[28px]">See it on your wrist</h1>

      <div className="relative mt-4 aspect-[3/4] w-full overflow-hidden bg-[#111]">
        <video ref={video} playsInline muted className="hidden" />
        <canvas ref={canvas} className="h-full w-full object-contain" />
        {mode === "idle" ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center text-[#F3EFE7]">
            <div className="kb-serif text-[22px]">Point your camera at your wrist</div>
            <div className="text-[13px] text-[#BDB6A8]">Back of the hand facing the camera, good light.</div>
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
      {mode === "live" ? (
        <div className="mt-2 flex gap-2">
          <button onClick={() => { const f = facing === "user" ? "environment" : "user"; setFacing(f); startLive(f); }} className="kb-mono h-10 flex-1 border border-[var(--kb-line)] text-[10px]">Switch camera</button>
          <button onClick={save} className="kb-mono h-10 flex-1 border border-[var(--kb-line)] text-[10px]">Save picture</button>
        </div>
      ) : mode === "photo" ? (
        <button onClick={save} className="kb-mono mt-2 h-10 w-full border border-[var(--kb-line)] text-[10px]">Save picture</button>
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
        <label className="block">Size <input type="range" min={0.8} max={1.25} step={0.01} value={size} onChange={(e) => setSize(+e.target.value)} className="w-full" /></label>
        <label className="block">Position <input type="range" min={-0.6} max={0.6} step={0.01} value={shift} onChange={(e) => setShift(+e.target.value)} className="w-full" /></label>
      </div>
    </div>
  );
}
