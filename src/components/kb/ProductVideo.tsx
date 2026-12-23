"use client";

/** Turns a panel video link into something playable: uploaded file, Instagram, TikTok or YouTube. */
export function videoEmbed(url: string): { kind: "file" | "frame"; src: string; tall: boolean } | null {
  if (!url) return null;
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)) return { kind: "file", src: url, tall: true };
  let m = url.match(/instagram\.com\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/);
  if (m) return { kind: "frame", src: `https://www.instagram.com/reel/${m[1]}/embed`, tall: true };
  m = url.match(/tiktok\.com\/.*\/video\/(\d+)/);
  if (m) return { kind: "frame", src: `https://www.tiktok.com/embed/v2/${m[1]}`, tall: true };
  m = url.match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (m) return { kind: "frame", src: `https://www.youtube.com/embed/${m[1]}?rel=0&playsinline=1`, tall: /shorts/.test(url) };
  return null;
}

export function ProductVideo({ url, title }: { url: string; title: string }) {
  const v = videoEmbed(url);
  if (!v) return null;
  return v.kind === "file" ? (
    <video src={v.src} controls autoPlay muted loop playsInline className="h-full w-full bg-black object-contain" />
  ) : (
    <iframe
      src={v.src}
      title={title}
      className="h-full w-full border-0 bg-white"
      allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
      allowFullScreen
      loading="lazy"
    />
  );
}
