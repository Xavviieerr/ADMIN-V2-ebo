import { describe, expect, it } from "vitest";
import { getSequentialStageAccess } from "./sequential-steps";

const STAGES = ["details", "media", "sections", "preview"] as const;

describe("getSequentialStageAccess", () => {
  it("keeps every stage accessible while earlier stages are ready", () => {
    const access = getSequentialStageAccess(STAGES, () => true);

    expect(access.firstIncomplete).toBeNull();
    expect(access.lockedStages.size).toBe(0);
    expect(access.resolve("preview")).toBe("preview");
  });

  it("locks stages after the first incomplete one", () => {
    const access = getSequentialStageAccess(
      STAGES,
      (stage) => stage !== "sections",
    );

    expect(access.firstIncomplete).toBe("sections");
    expect(access.isLocked("details")).toBe(false);
    expect(access.isLocked("media")).toBe(false);
    expect(access.isLocked("sections")).toBe(false);
    expect(access.isLocked("preview")).toBe(true);
  });

  it("resolves a locked requested stage to the first incomplete stage", () => {
    const access = getSequentialStageAccess(
      STAGES,
      (stage) => stage === "details",
    );

    expect(access.resolve("preview")).toBe("media");
    expect(access.resolve("sections")).toBe("media");
    expect(access.resolve("details")).toBe("details");
    expect(access.resolve("media")).toBe("media");
  });
});
