import { describe, expect, it } from "vitest";
import {
  agentProviderSchema,
  agentRunRequestSchema,
  agentRunStatusSchema,
  agentRunStatuses,
  createAgentRunRequest,
  harnessSchema,
  runModeSchema,
} from "./agentRun";

describe("createAgentRunRequest", () => {
  it("creates a draft agent run request from packet id and runtime choices", () => {
    const request = createAgentRunRequest({
      packetId: "ticket-auth-flow",
      provider: "codex",
      harness: "gstack",
      mode: "implement",
    });

    expect(request).toMatchObject({
      packetId: "ticket-auth-flow",
      provider: "codex",
      harness: "gstack",
      mode: "implement",
      status: "draft",
    });
    expect(request.id).toMatch(/^agent-run-/);
    expect(() => agentRunRequestSchema.parse(request)).not.toThrow();
  });

  it("rejects an invalid provider value", () => {
    expect(() =>
      createAgentRunRequest({
        packetId: "ticket-auth-flow",
        provider: "openai" as never,
        harness: "gstack",
        mode: "implement",
      }),
    ).toThrow();

    expect(agentProviderSchema.safeParse("openai").success).toBe(false);
  });

  it("rejects an invalid harness value", () => {
    expect(() =>
      createAgentRunRequest({
        packetId: "ticket-auth-flow",
        provider: "codex",
        harness: "manual" as never,
        mode: "implement",
      }),
    ).toThrow();

    expect(harnessSchema.safeParse("manual").success).toBe(false);
  });

  it("rejects an invalid mode value", () => {
    expect(() =>
      createAgentRunRequest({
        packetId: "ticket-auth-flow",
        provider: "codex",
        harness: "gstack",
        mode: "debug" as never,
      }),
    ).toThrow();

    expect(runModeSchema.safeParse("debug").success).toBe(false);
  });

  it("exports the canonical status values from the contract", () => {
    expect(agentRunStatuses).toEqual([
      "draft",
      "ready",
      "running",
      "ready-for-inspection",
      "blocked",
      "failed",
    ]);

    expect(agentRunStatusSchema.safeParse("ready-for-inspection").success).toBe(
      true,
    );
    expect(agentRunStatusSchema.safeParse("complete").success).toBe(false);
  });
});
