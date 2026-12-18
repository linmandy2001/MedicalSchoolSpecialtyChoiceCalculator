export type SceneId = "gate" | "hall" | "scales" | "ledger" | "grimoire" | "ceremony";
export type RoomId = Exclude<SceneId, "gate" | "hall">;

export const ROOMS: Array<{ id: RoomId; title: string; short: string; blurb: string; task: string; glyph: string }> = [
  { id: "scales", title: "Chamber of Scales", short: "Scales", blurb: "Weigh what matters most to you.", task: "Set your weights", glyph: "⚖" },
  { id: "ledger", title: "The Ledger", short: "Ledger", blurb: "Study each specialty and rate it, one to ten.", task: "Rate specialties", glyph: "✒" },
  { id: "grimoire", title: "The Locked Grimoire", short: "Grimoire", blurb: "Optional: set must-haves and a salary threshold.", task: "Set your rules", glyph: "🗝" },
  { id: "ceremony", title: "The Matching Ceremony", short: "Ceremony", blurb: "Don the hat and hear its verdict.", task: "See your ranking", glyph: "✧" },
];

export const SCENE_IDS: SceneId[] = ["gate", "hall", ...ROOMS.map((r) => r.id)];
