import { describe, expect, it } from "vitest";
import {
  buildCharacterCreatePayload,
  buildCharacterUpdatePayload,
  buildFolktaleCreatePayload,
  buildFolktaleUpdatePayload,
  buildGlossaryCreatePayload,
  buildGlossaryUpdatePayload,
  buildIllustrationCreatePayload,
  buildIllustrationUpdatePayload,
  coreDraftFromDetail,
  emptyCharacterDraft,
  emptyCoreDraft,
  emptyGlossaryDraft,
  emptyIllustrationDraft,
  hasPayloadKeys,
  type CharacterFields,
  type CharacterDraft,
  type FolktaleCoreDraft,
  type GlossaryDraft,
  type GlossaryFields,
  type IllustrationDraft,
  type IllustrationFields,
} from "./payload";
import type { FolktaleDetail } from "./types";

function core(overrides: Partial<FolktaleCoreDraft> = {}): FolktaleCoreDraft {
  return {
    ...emptyCoreDraft(),
    title: " The Clever Rabbit ",
    summary: " A rabbit tricks a hungry lion. ",
    body: " Once upon a time a rabbit met a lion. ",
    type: "animal_fable",
    ...overrides,
  };
}

function illustrationDraft(overrides: Partial<IllustrationDraft> = {}) {
  const draft = emptyIllustrationDraft();
  return { ...draft, ...overrides };
}

function characterDraft(overrides: Partial<CharacterDraft> = {}) {
  const draft = emptyCharacterDraft();
  return { ...draft, ...overrides };
}

function glossaryDraft(overrides: Partial<GlossaryDraft> = {}) {
  const draft = emptyGlossaryDraft();
  return { ...draft, ...overrides };
}

function detail(overrides: Partial<FolktaleDetail> = {}): FolktaleDetail {
  return {
    id: "d5c0d192-c858-448a-b139-ead5459e7538",
    title: "The Clever Rabbit",
    summary: "A rabbit tricks a hungry lion.",
    type: "animal_fable",
    body: "Once upon a time a rabbit met a lion.",
    readingTimeMinutes: 2,
    viewCount: 0,
    playCount: 0,
    status: "draft",
    submittedById: null,
    approvedById: null,
    approvedAt: null,
    rejectedById: null,
    rejectionReason: null,
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
    rowVersion: 1,
    localTitle: null,
    coverImage: null,
    moral: null,
    region: null,
    tags: [],
    storytellerName: null,
    storytellerBio: null,
    sourceNote: null,
    collectedYear: null,
    audioUrl: null,
    audioDurationSeconds: null,
    narratorName: null,
    narratorBio: null,
    narratorImage: null,
    illustrations: [],
    characters: [],
    glossary: [],
    translations: [],
    ...overrides,
  } as FolktaleDetail;
}

