# Software Factory

Explore two apps built by a local Codex workflow. Follow each brief through eight stages, try the result and see what the browser checks caught.

**[Open the factory](https://software-factory-showcase.vercel.app/)** · [Download the offline showcase](https://github.com/varindersingh83/software-factory-showcase/releases/download/v0.3.0/Software-Factory.html) · [Read the architecture](docs/architecture.md)

## Palette Lab

> Build a color palette generator with locking, shuffle and CSS export.

[![Software Factory replays the eight stages of a Palette Lab build. The middle swatch stays locked through two shuffles before the app exports CSS.](docs/palette-lab.gif)](https://software-factory-showcase.vercel.app/#palette)

**[Try Palette Lab](https://software-factory-showcase.vercel.app/palette-lab/)** · [Inspect the run](https://software-factory-showcase.vercel.app/#palette) · [Download the app](https://github.com/varindersingh83/software-factory-showcase/releases/download/v0.3.0/Palette-Lab.html) · [Download the replay (MP4)](https://github.com/varindersingh83/software-factory-showcase/releases/download/v0.3.0/Palette-Lab-replay.mp4)

Lock the middle swatch, shuffle twice, then choose **Export CSS**. The third value should still match the color you locked.

The original run took **3 minutes 22 seconds**. The GIF replays its [recorded timings](src/data/palette.ts) at higher speed and shows the refreshed app in use. The [original live recording](https://github.com/varindersingh83/software-factory-showcase/releases/download/v0.2.0/Palette-Lab-full.mp4) preserves the earlier design. The runner also received [design and test criteria](docs/architecture.md#palette-lab) alongside the brief.

## Launchlist

[![A recorded Codex build alongside the interactive Launchlist release checklist](docs/replay.png)](https://software-factory-showcase.vercel.app/)

**[Try Launchlist](https://software-factory-showcase.vercel.app/launchlist/)** · [Inspect the run](https://software-factory-showcase.vercel.app/) · [Download the app](https://github.com/varindersingh83/software-factory-showcase/releases/download/v0.3.0/Launchlist.html)

### What happens after an agent says “done”?

Seven Codex sessions turned a release checklist brief into **Launchlist**. Including intake, the eight stages took **3 minutes 45 seconds**. Expand *Quality checks* and *Retrospective*, then select *Checks* for the 19 behaviors tested separately in Chromium.

The runner marked the build ready even though its QA report still listed browser testing as pending. The report existed and the process had exited successfully. Neither proved that the app worked in a browser.

That gap shaped the [deployment workflow](.github/workflows/pages.yml). The demo runs on a static build that passed TypeScript, Vitest and Playwright locally. The GitHub Pages workflow repeats the checks before publishing a build from main.

## Factory board

In the DogWalker OS sample, checkout recalculates the quoted price. Generate a QA handoff at event 10. Inspect the ticket, product brief and runbook. Jump to event 12 for the resolution and 13 for the merge.

[![The example project at event ten with a blocked checkout task and handoff controls](docs/board.png)](https://software-factory-showcase.vercel.app/#board)

**[Open the board](https://software-factory-showcase.vercel.app/#board)** · [See how handoffs work](docs/architecture.md#handoffs-and-deployment)

## What runs here

| Component | Behavior |
| --- | --- |
| Palette Lab | Standalone color palette generator with locking and CSS export |
| Build replay | Curated stage notes and measured durations from both local builds |
| Launchlist | A working, self-contained app with browser storage, filters and undo |
| Factory board | A deterministic sample timeline with a blocked checkout and a resolution |
| Agent handoff | Generates downloadable Markdown in the browser for a selected task, agent and mode |

The public site is static. It makes no model calls, starts no agents and needs no account or API key. The command runner used for both builds stays outside this repository. Selecting a provider changes the handoff instructions.

## Run offline

[Download Software-Factory.html](https://github.com/varindersingh83/software-factory-showcase/releases/download/v0.3.0/Software-Factory.html) and open it in Chrome or Edge. Both build replays, the task board and the two apps are bundled in one file. Only external GitHub links need a connection. To create all three downloads locally after installation, run `npm run build:offline`. The [packaging script](scripts/offline.mjs) writes them to `offline/` with DM Sans and its [font license](public/fonts/OFL.txt).

## Run locally

Use Node.js 22.12 or newer in the 22.x line and npm.

```sh
git clone https://github.com/varindersingh83/software-factory-showcase.git
cd software-factory-showcase
npm ci --ignore-scripts
npm run dev
```

To run the checks, use a second terminal in the same directory.

```sh
npm test
npx playwright install chromium --only-shell
npm run test:e2e
```

The browser suite builds the site, starts a local preview on port 4261 and shuts it down after the tests. You can also open [Palette Lab](public/palette-lab/index.html) or [Launchlist](public/launchlist/index.html) directly from a local clone without installing Node.

## Code worth reading

- [Timeline reducer](src/domain/factoryTimeline.ts) reconstructs the board as of a selected event and rejects a merge with blocked or missing work.
- [Handoff generator](src/domain/factoryHandoff.ts) derives three documents from the same task and its dependencies.
- [Browser tests](tests) exercise the generated checklist, handoff downloads, replay and mobile widths.
- [Architecture and trade-offs](docs/architecture.md) explains the execution boundary and the regression test for the checkout example.
