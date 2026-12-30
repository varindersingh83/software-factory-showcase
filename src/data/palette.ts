// Measured durations and edited notes from the same local run as the README film.
export const palette = {
  elapsedMs: 202039,
  stages: [
    {
      label: "Idea",
      durationMs: 0,
      title: "Keep a color you love.",
      note: "Build a palette generator with five colors, individual locks, shuffle and CSS export. Keep everything in one offline file.",
    },
    {
      label: "Product review",
      durationMs: 14645,
      title: "What should stay put?",
      note: "A locked swatch keeps both its color and its position. If all five are locked, shuffling does nothing.",
    },
    {
      label: "Engineering plan",
      durationMs: 21281,
      title: "Choose from six coordinated palettes.",
      note: "Avoid repeating an unlocked color. Each position rules out at most one palette, so even with five unlocked swatches there is always a choice.",
    },
    {
      label: "Build",
      durationMs: 78635,
      title: "Turn the brief into one HTML file.",
      note: "Lock the middle swatch and shuffle twice. Open Export CSS and compare the third property with the color you kept.",
    },
    {
      label: "Code review",
      durationMs: 22834,
      title: "Check every combination of locks.",
      note: "With five switches, there are 32 possible lock patterns. The review simulated transitions and verified the copied text matched the preview.",
    },
    {
      label: "Quality checks",
      durationMs: 26728,
      title: "Compare the code with the rendered colors.",
      note: "The runner simulated the controls. A separate offline browser check compared each CSS value with the corresponding rendered swatch.",
    },
    {
      label: "Local delivery",
      durationMs: 25354,
      title: "Open the app without a server.",
      note: "The original file included its styles, script and icons. The refreshed download also embeds the typeface and its license.",
    },
    {
      label: "Retrospective",
      durationMs: 12538,
      title: "What was still missing?",
      note: "The runner finished before a browser had confirmed layout or keyboard behavior. The independent checks cover those cases.",
    },
  ],
  checks: [
    "Five swatches show their rendered hex colors",
    "Space toggles the middle lock",
    "Locked colors stay in place across the palette cycle",
    "Unlocking restores color changes",
    "Seven shuffles work for each of 32 lock combinations",
    "The five exported properties match the displayed colors",
    "Copy sends the exact preview to a test clipboard",
    "Unavailable clipboard access selects the CSS for manual copying",
    "Close and Escape return focus to Export CSS",
    "The downloaded file runs without network access",
    ...[320, 390, 768, 1120, 1440].map(
      (width) => "The palette and export dialog fit at " + width + " px",
    ),
  ],
};
