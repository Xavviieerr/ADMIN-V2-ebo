import { describe, expect, it } from "vitest";
import {
  buildCustomCreatePayload,
  buildCustomUpdatePayload,
  buildEntryCreatePayload,
  buildEntryUpdatePayload,
  buildSectionCreatePayload,
  buildSectionUpdatePayload,
  emptyCoreDraft,
  emptyEntryDraft,
  emptySectionDraft,
  hasPayloadKeys,
  type CustomCoreDraft,
} from "./payload";

function core(overrides: Partial<CustomCoreDraft> = {}): CustomCoreDraft {
  return {
    ...emptyCoreDraft(),
    title: "New Yam Festival",
    category: "festivals_and_celebrations",
    shortDescription: "A harvest celebration with dances.",
    ...overrides,
  };
}

function sectionWithEntry() {
  const section = emptySectionDraft();
  section.title = "  Origins ";
  const entry = emptyEntryDraft();
  entry.title = "  First harvest ";
  entry.content = "  Communities gather to thank the gods. ";
  entry.photos = [" https://img.example/1.jpg ", ""];
  section.entries = [entry];
  return section;
}

describe("buildCustomCreatePayload", () => {
  it("emits only whitelisted fields, trims values and keeps nested sections", () => {
    const payload = buildCustomCreatePayload(
      core({
        localTitle: "  Egharevba ",
        tags: [" yam ", ""],
        images: [],
        videoUrls: ["https://youtu.be/example"],
        isStillPracticed: "true",
        modernAdaptation: "",
      }),
      [sectionWithEntry()],
    );

    expect(payload).toMatchObject({
      title: "New Yam Festival",
      category: "festivals_and_celebrations",
      shortDescription: "A harvest celebration with dances.",
      localTitle: "Egharevba",
      tags: ["yam"],
      videoUrls: ["https://youtu.be/example"],
      isStillPracticed: true,
    });

    expect(payload).not.toHaveProperty("images");
    expect(payload).not.toHaveProperty("modernAdaptation");
    expect(payload).not.toHaveProperty("status");
    expect(payload).not.toHaveProperty("viewCount");

    expect(payload.sections).toEqual([
      {
        title: "Origins",
        entries: [
          {
            title: "First harvest",
            content: "Communities gather to thank the gods.",
            photos: ["https://img.example/1.jpg"],
          },
        ],
      },
    ]);
  });

  it("drops blank optional entry rows but keeps an empty section", () => {
    const section = emptySectionDraft();
    section.title = "Origins";
    section.entries = [emptyEntryDraft()];

    const payload = buildCustomCreatePayload(core(), [section]);

    expect(payload.sections).toEqual([{ title: "Origins", entries: [] }]);
  });

  it("omits an unspecified boolean rather than sending null", () => {
    const section = emptySectionDraft();
    section.title = "Origins";
    const payload = buildCustomCreatePayload(core(), [section]);

    expect(payload).not.toHaveProperty("isStillPracticed");
    expect(payload).not.toHaveProperty("modernAdaptation");
  });
});

describe("buildCustomUpdatePayload", () => {
  it("returns an empty object when nothing changed", () => {
    const initial = core({
      tags: ["yam"],
      images: ["https://img.example/1.jpg"],
      videoUrls: ["https://youtu.be/example"],
    });

    expect(buildCustomUpdatePayload(initial, { ...initial })).toEqual({});
    expect(hasPayloadKeys(buildCustomUpdatePayload(initial, { ...initial }))).toBe(false);
  });

  it("sends only changed keys, including clearing arrays and booleans", () => {
    const initial = core({
      localTitle: "",
      tags: ["yam"],
      images: ["https://img.example/1.jpg"],
      videoUrls: ["https://youtu.be/example"],
      isStillPracticed: "true",
    });

    const payload = buildCustomUpdatePayload(initial, {
      ...initial,
      title: "New Yam Festival 2026",
      localTitle: "Ihue",
      tags: ["yam", "harvest"],
      images: [],
      isStillPracticed: "",
    });

    expect(payload).toEqual({
      title: "New Yam Festival 2026",
      localTitle: "Ihue",
      tags: ["yam", "harvest"],
      images: [],
      isStillPracticed: null,
    });
    expect(payload).not.toHaveProperty("sections");
  });

  it("sends an empty string when an optional text field is cleared", () => {
    const initial = core({ region: "Delta State" });
    const payload = buildCustomUpdatePayload(initial, { ...initial, region: "" });

    expect(payload).toEqual({ region: "" });
  });
});

describe("section and entry payload builders", () => {
  it("omits a blank section overview on create", () => {
    expect(
      buildSectionCreatePayload({ title: "  Origins ", overview: "   " }),
    ).toEqual({ title: "Origins" });
  });

  it("emits only changed section fields", () => {
    expect(
      buildSectionUpdatePayload(
        { title: "Origins", overview: "Old" },
        { title: "Origins", overview: "New" },
      ),
    ).toEqual({ overview: "New" });
  });

  it("omits empty entry photos on create", () => {
    expect(
      buildEntryCreatePayload({
        title: "First harvest",
        content: "Communities gather to thank the gods.",
        photos: [],
      }),
    ).toEqual({
      title: "First harvest",
      content: "Communities gather to thank the gods.",
    });
  });

  it("can clear entry photos on update", () => {
    expect(
      buildEntryUpdatePayload(
        {
          title: "First harvest",
          content: "Communities gather to thank the gods.",
          photos: ["https://img.example/1.jpg"],
        },
        {
          title: "First harvest",
          content: "Communities gather to thank the gods.",
          photos: [],
        },
      ),
    ).toEqual({ photos: [] });
  });
});
