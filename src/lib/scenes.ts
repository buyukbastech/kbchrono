export type SceneId = "MIDNIGHT" | "SAHARA" | "EMERALD" | "OXBLOOD" | "PEARL";

export interface SceneTheme {
  id: SceneId;
  bg: string;
  fg: string;
  fgMuted: string;
  accent: string;
  isDark: boolean;
  mood: string;
  backdropImage: string;
  plinthColor: string;
  chapterNumber: string;
}

export const SCENES: Record<SceneId, SceneTheme> = {
  MIDNIGHT: {
    id: "MIDNIGHT",
    bg: "#0F1626",
    fg: "#F3EFE7",
    fgMuted: "#A9A39A",
    accent: "#C9A96E",
    isDark: true,
    mood: "Gulf night, polished obsidian, brass",
    backdropImage: "/scenes/midnight-backdrop.jpg",
    plinthColor: "#0B0D14",
    chapterNumber: "01",
  },
  SAHARA: {
    id: "SAHARA",
    bg: "#B4824E",
    fg: "#0B0B0C",
    fgMuted: "#2B231A",
    accent: "#0B0B0C",
    isDark: false,
    mood: "Dune light at golden hour, travertine",
    backdropImage: "/scenes/sahara-backdrop.jpg",
    plinthColor: "#9B6D3D",
    chapterNumber: "02",
  },
  EMERALD: {
    id: "EMERALD",
    bg: "#0E3B2E",
    fg: "#F3EFE7",
    fgMuted: "#C2CCC6",
    accent: "#C9A96E",
    isDark: true,
    mood: "Bottle-green velvet, club room",
    backdropImage: "/scenes/emerald-backdrop.jpg",
    plinthColor: "#08241C",
    chapterNumber: "03",
  },
  OXBLOOD: {
    id: "OXBLOOD",
    bg: "#4A1218",
    fg: "#F3EFE7",
    fgMuted: "#D2C3C0",
    accent: "#C9A96E",
    isDark: true,
    mood: "Lacquer, leather, evening",
    backdropImage: "/scenes/oxblood-backdrop.jpg",
    plinthColor: "#2C090D",
    chapterNumber: "04",
  },
  PEARL: {
    id: "PEARL",
    bg: "#E9E6E1",
    fg: "#0B0B0C",
    fgMuted: "#615B53",
    accent: "#7D5F2F",
    isDark: false,
    mood: "Ivory silk, diffused daylight",
    backdropImage: "/scenes/pearl-backdrop.jpg",
    plinthColor: "#D6D1C8",
    chapterNumber: "05",
  },
};

export const SCENE_ORDER: SceneId[] = [
  "MIDNIGHT",
  "SAHARA",
  "EMERALD",
  "OXBLOOD",
  "PEARL",
];

/**
 * Day/Night default scene based on visitor local hour (Section 3):
 * - Day (07:00–16:59): PEARL (Ivory)
 * - Golden Hour (17:00–19:59): SAHARA
 * - Night (20:00–06:59): MIDNIGHT (Onyx/Midnight)
 */
export function getTimeBasedScene(hour: number): SceneId {
  if (hour >= 7 && hour < 17) return "PEARL";
  if (hour >= 17 && hour < 20) return "SAHARA";
  return "MIDNIGHT";
}
