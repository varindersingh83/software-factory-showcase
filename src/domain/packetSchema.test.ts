import { describe, expect, it } from "vitest";
import { demoFactoryFixture } from "../data/demoFactoryFixture";
import { factoryFixtureSchema, parseFactoryFixture } from "./packetSchema";

function fixtureClone() {
  return structuredClone(demoFactoryFixture);
}

describe("factoryFixtureSchema", () => {
  it("parses the demo factory fixture", () => {
    expect(() => parseFactoryFixture(demoFactoryFixture)).not.toThrow();
  });

  it("rejects an unknown packet stage", () => {
    const fixture = fixtureClone();
    fixture.packets[0].stage = "qa" as never;

    const result = factoryFixtureSchema.safeParse(fixture);

    expect(result.success).toBe(false);
    expect(
      result.error?.issues.some((issue) => issue.path.includes("stage")),
    ).toBe(true);
  });

  it("rejects a branch-owned packet without a branch name", () => {
    const fixture = fixtureClone();
    delete fixture.packets.find((packet) => packet.id === "tkt-auth-2fa")
      ?.branchName;

    const result = factoryFixtureSchema.safeParse(fixture);

    expect(result.success).toBe(false);
    expect(
      result.error?.issues.some((issue) => issue.path.includes("branchName")),
    ).toBe(true);
  });

  it("rejects dependencies that do not point to existing packets", () => {
    const fixture = fixtureClone();
    fixture.packets[1].dependencies = ["missing-packet"];

    const result = factoryFixtureSchema.safeParse(fixture);

    expect(result.success).toBe(false);
    expect(
      result.error?.issues.some((issue) =>
        issue.message.includes("Dependency packet does not exist"),
      ),
    ).toBe(true);
  });

  it("rejects duplicate packet ids", () => {
    const fixture = fixtureClone();
    fixture.packets[1].id = fixture.packets[0].id;

    const result = factoryFixtureSchema.safeParse(fixture);

    expect(result.success).toBe(false);
    expect(
      result.error?.issues.some((issue) =>
        issue.message.includes("Duplicate packet id"),
      ),
    ).toBe(true);
  });
});
