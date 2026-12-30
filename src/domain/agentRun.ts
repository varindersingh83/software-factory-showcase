import { z } from "zod";

export const agentProviders = ["codex", "claude"] as const;
export const harnesses = ["gstack", "compound", "both"] as const;
export const runModes = ["plan", "implement", "qa", "review", "ship"] as const;
export const agentRunStatuses = [
  "draft",
  "ready",
  "running",
  "ready-for-inspection",
  "blocked",
  "failed",
] as const;

export const agentProviderSchema = z.enum(agentProviders);
export const harnessSchema = z.enum(harnesses);
export const runModeSchema = z.enum(runModes);
export const agentRunStatusSchema = z.enum(agentRunStatuses);

const packetIdSchema = z
  .string()
  .min(3)
  .regex(/^[a-z0-9][a-z0-9-]*$/);

export const agentRunRequestSchema = z.object({
  id: z.string().min(1),
  packetId: packetIdSchema,
  provider: agentProviderSchema,
  harness: harnessSchema,
  mode: runModeSchema,
  status: agentRunStatusSchema,
  createdAt: z.string().datetime(),
});

export type AgentProvider = (typeof agentProviders)[number];
export type Harness = (typeof harnesses)[number];
export type RunMode = (typeof runModes)[number];
export type AgentRunStatus = (typeof agentRunStatuses)[number];
export type AgentRunRequest = z.infer<typeof agentRunRequestSchema>;

export type CreateAgentRunRequestInput = {
  packetId: string;
  provider: AgentProvider;
  harness: Harness;
  mode: RunMode;
};

export function createAgentRunRequest({
  packetId,
  provider,
  harness,
  mode,
}: CreateAgentRunRequestInput): AgentRunRequest {
  return agentRunRequestSchema.parse({
    id: createAgentRunId(),
    packetId,
    provider,
    harness,
    mode,
    status: "draft",
    createdAt: new Date().toISOString(),
  });
}

function createAgentRunId(): string {
  return `agent-run-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
}
