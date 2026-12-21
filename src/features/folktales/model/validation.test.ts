import { describe, expect, it } from "vitest";
import {
  describeAnchorIssues,
  extractAnchors,
  findAnchorIssues,
  hasAnchorIssues,
  insertIllustrationAnchor,
  isFolktaleUuid,
  isFolktaleImageTooLarge,
  isValidHttpUrl,
  removeIllustrationAnchor,
  FOLKTALE_IMAGE_MAX_BYTES,
  validateAnchorKey,
  validateAudioDuration,
  validateAudioUrl,
  validateCharacter,
  validateCollectedYear,
  validateFolktaleCore,
  validateFolktaleIdentity,
  validateFolktaleMedia,
  validateGlossaryTerm,
  validateIllustration,
  validateReason,
  validateStoryBody,
} from "./validation";

const VALID_BODY =
  "Once upon a time a rabbit met a hungry lion by the well and made a bargain.";

describe("isFolktaleImageTooLarge", () => {
  it("accepts images up to 500KB and rejects anything larger", () => {
    expect(FOLKTALE_IMAGE_MAX_BYTES).toBe(500 * 1024);
    expect(isFolktaleImageTooLarge({ size: FOLKTALE_IMAGE_MAX_BYTES })).toBe(
      false,
    );
    expect(
      isFolktaleImageTooLarge({ size: FOLKTALE_IMAGE_MAX_BYTES + 1 }),
    ).toBe(true);
  });
});

describe("validateFolktaleCore", () => {
  it("accepts a complete core", () => {
    expect(
      validateFolktaleCore({
        title: "The Clever Rabbit",
        summary: "A rabbit tricks a hungry lion.",
        type: "animal_fable",
        collectedYear: "2022",
        audioUrl: "https://audio.example/tale.mp3",
        audioDurationSeconds: "245",
      }),
    ).toEqual({});
  });

  it("requires a title of at least two characters", () => {
    expect(validateFolktaleCore({}).title).toBe(
      "folktales.validation.titleRequired",
    );
    expect(validateFolktaleCore({ title: "   " }).title).toBe(
      "folktales.validation.titleRequired",
    );
    expect(validateFolktaleCore({ title: "A" }).title).toBe(
      "folktales.validation.titleMin",
    );
  });

  it("enforces the summary length window", () => {
    expect(validateFolktaleCore({}).summary).toBe(
      "folktales.validation.summaryRequired",
    );
    expect(validateFolktaleCore({ summary: "short" }).summary).toBe(
      "folktales.validation.summaryMin",
    );
    expect(
      validateFolktaleCore({ summary: "x".repeat(501) }).summary,
    ).toBe("folktales.validation.summaryMax");
  });

  it("requires a known type", () => {
    expect(validateFolktaleCore({}).type).toBe(
      "folktales.validation.typeRequired",
    );
    expect(validateFolktaleCore({ type: "space_opera" }).type).toBe(
      "folktales.validation.typeRequired",
    );
  });

  it("accepts only four-digit collected years", () => {
    expect(
      validateFolktaleCore({ collectedYear: "22" }).collectedYear,
    ).toBe("folktales.validation.collectedYearInvalid");
    expect(
      validateFolktaleCore({ collectedYear: "20222" }).collectedYear,
    ).toBe("folktales.validation.collectedYearInvalid");
    expect(validateFolktaleCore({ collectedYear: "" }).collectedYear).toBe(
      undefined,
    );
  });

  it("validates audio URL and duration", () => {
    expect(
      validateFolktaleCore({ audioUrl: "not-a-url" }).audioUrl,
    ).toBe("folktales.validation.audioUrlInvalid");
    expect(
      validateFolktaleCore({ audioDurationSeconds: "12.5" })
        .audioDurationSeconds,
    ).toBe("folktales.validation.audioDurationInvalid");
    expect(
      validateFolktaleCore({ audioDurationSeconds: "-1" })
        .audioDurationSeconds,
    ).toBe("folktales.validation.audioDurationInvalid");
    expect(
      validateFolktaleCore({ audioDurationSeconds: "" }).audioDurationSeconds,
    ).toBe(undefined);
  });
});

describe("validateFolktaleIdentity and validateFolktaleMedia", () => {
  it("keeps identity errors separate from audio errors", () => {
    const identity = validateFolktaleIdentity({
      title: "The Clever Rabbit",
      summary: "A rabbit tricks a hungry lion.",
      type: "animal_fable",
      audioUrl: "not-a-url",
    });

    expect(identity).toEqual({});
  });

  it("keeps audio errors separate from identity errors", () => {
    const media = validateFolktaleMedia({
      audioUrl: "not-a-url",
      audioDurationSeconds: "12.5",
    });

    expect(media.audioUrl).toBe("folktales.validation.audioUrlInvalid");
    expect(media.audioDurationSeconds).toBe(
      "folktales.validation.audioDurationInvalid",
    );
    expect(media.title).toBe(undefined);
  });

  it("combines both groups in validateFolktaleCore", () => {
    const errors = validateFolktaleCore({ audioUrl: "not-a-url" });

    expect(errors.title).toBe("folktales.validation.titleRequired");
    expect(errors.audioUrl).toBe("folktales.validation.audioUrlInvalid");
  });
});

