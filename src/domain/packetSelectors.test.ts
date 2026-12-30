import { describe, expect, it } from "vitest";
import { demoFactoryFixture } from "../data/demoFactoryFixture";
import {
  getActivityLog,
  getPacketGroups,
  getPacketProgress,
  getReadyForBranchPackets,
  getSelectedPacket,
} from "./packetSelectors";
import { factoryStages } from "./packetSchema";

describe("packet selectors", () => {
  it("groups packets by every factory stage", () => {
    const groups = getPacketGroups(demoFactoryFixture.packets);

    expect(Object.keys(groups)).toEqual([...factoryStages]);
    expect(groups.idea).toHaveLength(1);
    expect(groups.tickets.map((packet) => packet.id)).toContain(
      "tkt-auth-login",
    );
  });

  it("returns the selected packet", () => {
    const packet = getSelectedPacket(
      demoFactoryFixture.packets,
      demoFactoryFixture.selectedPacketId,
    );

    expect(packet?.id).toBe("tkt-auth-2fa");
    expect(packet?.branchName).toBe("feature/auth-2fa");
  });

  it("sorts activity newest first without mutating the fixture", () => {
    const originalOrder = demoFactoryFixture.activity.map((entry) => entry.id);
    const sorted = getActivityLog(demoFactoryFixture);

    expect(sorted.map((entry) => entry.id)).toEqual([
      "feed-session",
      "feed-2fa",
      "feed-login",
    ]);
    expect(demoFactoryFixture.activity.map((entry) => entry.id)).toEqual(
      originalOrder,
    );
  });

  it("computes packet progress from status", () => {
    const packet = getSelectedPacket(
      demoFactoryFixture.packets,
      "tkt-auth-2fa",
    );

    expect(packet ? getPacketProgress(packet) : undefined).toBe(80);
  });

  it("returns branch-ready ticket packets only", () => {
    const readyPackets = getReadyForBranchPackets(demoFactoryFixture.packets);

    expect(readyPackets.map((packet) => packet.id)).toEqual(["tkt-auth-login"]);
  });
});
