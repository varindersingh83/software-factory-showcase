import { z } from "zod";

export const factoryStages = [
  "idea",
  "documents",
  "planning",
  "tickets",
  "testing",
  "merged",
] as const;

export const stageDisplayNames: Record<FactoryStage, string> = {
  idea: "Idea",
  documents: "Documents",
  planning: "Planning",
  tickets: "Tickets",
  testing: "Testing",
  merged: "Merged",
};

export const packetStatuses = [
  "created",
  "expanding",
  "planned",
  "ticketed",
  "testing",
  "blocked",
  "merged",
] as const;

/*
Packet state machine:

created -> expanding -> planned -> ticketed -> testing -> merged
                       \                         /
                        +------ blocked --------+
*/
export const factoryStageSchema = z.enum(factoryStages);
export const packetStatusSchema = z.enum(packetStatuses);

const packetIdSchema = z
  .string()
  .min(3)
  .regex(/^[a-z0-9][a-z0-9-]*$/);

const branchNameSchema = z
  .string()
  .min(3)
  .regex(/^[a-z0-9][a-z0-9/_-]*$/);

const activityEntrySchema = z.object({
  id: packetIdSchema,
  packetId: packetIdSchema,
  timestamp: z.string().datetime(),
  message: z.string().min(1),
  type: z.enum(["created", "moved", "validated", "reviewed", "merged"]),
});

export const packetSchema = z
  .object({
    id: packetIdSchema,
    title: z.string().min(3),
    stage: factoryStageSchema,
    parentPacketId: packetIdSchema.optional(),
    sourceIdea: z.string().min(10),
    prdFragment: z.string().min(10),
    agentRole: z.enum([
      "product-analyst",
      "architect",
      "frontend-engineer",
      "backend-engineer",
      "qa-engineer",
      "security-engineer",
      "reviewer",
    ]),
    branchName: branchNameSchema.optional(),
    expectedFiles: z.array(z.string().min(1)),
    avoidFiles: z.array(z.string().min(1)),
    acceptanceCriteria: z.array(z.string().min(1)).min(1),
    testPlan: z.array(z.string().min(1)).min(1),
    integrationTestPlan: z.array(z.string().min(1)).min(1),
    conflictRisk: z.enum(["low", "medium", "high"]),
    dependencies: z.array(packetIdSchema),
    mergeConditions: z.array(z.string().min(1)).min(1),
    status: packetStatusSchema,
    activityLog: z.array(activityEntrySchema),
  })
  .superRefine((packet, ctx) => {
    const branchOwnedStages: FactoryStage[] = ["tickets", "testing", "merged"];

    if (branchOwnedStages.includes(packet.stage) && !packet.branchName) {
      ctx.addIssue({
        code: "custom",
        path: ["branchName"],
        message: `${packet.stage} packets must include a branch name`,
      });
    }
  });

export const factoryFixtureSchema = z
  .object({
    project: z.object({
      id: packetIdSchema,
      name: z.string().min(3),
      status: z.enum(["healthy", "attention", "blocked"]),
    }),
    selectedPacketId: packetIdSchema,
    packets: z.array(packetSchema).min(1),
    activity: z.array(activityEntrySchema),
  })
  .superRefine((fixture, ctx) => {
    const ids = new Set<string>();

    for (const [index, packet] of fixture.packets.entries()) {
      if (ids.has(packet.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["packets", index, "id"],
          message: `Duplicate packet id: ${packet.id}`,
        });
      }
      ids.add(packet.id);
    }

    if (!ids.has(fixture.selectedPacketId)) {
      ctx.addIssue({
        code: "custom",
        path: ["selectedPacketId"],
        message: "Selected packet must exist in packets",
      });
    }

    fixture.packets.forEach((packet, packetIndex) => {
      if (packet.parentPacketId && !ids.has(packet.parentPacketId)) {
        ctx.addIssue({
          code: "custom",
          path: ["packets", packetIndex, "parentPacketId"],
          message: `Parent packet does not exist: ${packet.parentPacketId}`,
        });
      }

      packet.dependencies.forEach((dependencyId, dependencyIndex) => {
        if (!ids.has(dependencyId)) {
          ctx.addIssue({
            code: "custom",
            path: ["packets", packetIndex, "dependencies", dependencyIndex],
            message: `Dependency packet does not exist: ${dependencyId}`,
          });
        }
      });
    });
  });

export type FactoryStage = (typeof factoryStages)[number];
export type PacketStatus = (typeof packetStatuses)[number];
export type ActivityEntry = z.infer<typeof activityEntrySchema>;
export type WorkPacket = z.infer<typeof packetSchema>;
export type FactoryFixture = z.infer<typeof factoryFixtureSchema>;

export function parseFactoryFixture(input: unknown): FactoryFixture {
  return factoryFixtureSchema.parse(input);
}
