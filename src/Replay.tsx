import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
  Code2,
  FileCode2,
  ListChecks,
  Monitor,
  Workflow,
} from "lucide-react";
import * as launchlist from "./data/build";
import { palette } from "./data/palette";

export function Replay({ isPalette }: { isPalette: boolean }) {
  const { duration } = launchlist;
  const { stages, elapsedMs, checks } = isPalette ? palette : launchlist;
  const url = isPalette
    ? "./palette-lab/index.html"
    : "./launchlist/index.html";
  const title = isPalette ? "Palette Lab" : "Launchlist";
  const [selected, setSelected] = useState<number | null>(3);
  const [testing, setTesting] = useState(false);
  return (
    <>
      <section className="heading">
        <div>
          <div className="eyebrow">
            <span className="dot" /> Recorded Codex run
          </div>
          <h1 aria-label={title}>
            {isPalette ? (
              <>
                Palette <strong>Lab</strong>
              </>
            ) : (
              <>
                Launch<strong>list</strong>
              </>
            )}
          </h1>
          <p>
            {isPalette
              ? "Lock a color, shuffle the rest and export a CSS palette."
              : "An offline release checklist built in seven Codex sessions."}
          </p>
        </div>
        <div className="metrics">
          <div>
            <Clock3 />
            Run time<strong>{duration(elapsedMs)}</strong>
          </div>
          <div>
            <Workflow />
            Stages<strong>8 / 8</strong>
          </div>
          <div>
            <Code2 />
            Output<strong>1 HTML file</strong>
          </div>
        </div>
      </section>
      <div className="replay">
        <section className="panel stages">
          <div className="panelHead">
            <h2>Build stages</h2>
            <span className="success">
              <Check size={14} /> Completed
            </span>
          </div>
          <ol>
            {stages.map(({ label, title, note, durationMs }, i) => {
              const open = selected === i;
              return (
                <li key={label} className={open ? "expanded" : ""}>
                  <button
                    type="button"
                    onClick={() => setSelected(open ? null : i)}
                    aria-expanded={open}
                    aria-controls={"stage-" + i}
                  >
                    <span className="node">
                      <Check size={13} strokeWidth={2.3} />
                    </span>
                    <span className="stageName">{label}</span>
                    <span className="track" aria-hidden="true">
                      <span
                        style={{ width: (durationMs / elapsedMs) * 100 + "%" }}
                      />
                    </span>
                    <span className="duration">{duration(durationMs)}</span>
                    <ChevronDown className="chevron" size={16} />
                  </button>
                  <div id={"stage-" + i} className="note" hidden={!open}>
                    <strong>{title}</strong>
                    <p>{note}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="stageFoot">
            <FileCode2 size={16} /> Stage notes summarize one local build.
            Timings exclude the later browser checks.
          </div>
        </section>
        <section className="panel artifact">
          <div className="panelHead">
            <div className="switch">
              <button
                type="button"
                aria-pressed={!testing}
                onClick={() => setTesting(false)}
              >
                <Monitor size={16} /> App preview
              </button>
              <button
                type="button"
                aria-pressed={testing}
                onClick={() => setTesting(true)}
              >
                <ListChecks size={17} /> Checks <span>{checks.length}</span>
              </button>
            </div>
            <a className="open" href={url} target="_blank" rel="noreferrer">
              Open app <ArrowUpRight size={16} />
            </a>
          </div>
          <iframe
            hidden={testing}
            title={title + " interactive preview"}
            src={url}
          />
          {testing && (
            <section className="checks">
              <div className="eyebrow">Independent verification</div>
              <h2>{checks.length} browser checks passed</h2>
              <p>
                {isPalette
                  ? "Checked separately in offline Chromium. Copy was tested with a simulated clipboard."
                  : "Recorded in Chromium after the local build finished. The checklist stores manual decisions in your browser."}
              </p>
              <ul>
                {checks.map((check) => (
                  <li key={check}>
                    <Check size={16} />
                    {check}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </section>
      </div>
    </>
  );
}
