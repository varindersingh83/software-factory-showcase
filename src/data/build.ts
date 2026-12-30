// Measured stage times from one local run. Only curated, public fields are kept.
export const stages = [
  {
    label: "Idea",
    durationMs: 0,
    title: "Make the last five minutes before release easier.",
    note: "A solo developer needs a checklist for publishing a repository. Start with secrets, licensing, setup, tests and the demo link. Make it work offline.",
  },
  {
    label: "Product review",
    durationMs: 13975,
    title: "Avoid a false sense of readiness.",
    note: "A checked box records a manual decision. An empty list must never look like a successful security review. Only show completion when every item in a nonempty list is checked.",
  },
  {
    label: "Engineering plan",
    durationMs: 14326,
    title: "Distinguish the first visit from an empty list.",
    note: "Seed the five tasks only when the storage key is absent. If the user deleted everything, reload the saved empty array. Keep one undo in memory.",
  },
  {
    label: "Build",
    durationMs: 109619,
    title: "Ship a single HTML file.",
    note: "Codex built Launchlist with inline CSS, JavaScript and SVG. Tasks stay in browser storage. Try checking a task, filtering to Done and undoing a deletion.",
  },
  {
    label: "Code review",
    durationMs: 24868,
    title: "Check the interactions between features.",
    note: "Deleting a checked item from the Done view must preserve its original position and completion state on undo. Progress counts every task, even ones hidden by a filter.",
  },
  {
    label: "Quality checks",
    durationMs: 29199,
    title: "A passing simulation left a gap.",
    note: "The original QA stage ran JavaScript against simulated controls. It left keyboard focus, browser storage and narrow screens unverified. The separate browser checks cover those cases.",
  },
  {
    label: "Local delivery",
    durationMs: 19526,
    title: "Verify the file works on its own.",
    note: "The delivery stage checked syntax and inline assets, then recorded the local file. A separate offline Chromium session confirmed a new task stayed checked after reload.",
  },
  {
    label: "Retrospective",
    durationMs: 13218,
    title: "Require proof before calling a build ready.",
    note: "The runner accepted a written QA report with browser tests still pending. This showcase runs Playwright before deployment. A failed browser test blocks publication.",
  },
] as const;

export const elapsedMs = 224764;

export function duration(ms: number) {
  const seconds = Math.round(ms / 1000);
  if (!seconds) return "0s";
  return seconds < 60
    ? seconds + "s"
    : Math.floor(seconds / 60) + "m " + (seconds % 60) + "s";
}

export const checks = [
  "Five tasks start unchecked",
  "Done shows its own empty state",
  "Whitespace cannot create a task",
  "Enter adds a task and leaves the Done view",
  "The Add button keeps literal text",
  "Space toggles the task and updates progress",
  "Reload preserves changes",
  "Open keeps the overall progress count",
  "Done shows only checked tasks",
  "Focus moves to Undo after the last visible deletion",
  "Undo restores position and state",
  "Only a fully checked list shows completion",
  "The live region reports the count",
  "Unchecking reopens a completed list",
  "A deleted list stays empty on reload",
  ...[320, 390, 768, 1440].map(
    (width) => "Long labels fit at " + width + " px",
  ),
];