describe("buildFolktaleCreatePayload", () => {
  it("trims values and whitelists optional fields", () => {
    const payload = buildFolktaleCreatePayload(
      core({
        localTitle: "  Egharevba ",
        region: "  Ughelli South ",
        sourceNote: "  Told by a grandmother ",
        collectedYear: " 2022 ",
        coverImage: " https://img.example/cover.jpg ",
        audioUrl: " https://audio.example/tale.mp3 ",
        audioDurationSeconds: " 245 ",
        storytellerName: "  Madam Ejiro ",
        narratorName: "  Oghenekaro ",
        tags: [" rabbit ", "", "lion"],
      }),
      [],
      [],
      [],
    );

    expect(payload).toMatchObject({
      title: "The Clever Rabbit",
      summary: "A rabbit tricks a hungry lion.",
      body: "Once upon a time a rabbit met a lion.",
      type: "animal_fable",
      localTitle: "Egharevba",
      region: "Ughelli South",
      sourceNote: "Told by a grandmother",
      collectedYear: "2022",
      coverImage: "https://img.example/cover.jpg",
      audioUrl: "https://audio.example/tale.mp3",
      audioDurationSeconds: 245,
      storytellerName: "Madam Ejiro",
      narratorName: "Oghenekaro",
      tags: ["rabbit", "lion"],
    });
  });

  it("omits empty optional fields instead of sending blank strings", () => {
    const payload = buildFolktaleCreatePayload(core(), [], [], []);

    expect(payload).not.toHaveProperty("localTitle");
    expect(payload).not.toHaveProperty("moral");
    expect(payload).not.toHaveProperty("region");
    expect(payload).not.toHaveProperty("coverImage");
    expect(payload).not.toHaveProperty("audioUrl");
    expect(payload).not.toHaveProperty("audioDurationSeconds");
    expect(payload).not.toHaveProperty("storytellerName");
    expect(payload).not.toHaveProperty("narratorName");
  });

  it("does not send narrator media while persistence is disabled", () => {
    const payload = buildFolktaleCreatePayload(
      core({ narratorBio: "Voice actor", narratorImage: "https://img/x.jpg" }),
      [],
      [],
      [],
    );

    expect(payload).not.toHaveProperty("narratorBio");
    expect(payload).not.toHaveProperty("narratorImage");
  });

  it("maps nested drafts, skipping untouched rows and reordering", () => {
    const payload = buildFolktaleCreatePayload(
      core(),
      [
        illustrationDraft({
          anchorKey: "rabbit-at-the-well",
          imageUrl: " https://img/rabbit.jpg ",
          altText: " A rabbit by a well ",
          caption: " The well ",
          illustrator: " Ejiro ",
        }),
        illustrationDraft(),
      ],
      [
        characterDraft({
          name: " Rabbit ",
          localName: " Ikpan ",
          role: "protagonist",
          description: " Clever ",
          image: " https://img/rabbit.jpg ",
        }),
        characterDraft(),
      ],
      [
        glossaryDraft({
          term: " Ogbanje ",
          pronunciation: " oh-gbahn-jay ",
          linkedWordId: "3f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8",
          linkedWordLabel: "ogbanje — spirit child",
        }),
        glossaryDraft(),
      ],
    );

    expect(payload.illustrations).toEqual([
      {
        anchorKey: "rabbit-at-the-well",
        imageUrl: "https://img/rabbit.jpg",
        altText: "A rabbit by a well",
        caption: "The well",
        illustrator: "Ejiro",
        order: 1,
      },
    ]);
    expect(payload.characters).toEqual([
      {
        name: "Rabbit",
        role: "protagonist",
        localName: "Ikpan",
        description: "Clever",
        image: "https://img/rabbit.jpg",
        order: 1,
        translations: [],
      },
    ]);
    expect(payload.glossary).toEqual([
      {
        term: "Ogbanje",
        pronunciation: "oh-gbahn-jay",
        linkedWordId: "3f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8",
        order: 1,
      },
    ]);
  });

  it("never sends status, counters or client-only keys", () => {
    const payload = buildFolktaleCreatePayload(
      core(),
      [illustrationDraft({ imageUrl: "https://img/1.jpg" })],
      [characterDraft({ name: "Rabbit", role: "protagonist" })],
      [glossaryDraft({
        term: "Ogbanje",
        pronunciation: "oh-gbahn-jay",
        linkedWordId: "3f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8",
      })],
    );

    expect(payload).not.toHaveProperty("status");
    expect(payload).not.toHaveProperty("viewCount");
    expect(payload).not.toHaveProperty("playCount");
    expect(payload.illustrations?.[0]).not.toHaveProperty("key");
    expect(payload.characters?.[0]).not.toHaveProperty("key");
    expect(payload.glossary?.[0]).not.toHaveProperty("key");
  });
});

describe("buildFolktaleUpdatePayload", () => {
  it("emits nothing when the draft is unchanged", () => {
    const initial = core({ moral: "Be kind", region: "Ughelli" });
    expect(buildFolktaleUpdatePayload(initial, { ...initial })).toEqual({});
  });

  it("emits only the changed keys", () => {
    const initial = core({ moral: "Be kind", region: "Ughelli" });
    const payload = buildFolktaleUpdatePayload(initial, {
      ...initial,
      title: " The Clever Rabbit and the Lion ",
      region: "Ughelli South",
    });

    expect(payload).toEqual({
      title: "The Clever Rabbit and the Lion",
      region: "Ughelli South",
    });
  });

  it("sends empty strings so an admin can clear optional fields", () => {
    const initial = core({ moral: "Be kind", region: "Ughelli" });
    const payload = buildFolktaleUpdatePayload(initial, {
      ...initial,
      moral: "",
      region: "   ",
    });

    expect(payload.moral).toBe("");
    expect(payload.region).toBe("");
  });

  it("sends null when the audio duration is cleared", () => {
    const initial = core({ audioDurationSeconds: "245" });
    const payload = buildFolktaleUpdatePayload(initial, {
      ...initial,
      audioDurationSeconds: "",
    });

    expect(payload.audioDurationSeconds).toBeNull();
  });

  it("updates tags only when the normalised list changes", () => {
    const initial = core({ tags: ["rabbit", "lion"] });
    expect(
      buildFolktaleUpdatePayload(initial, { ...initial, tags: [" rabbit ", "lion"] }),
    ).toEqual({});

    expect(
      buildFolktaleUpdatePayload(initial, { ...initial, tags: ["rabbit"] }),
    ).toEqual({ tags: ["rabbit"] });
  });

  it("does not send narrator media while persistence is disabled", () => {
    const initial = core();
    const payload = buildFolktaleUpdatePayload(initial, {
      ...initial,
      narratorBio: "New bio",
      narratorImage: "https://img/x.jpg",
    });

    expect(payload).not.toHaveProperty("narratorBio");
    expect(payload).not.toHaveProperty("narratorImage");
  });
});