describe("story and moderation validation", () => {
  it("requires a body of at least 50 characters", () => {
    expect(validateStoryBody("")).toBe("folktales.validation.bodyRequired");
    expect(validateStoryBody("   ")).toBe("folktales.validation.bodyRequired");
    expect(validateStoryBody("Too short")).toBe(
      "folktales.validation.bodyMin",
    );
    expect(validateStoryBody(VALID_BODY)).toBeNull();
  });

  it("requires a rejection reason", () => {
    expect(validateReason("")).toBe("folktales.validation.reasonRequired");
    expect(validateReason("   ")).toBe("folktales.validation.reasonRequired");
    expect(validateReason("Add the missing ending")).toBeNull();
  });
});

describe("nested validation", () => {
  it("validates anchor keys", () => {
    expect(validateAnchorKey("")).toBeNull();
    expect(validateAnchorKey("rabbit-at-the-well")).toBeNull();
    expect(validateAnchorKey("rabbit-2")).toBeNull();
    expect(validateAnchorKey("rabbit_2")).toBe(
      "folktales.validation.anchorInvalid",
    );
    expect(validateAnchorKey("Rabbit At The Well")).toBe(
      "folktales.validation.anchorInvalid",
    );
  });

  it("requires an image and validates the anchor on illustrations", () => {
    expect(validateIllustration({})).toBe(
      "folktales.validation.illustrationImageRequired",
    );
    expect(
      validateIllustration({ imageUrl: "https://img/1.jpg", anchorKey: "Bad Key" }),
    ).toBe("folktales.validation.anchorInvalid");
    expect(
      validateIllustration({ imageUrl: "https://img/1.jpg", anchorKey: "good-key" }),
    ).toBeNull();
  });

  it("requires a character name and known role", () => {
    expect(validateCharacter("", "protagonist")).toBe(
      "folktales.validation.characterNameRequired",
    );
    expect(validateCharacter("Rabbit", "")).toBe(
      "folktales.validation.characterRoleRequired",
    );
    expect(validateCharacter("Rabbit", "hero")).toBe(
      "folktales.validation.characterRoleRequired",
    );
    expect(validateCharacter("Rabbit", "protagonist")).toBeNull();
  });

  it("requires a glossary term", () => {
    expect(validateGlossaryTerm("")).toBe(
      "folktales.validation.glossaryTermRequired",
    );
    expect(validateGlossaryTerm("  ")).toBe(
      "folktales.validation.glossaryTermRequired",
    );
    expect(validateGlossaryTerm("Ogbanje")).toBeNull();
  });

  it("requires a pronunciation and a real dictionary UUID", () => {
    const base = {
      term: "Ogbanje",
      pronunciation: "oh-gbahn-jay",
      linkedWordId: "3f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8",
    };
    expect(validateGlossaryTerm(base)).toBeNull();
    expect(validateGlossaryTerm({ ...base, pronunciation: "" })).toBe(
      "folktales.validation.glossaryPronunciationRequired",
    );
    expect(validateGlossaryTerm({ ...base, linkedWordId: "" })).toBe(
      "folktales.validation.glossaryWordRequired",
    );
    expect(validateGlossaryTerm({ ...base, linkedWordId: "A spirit child" })).toBe(
      "folktales.validation.glossaryWordInvalid",
    );
  });
});

describe("URL and duration helpers", () => {
  it("accepts blank and http(s) URLs only", () => {
    expect(isValidHttpUrl("")).toBe(true);
    expect(isValidHttpUrl("https://example.com/a.mp3")).toBe(true);
    expect(isValidHttpUrl("http://example.com/a.mp3")).toBe(true);
    expect(isValidHttpUrl("ftp://example.com/a.mp3")).toBe(false);
    expect(isValidHttpUrl("example.com")).toBe(false);
    expect(validateAudioUrl("")).toBeNull();
    expect(validateAudioUrl("javascript:alert(1)")).toBe(
      "folktales.validation.audioUrlInvalid",
    );
  });

  it("accepts only non-negative whole-second durations", () => {
    expect(validateAudioDuration(undefined)).toBeNull();
    expect(validateAudioDuration("")).toBeNull();
    expect(validateAudioDuration(0)).toBeNull();
    expect(validateAudioDuration("245")).toBeNull();
    expect(validateAudioDuration("12.5")).toBe(
      "folktales.validation.audioDurationInvalid",
    );
    expect(validateAudioDuration(-1)).toBe(
      "folktales.validation.audioDurationInvalid",
    );
    expect(validateAudioDuration("abc")).toBe(
      "folktales.validation.audioDurationInvalid",
    );
  });

  it("accepts only four-digit collected years", () => {
    expect(validateCollectedYear("")).toBeNull();
    expect(validateCollectedYear("2022")).toBeNull();
    expect(validateCollectedYear("22")).toBe(
      "folktales.validation.collectedYearInvalid",
    );
  });
});

