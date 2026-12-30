# How Software Factory works

[Live demo](https://software-factory-showcase.vercel.app/) · [Project overview](../README.md)

Two local Codex runs produced Palette Lab and Launchlist. The interactive site replays both builds and uses a separate booking scenario to illustrate scheduling, failures and handoffs. The diagram follows the checklist build and the example board.

```mermaid
flowchart TB
    subgraph Local["Local build · completed before publication"]
      Brief["Release checklist brief"] --> Plan["Product and engineering reviews"]
      Plan --> Build["Build and code review"]
      Build --> QA["QA report"]
      QA --> Ship["Local delivery and retrospective"]
    end
    subgraph Website["Static site · in the visitor's browser"]
      Replay["Build replay"] --> App["Launchlist HTML"]
      Events["Booking fixture and events"] --> Parse["Zod validation"]
      Parse --> Reduce["Timeline reducer"]
      Reduce --> Board["Task selection"]
      Board --> Docs["Ticket, brief and runbook"]
    end
    Ship -->|Curated stage notes and durations| Replay
    Ship -->|Reviewed output| App
    App --> Storage[("Local storage")]
    Docs --> Download["Copy or download Markdown"]
```

## Palette Lab

The [original recording](https://github.com/varindersingh83/software-factory-showcase/releases/download/v0.2.0/Palette-Lab-full.mp4) shows the local runner accepting the brief, advancing through the stages and opening the generated HTML. The [updated GIF](palette-lab.gif) uses the same measured stage times for a compressed replay. Playwright recorded the refreshed interface and the interactions with the working app. The [public run data](../src/data/palette.ts) contains timings, edited notes and a list of checks.

The prototype originally checked for to-do list features. For this run, the stage instructions specified five coordinated swatches, a visible lock state and an offline HTML file. Shuffling should change every unlocked color and preserve every locked one. Export should produce five CSS custom properties in the same order as the swatches.

The [app](../public/palette-lab/index.html) cycles through six curated palettes. Each position has six distinct colors. A given unlocked swatch can therefore rule out only one palette because it would repeat that color. With five swatches, at least one of the six palettes always works. Locking all five makes Shuffle a no-op.

A separate offline Chromium check exercised all 32 combinations of locks with seven shuffles each. It also compared the five exported CSS values with the rendered swatches at widths of 320, 390, 768, 1120 and 1440 pixels. The clipboard check used a stand-in to test both successful copying and the manual selection fallback.

## Launchlist

The local prototype wrote the brief, then started one Codex process for each subsequent stage. A stage read the preceding reports and wrote its own result. The build stage also had to produce an HTML entry point. A sandboxed test harness scoped the working directory to a single run and supplied the stage instructions directly.

The public [run data](../src/data/build.ts) retains the timings and summaries. The reports, machine paths, worker logs and process launcher stay outside the site. Launchlist is the reviewed output with updated typography, a compact preview and a namespaced storage key. The [offline packager](../scripts/offline.mjs) embeds the locally hosted font and its license into each downloadable app. It is a manual checklist and performs no repository scans.

**A delivery failure worth testing.** The original QA stage simulated controls and storage. Its report explicitly left browser testing pending, yet a nonempty file and a successful process satisfied the runner. The subsequent Chromium checks tested the app itself. For example, deleting the last task saves an empty array. Reseeding the list on every empty array would lose the user's decision after a reload. The [reload test](../tests/launchlist.spec.ts) catches that regression.

## The example board

A work packet describes a task, its parent, dependencies, acceptance criteria, verification plan and files in scope. The [fixture validator](../src/domain/packetSchema.ts) rejects duplicate IDs, missing dependencies and tickets without a branch. The [event schema](../src/domain/motionSchema.ts) requires a reason for a failure and a source and destination for moves.

The board sorts the thirteen events and folds the selected prefix into a fresh state. Scrubbing backwards drops later changes because prior views are reconstructed from the same immutable input. The small example favors replayability over a cache. At larger volumes, checkpointing a validated prefix would avoid replaying the entire history for every interaction.

| Event | State | Decision |
| --- | --- | --- |
| 9 | The checkout price regression moves into testing | Record the failure on the affected task |
| 10 | Checkout is blocked | Include the blocker in the QA handoff |
| 12 | The quoted total is stable | Clear the block and return checkout to testing |
| 13 | The booking feature merges | Reject the merge if a named child is still blocked or absent |

The [regression test](../src/domain/factoryTimeline.test.ts) removes the resolution event and expects the reducer to reject the merge. This protects the sample's dependency rule. Production systems would also need independent test results tied to the exact code revision.

## Handoffs and deployment

The [handoff generator](../src/domain/factoryHandoff.ts) receives a typed request and the selected task. The ticket describes scope and checks, the brief preserves parent and dependency context, and the runbook describes how to execute the work. Changing the task, timeline position or agent settings clears stale output. The documents remain in the browser until the visitor copies or downloads them.

The linked Vercel demo is a snapshot of the locally verified static build. The [GitHub Actions workflow](../.github/workflows/pages.yml) separates verification from deployment. The verification job installs pinned dependencies, runs Vitest, builds the application and runs Playwright. Only a successful build from the main branch can publish the resulting static files to GitHub Pages.
