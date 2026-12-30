import { describe, expect, it } from "vitest";
import { demoFactoryFixture } from "../data/demoFactoryFixture";
import {
  type AgentRunRequest,
  generateFactoryHandoffArtifacts,
} from "./factoryHandoff";

const runRequest: AgentRunRequest = {
  id: "run-2fa-codex-gstack",
  packetId: "tkt-auth-2fa",
  provider: "codex",
  harness: "gstack",
  mode: "implement",
  status: "ready",
  createdAt: "2026-06-05T00:00:00.000Z",
};

const selectedPacket = demoFactoryFixture.packets.find(
  (packet) => packet.id === runRequest.packetId,
);

if (!selectedPacket) {
  throw new Error("Expected selected packet fixture to exist");
}

describe("generateFactoryHandoffArtifacts", () => {
  it("creates a factory ticket with packet, run, scope, verification, and reporting sections", () => {
    const artifacts = generateFactoryHandoffArtifacts({
      projectName: demoFactoryFixture.project.name,
      packet: selectedPacket,
      runRequest,
      packets: demoFactoryFixture.packets,
    });

    expect(artifacts.factoryTicketMarkdown).toContain(
      "# Add Two-Factor Authentication Flow",
    );
    expect(artifacts.factoryTicketMarkdown).toContain(
      "## Packet\n- Packet id: tkt-auth-2fa",
    );
    expect(artifacts.factoryTicketMarkdown).toContain("## Source Idea");
    expect(artifacts.factoryTicketMarkdown).toContain(
      "Build an appointment booking application for a clinic",
    );
    expect(artifacts.factoryTicketMarkdown).toContain("## Goal");
    expect(artifacts.factoryTicketMarkdown).toContain(
      "Users can enable 2FA using email or an authenticator app during login.",
    );
    expect(artifacts.factoryTicketMarkdown).toContain("## Scope");
    expect(artifacts.factoryTicketMarkdown).toContain(
      "- Acceptance: User can enroll, verify, and disable a second factor.",
    );
    expect(artifacts.factoryTicketMarkdown).toContain("## Out Of Scope");
    expect(artifacts.factoryTicketMarkdown).toContain("- src/calendar/");
    expect(artifacts.factoryTicketMarkdown).toContain(
      "## Agent Run\n- Provider: Codex\n- Harness: GStack\n- Mode: Implement",
    );
    expect(artifacts.factoryTicketMarkdown).toContain("## Expected Files");
    expect(artifacts.factoryTicketMarkdown).toContain(
      "- src/auth/TwoFactorSettings.tsx",
    );
    expect(artifacts.factoryTicketMarkdown).toContain("## Avoid Files");
    expect(artifacts.factoryTicketMarkdown).toContain(
      "## Verification Commands",
    );
    expect(artifacts.factoryTicketMarkdown).toContain(
      "- Unit tests cover valid token, invalid token, expired token, and disabled state.",
    );
    expect(artifacts.factoryTicketMarkdown).toContain("## Result Reporting");
    expect(artifacts.factoryTicketMarkdown).toContain(
      "Write the completed handoff result to `.context/factory-result.md` before stopping.",
    );
  });

  it("creates a product brief with project, selected packet, parent, and dependency context", () => {
    const artifacts = generateFactoryHandoffArtifacts({
      projectName: demoFactoryFixture.project.name,
      packet: selectedPacket,
      runRequest,
      packets: demoFactoryFixture.packets,
    });

    expect(artifacts.productBriefMarkdown).toContain(
      "# MediCare AI Product Brief",
    );
    expect(artifacts.productBriefMarkdown).toContain("## Project\nMediCare AI");
    expect(artifacts.productBriefMarkdown).toContain("## Source Idea");
    expect(artifacts.productBriefMarkdown).toContain(
      "## Selected Packet Context\n- Title: Add Two-Factor Authentication Flow",
    );
    expect(artifacts.productBriefMarkdown).toContain("## Parent Context");
    expect(artifacts.productBriefMarkdown).toContain(
      "- Title: Authentication Work Cell",
    );
    expect(artifacts.productBriefMarkdown).toContain("## Dependency Context");
    expect(artifacts.productBriefMarkdown).toContain("- Title: Login Screen");
    expect(artifacts.productBriefMarkdown).toContain(
      "- Expected files: src/auth/LoginScreen.tsx; src/auth/LoginScreen.test.tsx",
    );
  });

  it("creates a runbook for the semi-automatic Conductor handoff and expected result file", () => {
    const artifacts = generateFactoryHandoffArtifacts({
      projectName: demoFactoryFixture.project.name,
      packet: selectedPacket,
      runRequest,
      packets: demoFactoryFixture.packets,
    });

    expect(artifacts.runbookMarkdown).toContain("# Conductor Handoff Runbook");
    expect(artifacts.runbookMarkdown).toContain("## Semi-Automatic Handoff");
    expect(artifacts.runbookMarkdown).toContain(
      "manual Conductor workspace handoff",
    );
    expect(artifacts.runbookMarkdown).toContain("## Workspace Setup");
    expect(artifacts.runbookMarkdown).toContain(
      "- Create a new Conductor workspace or select an existing workspace for this packet.",
    );
    expect(artifacts.runbookMarkdown).toContain(
      "- Start a Codex agent in that workspace.",
    );
    expect(artifacts.runbookMarkdown).toContain("- Use GStack for the run.");
    expect(artifacts.runbookMarkdown).toContain("## Completion Output");
    expect(artifacts.runbookMarkdown).toContain(
      "Before stopping, write `.context/factory-result.md` in the workspace.",
    );
  });
});
