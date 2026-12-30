import {
  parseMotionTimeline,
  type FactoryMotionState,
  type MotionEvent,
  type MotionTraceEntry,
} from "./motionSchema";
import type {
  FactoryFixture,
  FactoryStage,
  PacketStatus,
  WorkPacket,
} from "./packetSchema";

type MutableMotionState = {
  packetsById: Map<string, WorkPacket>;
  visiblePacketIds: Set<string>;
  tracesByPacketId: Record<string, MotionTraceEntry[]>;
  reflowEventsByStage: FactoryMotionState["reflowEventsByStage"];
  mergeConvergences: FactoryMotionState["mergeConvergences"];
};

export function reduceFactoryTimeline(
  fixture: FactoryFixture,
  timelineInput: unknown,
): FactoryMotionState {
  const timeline = getOrderedTimeline(timelineInput);
  return reduceOrderedTimeline(fixture, timeline);
}

export function reduceFactoryTimelineUntil(
  fixture: FactoryFixture,
  timelineInput: unknown,
  eventIndex: number,
): FactoryMotionState {
  const timeline = getOrderedTimeline(timelineInput).slice(0, eventIndex + 1);
  return reduceOrderedTimeline(fixture, timeline);
}

export function getOrderedTimeline(timelineInput: unknown): MotionEvent[] {
  return parseMotionTimeline(timelineInput).sort((left, right) =>
    left.timestamp.localeCompare(right.timestamp),
  );
}

function reduceOrderedTimeline(
  fixture: FactoryFixture,
  timeline: MotionEvent[],
): FactoryMotionState {
  const state: MutableMotionState = {
    packetsById: new Map(fixture.packets.map((packet) => [packet.id, packet])),
    visiblePacketIds: new Set<string>(),
    tracesByPacketId: {},
    reflowEventsByStage: {},
    mergeConvergences: [],
  };

  for (const event of timeline) {
    validateReferences(state, event);
    applyEvent(state, event);
  }

  return {
    fixture,
    packets: fixture.packets
      .filter((packet) => state.visiblePacketIds.has(packet.id))
      .map((packet) => state.packetsById.get(packet.id) ?? packet),
    visiblePacketIds: [...state.visiblePacketIds],
    tracesByPacketId: state.tracesByPacketId,
    reflowEventsByStage: state.reflowEventsByStage,
    mergeConvergences: state.mergeConvergences,
  };
}

function validateReferences(state: MutableMotionState, event: MotionEvent) {
  assertPacketExists(state, event.packetId, event.id);

  if (event.parentPacketId) {
    assertPacketExists(state, event.parentPacketId, event.id);
  }

  for (const childPacketId of event.childPacketIds ?? []) {
    assertPacketExists(state, childPacketId, event.id);
  }

  if (event.fromStage) {
    const packet = state.packetsById.get(event.packetId);
    if (packet?.stage !== event.fromStage) {
      throw new Error(
        `${event.id} expected ${event.packetId} in ${event.fromStage}, found ${packet?.stage}`,
      );
    }
  }
}

function assertPacketExists(
  state: MutableMotionState,
  packetId: string,
  eventId: string,
) {
  if (!state.packetsById.has(packetId)) {
    throw new Error(`${eventId} references missing packet ${packetId}`);
  }
}

