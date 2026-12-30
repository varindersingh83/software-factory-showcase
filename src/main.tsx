import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  GitBranch,
  Layers3,
  ListChecks,
  Palette,
} from "lucide-react";
import { Replay } from "./Replay";
import { Board } from "./Board";
import "./style.css";

const repository =
  "https://github.com/varindersingh83/software-factory-showcase";

function App() {
  const [hash, setHash] = useState(window.location.hash);
  const board = hash === "#board";
  const palette = hash === "#palette";
  useEffect(() => {
    const change = () => {
      setHash(window.location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title =
      "Software Factory · " +
      (board ? "Factory board" : palette ? "Palette Lab" : "Launchlist");
  }, [board, palette]);
  return (
    <>
      <header className="top">
        <div className="wrap navbar">
          <a className="brand" href="#replay">
            <img src="./mark.svg" width="34" height="34" alt="" />
            <span>
              Software <strong>Factory</strong>
            </span>
          </a>
          <nav aria-label="Workspace">
            <a
              aria-current={!board && !palette ? "page" : undefined}
              href="#replay"
            >
              <ListChecks size={17} /> Launchlist
            </a>
            <a aria-current={palette ? "page" : undefined} href="#palette">
              <Palette size={16} /> Palette Lab
            </a>
            <a aria-current={board ? "page" : undefined} href="#board">
              <Layers3 size={16} /> Factory board
            </a>
          </nav>
          <a className="source" href={repository}>
            <GitBranch size={15} /> GitHub <ArrowUpRight size={15} />
          </a>
        </div>
      </header>
      <main className="wrap">
        {board ? (
          <Board />
        ) : (
          <Replay key={palette ? "palette" : "launch"} isPalette={palette} />
        )}
      </main>
      <footer className="wrap">
        <a href={repository + "/blob/main/docs/architecture.md"}>
          Architecture <ArrowUpRight size={14} />
        </a>
        <a href={repository + "/tree/main/tests"}>
          Browser tests <ArrowUpRight size={14} />
        </a>
        <span>React · TypeScript · Playwright</span>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
