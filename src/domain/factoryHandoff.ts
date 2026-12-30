import type { WorkPacket } from "./packetSchema";

import type {
  AgentProvider,
  Harness,
  RunMode,
  AgentRunRequest,
} from "./agentRun";
export type { AgentRunRequest } from "./agentRun";

export type FactoryHandoffArtifacts = {
  factoryTicketMarkdown: string;
  productBriefMarkdown: string;
  runbookMarkdown: string;
};

export type FactoryHandoffInput = {
  projectName: string;
  packet: WorkPacket;
  runRequest: AgentRunRequest;
  packets?: WorkPacket[];
};

const providerLabels: Record<AgentProvider, string> = {
  codex: "Codex",
  claude: "Claude",
};

const harnessLabels: Record<Harness, string> = {
  gstack: "GStack",
  compound: "Compound Engineering",
  both: "GStack and Compound Engineering",
};

const modeLabels: Record<RunMode, string> = {
  plan: "Plan",
  implement: "Implement",
  qa: "QA",
  review: "Review",
  ship: "Ship",
};

export function generateFactoryHandoffArtifacts({
  projectName,
  packet,
  runRequest,
  packets = [],
}: FactoryHandoffInput): FactoryHandoffArtifacts {
  return {
    factoryTicketMarkdown: createFactoryTicketMarkdown(packet, runRequest),
    productBriefMarkdown: createProductBriefMarkdown(
      projectName,
      packet,
      packets,
    ),
    runbookMarkdown: createRunbookMarkdown(runRequest),
  };
}

function createFactoryTicketMarkdown(
  packet: WorkPacket,
  runRequest: AgentRunRequest,
): string {
  return [
    `# ${packet.title}`,
    "",
    "## Packet",
    `- Packet id: ${packet.id}`,
    `- Agent run id: ${runRequest.id}`,
    `- Status: ${runRequest.status}`,
    `- Created at: ${runRequest.createdAt}`,
    "",
    "## Source Idea",
    packet.sourceIdea,
    "",
    "## Goal",
    packet.prdFragment,
    "",
    "## Scope",
    ...toBulletList([
      `Agent role: ${packet.agentRole}`,
      `Stage: ${packet.stage}`,
      `Packet status: ${packet.status}`,
      packet.branchName ? `Branch: ${packet.branchName}` : undefined,
      ...packet.acceptanceCriteria.map(
        (criterion) => `Acceptance: ${criterion}`,
      ),
    ]),
    "",
    "## Out Of Scope",
    ...toBulletList(packet.avoidFiles),
    "",
    "## Agent Run",
    `- Provider: ${providerLabels[runRequest.provider]}`,
    `- Harness: ${harnessLabels[runRequest.harness]}`,
    `- Mode: ${modeLabels[runRequest.mode]}`,
    "",
    "## Acceptance Criteria",
    ...toBulletList(packet.acceptanceCriteria),
    "",
    "## Expected Files",
    ...toBulletList(packet.expectedFiles),
    "",
    "## Avoid Files",
    ...toBulletList(packet.avoidFiles),
    "",
    "## Verification Commands",
    ...toBulletList([...packet.testPlan, ...packet.integrationTestPlan]),
    "",
    "## Result Reporting",
    "Write the completed handoff result to `.context/factory-result.md` before stopping.",
    "",
    "Include:",
    ...toBulletList([
      "Result status: ready-for-inspection, blocked, or failed.",
      "Summary of product or code changes.",
      "Files changed.",
      "Verification commands run and their outcomes.",
      "Open questions, blockers, or follow-up work.",
    ]),
    "",
  ].join("\n");
}

function createProductBriefMarkdown(
  projectName: string,
  packet: WorkPacket,
  packets: WorkPacket[],
): string {
  const parentPacket = packet.parentPacketId
    ? packets.find((candidate) => candidate.id === packet.parentPacketId)
    : undefined;
  const dependencyPackets = packet.dependencies
    .map((dependencyId) =>
      packets.find((candidate) => candidate.id === dependencyId),
    )
    .filter((candidate): candidate is WorkPacket => Boolean(candidate));

  return [
    `# ${projectName} Product Brief`,
    "",
    "## Project",
    projectName,
    "",
    "## Source Idea",
    packet.sourceIdea,
    "",
    "## Selected Packet Context",
    ...formatPacketContext(packet),
    "",
    "## Parent Context",
    parentPacket
      ? formatPacketContext(parentPacket).join("\n")
      : packet.parentPacketId
        ? `Parent packet id: ${packet.parentPacketId}`
        : "No parent packet.",
    "",
    "## Dependency Context",
    dependencyPackets.length > 0
      ? dependencyPackets
          .map((dependencyPacket) =>
            formatPacketContext(dependencyPacket).join("\n"),
          )
          .join("\n\n")
      : packet.dependencies.length > 0
        ? packet.dependencies
            .map((dependencyId) => `- Dependency packet id: ${dependencyId}`)
            .join("\n")
        : "No dependency packets.",
    "",
  ].join("\n");
}

function createRunbookMarkdown(runRequest: AgentRunRequest): string {
  return [
    "# Conductor Handoff Runbook",
    "",
    "## Semi-Automatic Handoff",
    "This packet is prepared for a manual Conductor workspace handoff. Copy the Markdown into the workspace where you will run the agent.",
    "",
    "## Workspace Setup",
    ...toBulletList([
      "Create a new Conductor workspace or select an existing workspace for this packet.",
      "Copy `factory-ticket.md`, `product-brief.md`, and `runbook.md` into the workspace `.context` directory.",
      `Start a ${providerLabels[runRequest.provider]} agent in that workspace.`,
      `Use ${harnessLabels[runRequest.harness]} for the run.`,
      `Run mode: ${modeLabels[runRequest.mode]}.`,
    ]),
    "",
    "## Harness Instructions",
    ...formatHarnessInstructions(runRequest.harness),
    "",
    "## Completion Output",
    "Before stopping, write `.context/factory-result.md` in the workspace.",
    "",
    "The result file must include:",
    ...toBulletList([
      "Packet id and agent run id.",
      "Final status.",
      "Summary of completed work.",
      "Files changed.",
      "Verification commands and outcomes.",
      "Blockers, risks, and follow-up tasks.",
    ]),
    "",
  ].join("\n");
}

function formatPacketContext(packet: WorkPacket): string[] {
  return [
    `- Title: ${packet.title}`,
    `- Packet id: ${packet.id}`,
    `- Stage: ${packet.stage}`,
    `- Status: ${packet.status}`,
    `- Goal: ${packet.prdFragment}`,
    `- Expected files: ${joinInlineList(packet.expectedFiles)}`,
    `- Acceptance criteria: ${joinInlineList(packet.acceptanceCriteria)}`,
  ];
}

function formatHarnessInstructions(harness: Harness): string[] {
  if (harness === "both") {
    return toBulletList([
      "Invoke GStack for structured planning, execution, or QA workflow guidance.",
      "Invoke Compound Engineering for review, implementation, or verification support where appropriate.",
    ]);
  }

  if (harness === "gstack") {
    return toBulletList([
      "Invoke the GStack harness that matches the selected run mode.",
    ]);
  }

  return toBulletList([
    "Invoke the Compound Engineering harness that matches the selected run mode.",
  ]);
}

function toBulletList(items: Array<string | undefined>): string[] {
  const presentItems = items.filter((item): item is string => Boolean(item));

  if (presentItems.length === 0) {
    return ["- None."];
  }

  return presentItems.map((item) => `- ${item}`);
}

function joinInlineList(items: string[]): string {
  return items.length > 0 ? items.join("; ") : "None.";
}