describe("anchor extraction", () => {
  it("returns markers in reading order and trims them", () => {
    expect(
      extractAnchors("Start {{ first }} middle {{second}} end {{ third }}"),
    ).toEqual(["first", "second", "third"]);
  });

  it("ignores empty and malformed markers", () => {
    expect(extractAnchors("{{ }} {{}} {single} {{ok}}")).toEqual(["ok"]);
    expect(extractAnchors("no markers here")).toEqual([]);
  });

  it("resets its global regex between calls", () => {
    expect(extractAnchors("{{one}}")).toEqual(["one"]);
    expect(extractAnchors("{{two}}")).toEqual(["two"]);
  });
});

describe("insertIllustrationAnchor", () => {
  it("inserts at the caret on its own line", () => {
    const body = "First line.\nSecond line.";
    const result = insertIllustrationAnchor(body, "illustration-1", 12);
    expect(extractAnchors(result)).toEqual(["illustration-1"]);
    expect(result.split("\n")).toContain("{{illustration-1}}");
  });

  it("does not insert the same anchor twice", () => {
    const body = "Text\n{{illustration-1}}\nMore";
    expect(insertIllustrationAnchor(body, "illustration-1")).toBe(body);
  });

  it("removes a marker and tidies blank lines", () => {
    const body = "First.\n\n{{illustration-1}}\n\nSecond.";
    expect(removeIllustrationAnchor(body, "illustration-1")).toBe(
      "First.\n\nSecond.",
    );
  });
});

describe("isFolktaleUuid", () => {
  it("accepts UUIDs and rejects free text", () => {
    expect(isFolktaleUuid("3f1a2b3c-4d5e-6f70-8192-a3b4c5d6e7f8")).toBe(true);
    expect(isFolktaleUuid("A spirit child")).toBe(false);
    expect(isFolktaleUuid("")).toBe(false);
    expect(isFolktaleUuid(null)).toBe(false);
  });
});

describe("findAnchorIssues", () => {
  it("reports no issues when markers and illustrations match", () => {
    const issues = findAnchorIssues("Text {{rabbit}} and {{lion}}", [
      "rabbit",
      "lion",
    ]);

    expect(issues).toEqual({
      missingInIllustrations: [],
      missingInBody: [],
      duplicates: [],
      invalid: [],
    });
    expect(hasAnchorIssues(issues)).toBe(false);
  });

  it("reports markers without illustrations and vice versa", () => {
    const issues = findAnchorIssues("Text {{rabbit}} and {{well}}", [
      "rabbit",
      "lion",
    ]);

    expect(issues.missingInIllustrations).toEqual(["well"]);
    expect(issues.missingInBody).toEqual(["lion"]);
    expect(hasAnchorIssues(issues)).toBe(true);
  });

  it("reports duplicate illustrations and invalid anchors", () => {
    const issues = findAnchorIssues("Text {{Bad Key}}", [
      "Bad Key",
      "Bad Key",
    ]);

    expect(issues.duplicates).toEqual(["Bad Key"]);
    expect(issues.invalid).toEqual(["Bad Key"]);
  });

  it("ignores blank illustration anchors", () => {
    const issues = findAnchorIssues("Text {{rabbit}}", ["rabbit", "", null]);

    expect(issues.missingInBody).toEqual([]);
    expect(hasAnchorIssues(issues)).toBe(false);
  });
});

describe("describeAnchorIssues", () => {
  const translate = (key: string) => {
    const map: Record<string, string> = {
      "folktales.validation.anchorInvalid": "Invalid anchors",
      "folktales.validation.anchorDuplicate": "Duplicate anchors",
      "folktales.validation.anchorMissingInIllustrations": "Missing illustrations",
      "folktales.validation.anchorMissingInBody": "Missing markers",
    };
    return map[key] ?? key;
  };

  it("returns an empty string when everything matches", () => {
    expect(
      describeAnchorIssues(
        {
          missingInIllustrations: [],
          missingInBody: [],
          duplicates: [],
          invalid: [],
        },
        translate,
      ),
    ).toBe("");
  });

  it("joins every issue with translated labels", () => {
    const message = describeAnchorIssues(
      {
        missingInIllustrations: ["well"],
        missingInBody: ["lion"],
        duplicates: ["rabbit"],
        invalid: ["Bad Key"],
      },
      translate,
    );

    expect(message).toContain("Invalid anchors: Bad Key");
    expect(message).toContain("Duplicate anchors: rabbit");
    expect(message).toContain("Missing illustrations: well");
    expect(message).toContain("Missing markers: lion");
  });
});
