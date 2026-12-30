# How Software Factory works

[Live demo](https://software-factory-showcase.vercel.app/) · [Project overview](../README.md)

There are two sources of evidence in this project. The first is an app produced by a local Codex workflow. The second is a deliberately constructed booking scenario that lets visitors explore scheduling, failures and handoffs without calling a model.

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

## The recorded build

The local prototype wrote the brief, then started one Codex process for each subsequent stage. A stage read the preceding reports and wrote its own result. The build stage also had to produce an HTML entry point. A sandboxed test harness scoped the working directory to a single run and supplied the stage instructions directly.

The public [run data](../src/data/build.ts) retains the timings and summaries. The reports, machine paths, worker logs and process launcher stay outside the site. Launchlist is the reviewed output with a tab icon, compact preview styling and a namespaced storage key. It is a manual checklist and performs no repository scans.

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
