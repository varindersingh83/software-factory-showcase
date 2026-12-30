import { useState, useRef } from "react";
import {
  Clipboard,
  Check,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Download,
} from "lucide-react";
import {
  dogWalkerMotionFixture as fixture,
  dogWalkerMotionTimeline as events,
} from "./data/dogWalkerMotionFixture";
import {
  getOrderedTimeline,
  reduceFactoryTimelineUntil,
} from "./domain/factoryTimeline";
import { getPacketGroups } from "./domain/packetSelectors";
import {
  factoryStages,
  stageDisplayNames,
  type WorkPacket,
} from "./domain/packetSchema";
import {
  createAgentRunRequest,
  agentProviders,
  harnesses,
  runModes,
  type Harness,
  type AgentProvider,
  type RunMode,
} from "./domain/agentRun";
import {
  generateFactoryHandoffArtifacts,
  type FactoryHandoffArtifacts,
} from "./domain/factoryHandoff";

const timeline = getOrderedTimeline(events);
const blockedIndex = timeline.findIndex((e) => e.type === "packet.blocked");
const files = [
  ["factoryTicketMarkdown", "factory-ticket.md"],
  ["productBriefMarkdown", "product-brief.md"],
  ["runbookMarkdown", "runbook.md"],
] as const;

export function Board() {
  const [index, setIndex] = useState(blockedIndex);
  const [selection, setSelection] = useState(timeline[blockedIndex].packetId);
  const event = timeline[index];
  const state = reduceFactoryTimelineUntil(fixture, timeline, index);
  const groups = getPacketGroups(state.packets);
  const packet =
    state.packets.find((p) => p.id === selection) ?? state.packets[0];
  function selectTask(id: string) {
    setSelection(id);
    if (window.matchMedia("(max-width:920px)").matches) {
      requestAnimationFrame(() =>
        document.querySelector(".handoff")?.scrollIntoView({ block: "start" }),
      );
    }
  }
  function move(n: number) {
    setIndex(n);
    setSelection(timeline[n].packetId);
  }
  return (
    <>
      <section className="heading">
        <div>
          <div className="eyebrow sample">
            <span className="dot" /> Sample project
          </div>
          <h1>DogWalker <strong>OS</strong></h1>
          <p>
            Follow a booking feature through development. Pick a task to prepare
            a handoff.
          </p>
        </div>
        <button
          className="action ghost"
          type="button"
          onClick={() => move(blockedIndex)}
        >
          <AlertTriangle size={15} /> Inspect blocker
        </button>
      </section>
      <section className="panel timeline" aria-label="Event replay">
        <div className="controls">
          <button
            aria-label="Previous event"
            disabled={!index}
            onClick={() => move(index - 1)}
          >
            <ArrowLeft size={17} />
          </button>
          <span>
            Event {index + 1} / {timeline.length}
          </span>
          <button
            aria-label="Next event"
            disabled={index === timeline.length - 1}
            onClick={() => move(index + 1)}
          >
            <ArrowRight size={17} />
          </button>
        </div>
        <input
          aria-label="Timeline event"
          type="range"
          min={1}
          max={timeline.length}
          value={index + 1}
          onChange={(e) => move(e.target.valueAsNumber - 1)}
        />
        <p aria-live="polite">{event.reason}</p>
      </section>
      <section className="lanes" aria-label="Factory board">
        {factoryStages
          .filter((s) => s !== "documents" || groups[s].length)
          .map((stage) => (
            <section className="panel lane" key={stage}>
              <h2>
                {stageDisplayNames[stage]}
                <span>{groups[stage].length}</span>
              </h2>
              {groups[stage].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={packet.id === item.id}
                  onClick={() => selectTask(item.id)}
                >
                  {item.title}
                  {item.status === "blocked" && (
                    <span className="blocked">
                      <AlertTriangle size={13} />
                      Blocked
                    </span>
                  )}
                </button>
              ))}
              {!groups[stage].length && (
                <span className="empty">No tasks yet</span>
              )}
            </section>
          ))}
      </section>
      <Handoff
        key={index + packet.id}
        packet={packet}
        packets={state.packets}
        reason={state.tracesByPacketId[packet.id]?.at(-1)?.reason}
      />
    </>
  );
}

