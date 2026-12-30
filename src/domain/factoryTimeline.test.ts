import { describe, expect, it } from "vitest";
import {
  dogWalkerMotionFixture,
  dogWalkerMotionTimeline,
} from "../data/dogWalkerMotionFixture";
import { reduceFactoryTimeline } from "./factoryTimeline";
import { getPacketGroups, getSelectedPacket } from "./packetSelectors";

describe("reduceFactoryTimeline", () => {
  it("derives visible packet state from the dog walker motion fixture", () => {
    const state = reduceFactoryTimeline(
      dogWalkerMotionFixture,
      dogWalkerMotionTimeline,
    );
    const groups = getPacketGroups(state.packets);

    expect(state.visiblePacketIds).toContain("idea-dogwalker");
    expect(groups.planning.map((packet) => packet.id)).toEqual(
      expect.arrayContaining([
        "plan-authentication",
        "plan-scheduling",
        "plan-payments",
        "plan-notifications",
        "plan-walker-onboarding",
        "plan-customer-booking",
      ]),
    );
    expect(groups.tickets.map((packet) => packet.id)).toEqual(
      expect.arrayContaining(["ticket-walker-profile"]),
    );
  });

  it("moves packets between stages through explicit motion events", () => {
    const state = reduceFactoryTimeline(
      dogWalkerMotionFixture,
      dogWalkerMotionTimeline,
    );
    const calendarPacket = getSelectedPacket(
      state.packets,
      "ticket-scheduling-calendar",
    );

    expect(calendarPacket?.stage).toBe("testing");
    expect(calendarPacket?.status).toBe("testing");
    expect(state.tracesByPacketId["ticket-scheduling-calendar"]).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          toStage: "testing",
          reason: "Calendar implementation finished and moved to testing.",
        }),
      ]),
    );
  });

  it("records failed work as blocked with a reason", () => {
    const state = reduceFactoryTimeline(
      dogWalkerMotionFixture,
      dogWalkerMotionTimeline.slice(0, 10),
    );
    const checkoutPacket = getSelectedPacket(
      state.packets,
      "ticket-payments-checkout",
    );

    expect(checkoutPacket?.stage).toBe("testing");
    expect(checkoutPacket?.status).toBe("blocked");
    expect(state.tracesByPacketId["ticket-payments-checkout"]).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          reason: "Checkout failed price recalculation regression in testing.",
        }),
        expect.objectContaining({
          reason:
            "Checkout is blocked. Recalculating a booking changes the quoted total.",
        }),
      ]),
    );
  });

  it("captures reflow events by stage", () => {
    const state = reduceFactoryTimeline(
      dogWalkerMotionFixture,
      dogWalkerMotionTimeline,
    );

    expect(state.reflowEventsByStage.planning?.[0]).toMatchObject({
      id: "evt-planning-reflow",
      reason: "Planning cells shifted to make room for new work.",
    });
  });

  it("refuses to merge blocked checkout until the resolution event is present", () => {
    const unresolved = dogWalkerMotionTimeline.filter(
      (event) => event.type !== "packet.unblocked",
    );
    expect(() =>
      reduceFactoryTimeline(dogWalkerMotionFixture, unresolved),
    ).toThrow("blocked child ticket-payments-checkout");
  });

  it("captures merge convergence from source child packets", () => {
    const state = reduceFactoryTimeline(
      dogWalkerMotionFixture,
      dogWalkerMotionTimeline,
    );

    expect(state.mergeConvergences).toEqual([
      {
        eventId: "evt-booking-merged",
        packetId: "merged-booking-mvp",
        childPacketIds: [
          "ticket-scheduling-calendar",
          "ticket-notifications-status",
          "ticket-payments-checkout",
        ],
        timestamp: "2026-06-04T15:20:00.000Z",
      },
    ]);
  });

  it("fails when an event references a missing packet", () => {
    expect(() =>
      reduceFactoryTimeline(dogWalkerMotionFixture, [
        {
          id: "evt-missing",
          type: "packet.created",
          packetId: "missing-packet",
          timestamp: "2026-06-04T15:00:00.000Z",
        },
      ]),
    ).toThrow("evt-missing references missing packet missing-packet");
  });

  it("fails when a timeline event source stage does not match current state", () => {
    expect(() =>
      reduceFactoryTimeline(dogWalkerMotionFixture, [
        {
          id: "evt-bad-stage",
          type: "packet.moved",
          packetId: "ticket-scheduling-calendar",
          fromStage: "planning",
          toStage: "testing",
          reason: "Invalid source stage should fail before render.",
          timestamp: "2026-06-04T15:00:00.000Z",
        },
      ]),
    ).toThrow(
      "evt-bad-stage expected ticket-scheduling-calendar in planning, found tickets",
    );
  });
});
