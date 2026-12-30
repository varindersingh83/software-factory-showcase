import type {
  ActivityEntry,
  FactoryFixture,
  FactoryStage,
  PacketStatus,
  WorkPacket,
} from "./packetSchema";
import { factoryStages } from "./packetSchema";

const statusProgress: Record<PacketStatus, number> = {
  created: 0,
  expanding: 20,
  planned: 40,
  ticketed: 60,
  testing: 80,
  blocked: 50,
  merged: 100,
};

export function getPacketGroups(
  packets: WorkPacket[],
): Record<FactoryStage, WorkPacket[]> {
  return factoryStages.reduce(
    (groups, stage) => {
      groups[stage] = packets.filter((packet) => packet.stage === stage);
      return groups;
    },
    {} as Record<FactoryStage, WorkPacket[]>,
  );
}

export function getSelectedPacket(
  packets: WorkPacket[],
  selectedPacketId: string,
): WorkPacket | undefined {
  return packets.find((packet) => packet.id === selectedPacketId);
}

export function getActivityLog(fixture: FactoryFixture): ActivityEntry[] {
  return [...fixture.activity].sort((left, right) =>
    right.timestamp.localeCompare(left.timestamp),
  );
}

export function getPacketProgress(packet: WorkPacket): number {
  return statusProgress[packet.status];
}

export function getReadyForBranchPackets(packets: WorkPacket[]): WorkPacket[] {
  return packets.filter(
    (packet) =>
      packet.stage === "tickets" &&
      packet.branchName &&
      packet.dependencies.every((dependencyId) =>
        packets.some((candidate) => candidate.id === dependencyId),
      ),
  );
}