function Handoff({
  packet,
  packets,
  reason,
}: {
  packet: WorkPacket;
  packets: WorkPacket[];
  reason?: string;
}) {
  const [provider, setProvider] = useState<AgentProvider>("codex");
  const [harness, setHarness] = useState<Harness>("gstack");
  const [mode, setMode] = useState<RunMode>(
    packet.status === "blocked" ? "qa" : "implement",
  );
  const [result, setResult] = useState<FactoryHandoffArtifacts | null>(null);
  const [tab, setTab] = useState(0);
  const preview = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState("");
  const [key, filename] = files[tab];
  const text = result?.[key] ?? "";
  function generate() {
    const runRequest = createAgentRunRequest({
      packetId: packet.id,
      provider,
      harness,
      mode,
    });
    const task =
      packet.status === "blocked" && reason
        ? {
            ...packet,
            prdFragment: packet.prdFragment + "\n\nBlocker: " + reason,
          }
        : packet;
    setResult(
      generateFactoryHandoffArtifacts({
        projectName: fixture.project.name,
        packet: task,
        packets,
        runRequest,
      }),
    );
    setTab(0);
    setCopied("");
    requestAnimationFrame(() =>
      preview.current?.scrollIntoView({ block: "nearest" }),
    );
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("Copied");
    } catch {
      setCopied("Select the text to copy");
    }
  }
  return (
    <section className="panel handoff">
      <div className="split">
        <div>
          <div className="eyebrow">Selected task</div>
          <h2>{packet.title}</h2>
          <p>{packet.prdFragment}</p>
          {packet.status === "blocked" && <p className="warning">{reason}</p>}
        </div>
        <div>
          <div className="fields">
            <label>
              Agent
              <select
                value={provider}
                onChange={(e) => {
                  setResult(null);
                  setProvider(e.target.value as AgentProvider);
                }}
              >
                {agentProviders.map((v) => (
                  <option value={v} key={v}>
                    {v === "codex" ? "Codex" : "Claude"}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Harness
              <select
                value={harness}
                onChange={(e) => {
                  setResult(null);
                  setHarness(e.target.value as Harness);
                }}
              >
                {harnesses.map((v, i) => (
                  <option value={v} key={v}>
                    {["GStack", "Compound", "Both"][i]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Mode
              <select
                value={mode}
                onChange={(e) => {
                  setResult(null);
                  setMode(e.target.value as RunMode);
                }}
              >
                {runModes.map((v) => (
                  <option value={v} key={v}>
                    {v === "qa" ? "QA" : v[0].toUpperCase() + v.slice(1)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="generate">
            <button className="action" onClick={generate}>
              Generate handoff <ArrowRight size={16} />
            </button>
            <small>Creates Markdown locally. No agent runs.</small>
          </div>
        </div>
      </div>
      {result && (
        <section
          ref={preview}
          aria-label="Generated handoff"
          className="generated"
        >
          <div className="switch">
            {files.map(([, name], i) => (
              <button
                key={name}
                aria-pressed={tab === i}
                onClick={() => {
                  setTab(i);
                  setCopied("");
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <pre key={filename} tabIndex={0}>
            {text}
          </pre>
          <div className="controls">
            <button onClick={copy}>
              {copied === "Copied" ? (
                <Check size={15} />
              ) : (
                <Clipboard size={15} />
              )}
              {copied || "Copy Markdown"}
            </button>
            <a
              href={
                "data:text/markdown;charset=utf-8," + encodeURIComponent(text)
              }
              download={filename}
            >
              <Download size={15} /> Download
            </a>
          </div>
        </section>
      )}
    </section>
  );
}
