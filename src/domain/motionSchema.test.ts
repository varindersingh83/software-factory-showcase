import { describe, expect, it } from "vitest";
import { motionEventSchema, parseMotionTimeline } from "./motionSchema";

describe("motionEventSchema", () => {
  it("parses a valid motion timeline", () => {
    expect(() =>
      parseMotionTimeline([
        {
          id: "evt-created",
          type: "packet.created",
          packetId: "idea-dogwalker",
          reason: "User entered the idea.",
          timestamp: "2026-06-04T15:00:00.000Z",
        },
      ]),
    ).not.toThrow();
  });

  it("rejects an unknown event type", () => {
    const result = motionEventSchema.safeParse({
      id: "evt-bad",
      type: "packet.teleported",
      packetId: "idea-dogwalker",
      timestamp: "2026-06-04T15:00:00.000Z",
    });

    expect(result.success).toBe(false);
  });

  it("requires split events to name child packets", () => {
    const result = motionEventSchema.safeParse({
      id: "evt-split",
      type: "packet.split",
      packetId: "idea-dogwalker",
      timestamp: "2026-06-04T15:02:00.000Z",
    });

    expect(result.success).toBe(false);
    expect(
      result.error?.issues.some((issue) =>
        issue.path.includes("childPacketIds"),
      ),
    ).toBe(true);
  });

  it("requires failed events to include source, destination, and reason", () => {
    const result = motionEventSchema.safeParse({
      id: "evt-failed",
      type: "packet.failed",
      packetId: "ticket-payments-checkout",
      timestamp: "2026-06-04T15:10:00.000Z",
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path.join("."))).toEqual(
      expect.arrayContaining(["fromStage", "toStage", "reason"]),
    );
  });
});