describe("illustration payloads", () => {
  const fields: IllustrationFields = {
    anchorKey: "rabbit-at-the-well",
    imageUrl: "https://img/rabbit.jpg",
    altText: "A rabbit by a well",
    caption: "The well",
    illustrator: "Ejiro",
  };

  it("creates with whitespace trimmed and order applied", () => {
    expect(
      buildIllustrationCreatePayload(
        { ...fields, anchorKey: "  rabbit-at-the-well  ", imageUrl: " https://img/rabbit.jpg " },
        3,
      ),
    ).toEqual({ ...fields, order: 3 });
  });

  it("omits blank optional fields on create", () => {
    expect(
      buildIllustrationCreatePayload({
        anchorKey: "",
        imageUrl: "https://img/1.jpg",
        altText: "  ",
        caption: "",
        illustrator: "",
      }),
    ).toEqual({ imageUrl: "https://img/1.jpg" });
  });

  it("sends only changed fields on update, including cleared ones", () => {
    expect(
      buildIllustrationUpdatePayload(fields, {
        ...fields,
        caption: "",
        altText: "Rabbit beside the well",
      }),
    ).toEqual({ altText: "Rabbit beside the well", caption: "" });
  });
});

describe("character payloads", () => {
  const fields: CharacterFields = {
    name: "Rabbit",
    localName: "Ikpan",
    role: "protagonist",
    description: "Clever and kind",
    image: "https://img/rabbit.jpg",
  };

  it("creates with a required role, order and empty translations", () => {
    expect(buildCharacterCreatePayload({ ...fields, name: " Rabbit " }, 2)).toEqual({
      name: "Rabbit",
      localName: "Ikpan",
      role: "protagonist",
      description: "Clever and kind",
      image: "https://img/rabbit.jpg",
      order: 2,
      translations: [],
    });
  });

  it("omits blank optional fields on create", () => {
    expect(
      buildCharacterCreatePayload({
        name: "Lion",
        localName: "",
        role: "antagonist",
        description: " ",
        image: "",
      }),
    ).toEqual({ name: "Lion", role: "antagonist", translations: [] });
  });

  it("sends only changed fields on update", () => {
    expect(
      buildCharacterUpdatePayload(fields, { ...fields, role: "supporting" }),
    ).toEqual({ role: "supporting" });
  });
});

describe("glossary payloads", () => {
  const fields: GlossaryFields = {
    term: "Ogbanje",
    pronunciation: "oh-gbahn-jay",
    linkedWordId: "3f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8",
    linkedWordLabel: "ogbanje — spirit child",
  };

  it("sends the dictionary UUID as linkedWordId", () => {
    expect(buildGlossaryCreatePayload(fields, 1)).toEqual({
      term: "Ogbanje",
      pronunciation: "oh-gbahn-jay",
      linkedWordId: "3f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8",
      order: 1,
    });
  });

  it("always includes the required pronunciation and link", () => {
    expect(
      buildGlossaryCreatePayload({ ...fields, term: " Ogbanje " }),
    ).toEqual({
      term: "Ogbanje",
      pronunciation: "oh-gbahn-jay",
      linkedWordId: "3f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8",
    });
  });

  it("sends a new linked word when it changes", () => {
    expect(
      buildGlossaryUpdatePayload(fields, {
        ...fields,
        linkedWordId: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
      }),
    ).toEqual({ linkedWordId: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d" });
  });

  it("does not send the display label", () => {
    expect(
      buildGlossaryCreatePayload({ ...fields, linkedWordLabel: "changed" }),
    ).not.toHaveProperty("linkedWordLabel");
  });
});

describe("coreDraftFromDetail", () => {
  it("converts nullable API values into editable strings", () => {
    const draft = coreDraftFromDetail(
      detail({ audioDurationSeconds: 245, tags: ["lion"] }),
    );

    expect(draft.audioDurationSeconds).toBe("245");
    expect(draft.localTitle).toBe("");
    expect(draft.coverImage).toBe("");
    expect(draft.narratorBio).toBe("");
    expect(draft.tags).toEqual(["lion"]);
  });

  it("leaves the audio duration empty when the API value is null", () => {
    expect(
      coreDraftFromDetail(detail({ audioDurationSeconds: null }))
        .audioDurationSeconds,
    ).toBe("");
  });
});

describe("hasPayloadKeys", () => {
  it("detects whether a partial payload carries a change", () => {
    expect(hasPayloadKeys({})).toBe(false);
    expect(hasPayloadKeys({ title: "x" })).toBe(true);
  });
});
