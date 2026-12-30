# Software Factory

An interactive demo of how a coding agent moves from a brief to working software, what evidence it leaves behind, and where a human needs to intervene.

**[Explore the build](https://software-factory-showcase.vercel.app/)** · [Try Launchlist](https://software-factory-showcase.vercel.app/launchlist/) · [Generate a handoff](https://software-factory-showcase.vercel.app/#board) · [Architecture](docs/architecture.md) · [Download offline demo](https://github.com/varindersingh83/software-factory-showcase/releases/download/v0.1.0/Software-Factory.html)

![An eight-stage recorded Codex build next to its working release checklist](docs/replay.png)

## What happens after an agent says “done”?

In one local run, seven Codex sessions turned a release checklist brief into **Launchlist**, a single HTML file that works offline. The eight stages, including intake, took **3 minutes 45 seconds**. That is one observed run, excluding the independent browser checks.

The runner marked the build ready even though its QA report still listed browser testing as pending. The report existed and the process had exited successfully. Neither proved that the app worked in a browser.

That gap shaped the [deployment workflow](.github/workflows/pages.yml). The demo runs on a static build that passed TypeScript, Vitest and Playwright locally. The GitHub Pages workflow repeats the checks before publishing a build from main.

## A two-minute tour

1. **[Inspect the build](https://software-factory-showcase.vercel.app/).** Expand *Quality checks* and *Retrospective*. The timing bars show each stage’s share of elapsed time. Select *Checks* for the 19 behaviors reviewed separately in Chromium.
2. **[Try the output](https://software-factory-showcase.vercel.app/launchlist/).** Check a task, switch to *Done*, delete it, then undo. The task returns to its original position. Delete every task and reload to see why an empty list must be different from a first visit.
3. **[Replay a blocked release](https://software-factory-showcase.vercel.app/#board).** In the DogWalker OS sample, checkout recalculates the quoted price. Generate a QA handoff at event 10. Inspect the ticket, product brief and runbook. Jump to event 12 for the resolution and 13 for the merge.

![The example project at event ten with a blocked checkout task and handoff controls](docs/board.png)

## What runs here

| Component | Behavior |
| --- | --- |
| Build replay | Curated stage notes and measured durations from the local Launchlist build |
| Launchlist | A working, self-contained app with browser storage, filters and undo |
| Factory board | A deterministic sample timeline with a blocked checkout and a resolution |
| Agent handoff | Generates downloadable Markdown in the browser for a selected task, agent and mode |

The public site is static. It makes no model calls, starts no agents and needs no account or API key. The command runner used for the recorded build is outside this repository. Selecting a provider changes the handoff instructions.

## Run offline

[Download Software-Factory.html](https://github.com/varindersingh83/software-factory-showcase/releases/download/v0.1.0/Software-Factory.html) and open it in Chrome or Edge. The build replay, task board and Launchlist are bundled in one file. Only the external GitHub links need a network connection.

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

The browser suite builds the site, starts a local preview on port 4261 and shuts it down after the tests. You can also open [the standalone HTML file](public/launchlist/index.html) from a local clone without installing Node.

## Code worth reading

- [Timeline reducer](src/domain/factoryTimeline.ts) reconstructs the board as of a selected event and rejects a merge with blocked or missing work.
- [Handoff generator](src/domain/factoryHandoff.ts) derives three documents from the same task and its dependencies.
- [Browser tests](tests) exercise the generated checklist, handoff downloads, replay and mobile widths.
- [Architecture and trade-offs](docs/architecture.md) explains the execution boundary and the regression test for the checkout example.