function applyEvent(state: MutableMotionState, event: MotionEvent) {
  switch (event.type) {
    case "packet.created":
      revealPacket(state, event.packetId);
      trace(state, event, "created");
      break;
    case "packet.split":
      revealPacket(state, event.packetId);
      for (const childPacketId of event.childPacketIds ?? []) {
        revealPacket(state, childPacketId);
        trace(state, event, `split from ${event.packetId}`, childPacketId);
      }
      updatePacketStatus(state, event.packetId, "planned");
      trace(state, event, event.reason ?? "split into child work");
      break;
    case "packet.moved":
      movePacket(state, event, "moved");
      break;
    case "packet.reflowed":
      recordReflow(state, event);
      break;
    case "packet.claimed":
      revealPacket(state, event.packetId);
      trace(
        state,
        event,
        event.reason ?? `claimed by ${event.agentRole ?? "agent"}`,
      );
      break;
    case "packet.completed":
      revealPacket(state, event.packetId);
      updatePacketStatus(state, event.packetId, "testing");
      trace(state, event, event.reason ?? "work completed");
      break;
    case "packet.failed":
      movePacket(state, event, "failed");
      updatePacketStatus(state, event.packetId, "blocked");
      break;
    case "packet.blocked":
      revealPacket(state, event.packetId);
      updatePacketStatus(state, event.packetId, "blocked");
      trace(state, event, event.reason ?? "blocked");
      break;
    case "packet.unblocked":
      movePacket(state, event, "unblocked");
      updatePacketStatus(state, event.packetId, statusForStage(event.toStage));
      break;
    case "packet.merged":
      for (const id of event.childPacketIds ?? []) {
        if (
          !state.visiblePacketIds.has(id) ||
          state.packetsById.get(id)?.status === "blocked"
        ) {
          throw new Error(
            `Cannot merge ${event.packetId} with unavailable or blocked child ${id}`,
          );
        }
      }
      revealPacket(state, event.packetId);
      movePacketToStage(state, event.packetId, "merged");
      updatePacketStatus(state, event.packetId, "merged");
      state.mergeConvergences.push({
        eventId: event.id,
        packetId: event.packetId,
        childPacketIds: event.childPacketIds ?? [],
        timestamp: event.timestamp,
      });
      trace(
        state,
        event,
        event.reason ?? "child packets converged into merged work",
      );
      break;
  }
}

function revealPacket(state: MutableMotionState, packetId: string) {
  state.visiblePacketIds.add(packetId);
}

function movePacket(
  state: MutableMotionState,
  event: MotionEvent,
  fallbackReason: string,
) {
  revealPacket(state, event.packetId);
  movePacketToStage(state, event.packetId, event.toStage);
  updatePacketStatus(state, event.packetId, statusForStage(event.toStage));
  trace(state, event, event.reason ?? fallbackReason);
}

function movePacketToStage(
  state: MutableMotionState,
  packetId: string,
  stage: FactoryStage | undefined,
) {
  if (!stage) {
    return;
  }

  const packet = state.packetsById.get(packetId);
  if (!packet) {
    return;
  }

  state.packetsById.set(packetId, { ...packet, stage });
}

function updatePacketStatus(
  state: MutableMotionState,
  packetId: string,
  status: PacketStatus,
) {
  const packet = state.packetsById.get(packetId);
  if (!packet) {
    return;
  }

  state.packetsById.set(packetId, { ...packet, status });
}

function recordReflow(state: MutableMotionState, event: MotionEvent) {
  const stage = event.toStage ?? event.fromStage;
  if (!stage) {
    return;
  }

  state.reflowEventsByStage[stage] = [
    ...(state.reflowEventsByStage[stage] ?? []),
    event,
  ];
  trace(state, event, event.reason ?? `${stage} cells made room`);
}

function trace(
  state: MutableMotionState,
  event: MotionEvent,
  reason: string,
  packetId = event.packetId,
) {
  state.tracesByPacketId[packetId] = [
    ...(state.tracesByPacketId[packetId] ?? []),
    {
      event,
      fromStage: event.fromStage,
      toStage: event.toStage,
      reason,
    },
  ];
}

function statusForStage(stage: FactoryStage | undefined): PacketStatus {
  switch (stage) {
    case "idea":
      return "created";
    case "documents":
      return "expanding";
    case "planning":
      return "planned";
    case "tickets":
      return "ticketed";
    case "testing":
      return "testing";
    case "merged":
      return "merged";
    default:
      return "created";
  }
}
