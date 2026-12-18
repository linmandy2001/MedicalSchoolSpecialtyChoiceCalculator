export type SceneId = "home" | "scales" | "ledger" | "grimoire" | "ceremony" | "loans";
export type StepId = Exclude<SceneId, "home" | "loans">;

export interface Step {
  id: StepId;
  /** Shown in the nav and step cards. */
  title: string;
  blurb: string;
  optional?: boolean;
  /** Hero background class (see index.css). */
  mesh: string;
  /** True if the hero background is dark, so text on it is white. */
  dark: boolean;
}

export const STEPS: Step[] = [
  { id: "scales", title: "Priorities", blurb: "Decide how much each factor matters to you.", mesh: "mesh-lavender", dark: false },
  { id: "ledger", title: "Ratings", blurb: "Rate each specialty. Salary comes from real data.", mesh: "mesh-aqua", dark: false },
  { id: "grimoire", title: "Must-haves", blurb: "Set deal-breakers and a salary threshold.", optional: true, mesh: "mesh-peach", dark: false },
  { id: "ceremony", title: "Your match", blurb: "Hear the hat's verdict and see the full ranking.", mesh: "mesh-violet", dark: false },
];

export const SCENE_IDS: SceneId[] = ["home", ...STEPS.map((s) => s.id), "loans"];
