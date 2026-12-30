import { z } from "zod";
import {
  factoryStageSchema,
  packetSchema,
  type FactoryFixture,
  type FactoryStage,
  type WorkPacket,
} from "./packetSchema";

export const motionEventTypes = [
  "packet.created",
  "packet.split",
  "packet.moved",
  "packet.reflowed",
  "packet.claimed",
  "packet.completed",
  "packet.failed",
  "packet.blocked",
  "packet.unblocked",
  "packet.merged",
] as const;

const packetIdSchema = z
  .string()
  .min(3)
  .regex(/^[a-z0-9][a-z0-9-]*$/);

export const motionEventSchema = z
  .object({
    id: packetIdSchema,
    type: z.enum(motionEventTypes),
    packetId: packetIdSchema,
    fromStage: factoryStageSchema.optional(),
    toStage: factoryStageSchema.optional(),
    parentPacketId: packetIdSchema.optional(),
    childPacketIds: z.array(packetIdSchema).optional(),
    agentRole: packetSchema.shape.agentRole.optional(),
    reason: z.string().min(1).optional(),
    timestamp: z.string().datetime(),
  })
  .superRefine((event, ctx) => {
    if (event.type === "packet.split" && !event.childPacketIds?.length) {
      ctx.addIssue({
        code: "custom",
        path: ["childPacketIds"],
        message: "packet.split events must include child packet ids",
      });
    }

    if (
      ["packet.moved", "packet.failed", "packet.unblocked"].includes(
        event.type,
      ) &&
      !event.toStage
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["toStage"],
        message: `${event.type} events must include a destination stage`,
      });
    }

    if (
      ["packet.moved", "packet.failed", "packet.unblocked"].includes(
        event.type,
      ) &&
      !event.fromStage
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["fromStage"],
        message: `${event.type} events must include a source stage`,
      });
    }

    if (
      ["packet.failed", "packet.blocked", "packet.unblocked"].includes(
        event.type,
      ) &&
      !event.reason
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["reason"],
        message: `${event.type} events must explain why the packet changed state`,
      });
    }

    if (event.type === "packet.merged" && !event.childPacketIds?.length) {
      ctx.addIssue({
        code: "custom",
        path: ["childPacketIds"],
        message: "packet.merged events must include source child packet ids",
      });
    }
  });

export const motionTimelineSchema = z.array(motionEventSchema);

export type MotionEventType = (typeof motionEventTypes)[number];
export type MotionEvent = z.infer<typeof motionEventSchema>;

export type MotionTraceEntry = {
  event: MotionEvent;
  fromStage?: FactoryStage;
  toStage?: FactoryStage;
  reason: string;
};

export type MergeConvergence = {
  eventId: string;
  packetId: string;
  childPacketIds: string[];
  timestamp: string;
};

export type FactoryMotionState = {
  fixture: FactoryFixture;
  packets: WorkPacket[];
  visiblePacketIds: string[];
  tracesByPacketId: Record<string, MotionTraceEntry[]>;
  reflowEventsByStage: Partial<Record<FactoryStage, MotionEvent[]>>;
  mergeConvergences: MergeConvergence[];
};

export function parseMotionTimeline(input: unknown): MotionEvent[] {
  return motionTimelineSchema.parse(input);
}
