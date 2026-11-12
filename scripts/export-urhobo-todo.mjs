// Generates the Urhobo translation worklist for Folktales and Contributors.
//
// Run: node scripts/export-urhobo-todo.mjs
// Output: docs/i18n-urhobo-todo.csv (UTF-8 with BOM so Excel keeps diacritics).
//
// A row is included when the Urhobo value is missing or still identical to the
// English one. Fill the `urhobo` column and the values can be merged straight
// back into src/locales/urh/common.json.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const en = JSON.parse(
  fs.readFileSync(path.join(root, "src/locales/en/common.json"), "utf8"),
);
const urh = JSON.parse(
  fs.readFileSync(path.join(root, "src/locales/urh/common.json"), "utf8"),
);

function flatten(object, prefix = "") {
  return Object.entries(object).flatMap(([key, value]) => {
    const full = prefix ? `${prefix}.${key}` : key;
    return value && typeof value === "object" && !Array.isArray(value)
      ? flatten(value, full)
      : [[full, value]];
  });
}

const enFlat = new Map(flatten(en));
const urhFlat = new Map(flatten(urh));

/** Which screen a key belongs to, for the translator's context. */
function screenFor(key) {
  if (key.startsWith("folktales.detail.")) return "Folktale detail";
  if (key.startsWith("folktales.actions.")) return "Folktale detail / moderation";
  if (key.startsWith("folktales.form.")) return "Folktale create/edit";
  if (key.startsWith("folktales.stages.")) return "Folktale create wizard";
  if (key.startsWith("folktales.types.")) return "Folktale type picker";
  if (key.startsWith("folktales.validation.")) return "Validation messages";
  if (key.startsWith("folktales.roles.")) return "Character roles";
  if (key.startsWith("folktales.stats.")) return "Folktales list";
  if (key.startsWith("folktales.statuses.")) return "Folktale statuses";
  if (key.startsWith("folktales.")) return "Folktales list";
  if (key.startsWith("messages.")) return "Contributors";
  if (key.startsWith("common.")) return "Shared (used on contributor screens)";
  if (/contributor|scope/i.test(key)) return "Contributors";
  return "Shared";
}

/**
 * Keys the contributor screens already reference through `t()` or
 * `LocaleWrapper`, together with the English fallback written at the call
 * site. Many of those keys do not exist in `en/common.json` yet — the screen
 * still renders the fallback — so the fallback is what a translator sees.
 */
function stringsUsedIn(dir) {
  const used = new Map();
  const walk = (current) =>
    fs.readdirSync(current, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory()
        ? walk(path.join(current, entry.name))
        : [path.join(current, entry.name)],
    );

  for (const file of walk(path.join(root, dir))) {
    if (!/\.tsx?$/.test(file)) continue;
    const source = fs.readFileSync(file, "utf8");
    for (const match of source.matchAll(
      /\bt\(\s*["'`]([a-zA-Z0-9_.-]+)["'`]\s*,\s*["'`]([^"'`\\]*)["'`]/g,
    )) {
      used.set(match[1], match[2]);
    }
    for (const match of source.matchAll(/\bt\(\s*["'`]([a-zA-Z0-9_.-]+)["'`]/g)) {
      if (!used.has(match[1])) used.set(match[1], "");
    }
    for (const match of source.matchAll(/item=["'`]([a-zA-Z0-9_.-]+)["'`]/g)) {
      if (!used.has(match[1])) used.set(match[1], "");
    }
  }
  return used;
}

/**
 * Strings that are typed directly into the contributor application screens and
 * are not in any locale file yet. `key` is the proposed key to wire them to.
 */
const HARDCODED = [
  ["contributorApp.accountInfoTitle", "1. Artist & Account Info"],
  ["contributorApp.rightsRolesTitle", "2. Roles & Copyrights"],
  ["contributorApp.uploadedTracksTitle", "3. Uploaded Tracks & Lyrics"],
  ["contributorApp.monetizationTitle", "4. Monetization Settings"],
  ["contributorApp.reviewTitle", "Review Contributor Application"],
  ["contributorApp.artistDetails", "Artist Details"],
  ["contributorApp.identityVerification", "Identity Verification"],
  ["contributorApp.yourRole", "Your Role in This Music"],
  ["contributorApp.digitalSignature", "Digital Signature Section"],
  ["contributorApp.musicUpload", "Music Upload"],
  ["contributorApp.uploadTracks", "Upload Tracks"],
  ["contributorApp.viewSubmission", "View Submission"],
  ["contributorApp.done", "Done"],
  ["contributorApp.completed", "Completed"],
  ["contributorApp.inProgress", "In Progress"],
  ["contributorApp.notStarted", "Not Started"],
  ["contributorApp.acceptTitle", "Accept Contributor?"],
  [
    "contributorApp.acceptBody",
    "This user will gain contributor access and permissions.",
  ],
  ["contributorApp.assignRole", "Assign Contributor Role"],
  ["contributorApp.approveContributor", "Approve Contributor"],
  ["contributorApp.rejectTitle", "Reject Contributor?"],
  [
    "contributorApp.rejectBody",
    "This user will lose all contributor access and permissions.",
  ],
  ["contributorApp.rejectReason", "Reason for Rejection"],
  [
    "contributorApp.rejectReasonPlaceholder",
    "Provide a reason for rejecting this application",
  ],
  [
    "messages.rejectReasonRequired",
    "Please provide a reason for rejecting the application",
  ],
  ["messages.contributorRejectedToast", "Contributor rejected successfully"],
  ["messages.failedToRejectContributorToast", "Failed to reject contributor"],
  ["messages.contributorApprovedToast", "Contributor approved successfully"],
  ["messages.failedToApproveContributorToast", "Failed to approve contributor"],
  ["contributorApp.legalName", "Legal Name"],
  ["contributorApp.legalNamePlaceholder", "Enter the artists's legal name"],
  ["contributorApp.stageName", "Artist's Stage Name"],
  ["contributorApp.stageNamePlaceholder", "Enter the artists's stage name"],
  ["contributorApp.email", "Email"],
  ["contributorApp.emailPlaceholder", "Enter the invitee's email"],
  ["contributorApp.country", "Country"],
  ["contributorApp.dateOfBirth", "Date of Birth"],
  ["contributorApp.governmentId", "Government Issued ID"],
  ["contributorApp.preview", "Preview"],
  ["contributorApp.uploadingAs", "I am uploading as:"],
  ["contributorApp.independentArtist", "I am an independent Artist"],
  ["contributorApp.labelCompany", "I am a Label/Company"],
  ["contributorApp.rightsAttestation", "Rights Attestation"],
  [
    "contributorApp.rightsOwn",
    "I own or control the rights, or I am authorized to upload",
  ],
  [
    "contributorApp.rightsNoInfringe",
    "This content does not infringe on third-party rights",
  ],
  [
    "contributorApp.rightsFalseClaims",
    "I understand false claims may lead to removal and account termination",
  ],
  ["contributorApp.uploadAgreement", "I agree to the GUỌNỌ Music Upload Agreement"],
  ["contributorApp.uploadedProof", "Uploaded Proof of Rights"],
  ["contributorApp.uploadingWhat", "What are you uploading?"],
  ["contributorApp.releaseType.single", "Single"],
  ["contributorApp.releaseType.cover", "Cover"],
  ["contributorApp.releaseType.album", "Album"],
  ["contributorApp.releaseType.ep", "EP"],
  ["contributorApp.releaseType.compilation", "Compilation"],
  ["contributorApp.releaseType.soundtrack", "Soundtrack"],
  ["contributorApp.trackTitle", "Track Title"],
  ["contributorApp.trackTitlePlaceholder", "Enter the track title"],
  ["contributorApp.primaryArtist", "Primary Artist"],
  ["contributorApp.featuredArtists", "Featured Artist(s)"],
  [
    "contributorApp.featuredArtistsPlaceholder",
    "Enter the names of featured artists",
  ],
  ["contributorApp.language", "Language"],
  ["contributorApp.genre", "Genre"],
  ["contributorApp.uploadedTrack", "Uploaded Track"],
  ["contributorApp.artworkUpload", "Artwork Upload"],
  ["contributorApp.artworkHint", "Upload Single Artwork or Album Cover"],
  ["contributorApp.rules", "Rules"],
  ["contributorApp.ruleSquare", "Square image"],
  [
    "contributorApp.ruleResolution",
    "Minimum resolution of 1500 x 1500 pixels",
  ],
  ["contributorApp.ruleSize", "Maximum file size of 5MB"],
  ["contributorApp.ruleLogos", "No unauthorized logos or artwork"],
  [
    "contributorApp.artworkPermission",
    "I own or have permission to use this artwork",
  ],
  ["contributorApp.uploadedLyrics", "Uploaded Lyrics"],
  [
    "contributorApp.lyricsAgreement",
    "I agree to the lyrics & Language Addendum",
  ],
  ["contributorApp.paymentDetails", "Payment Details"],
  ["contributorApp.currency", "Currency"],
  ["contributorApp.bankName", "Bank Name"],
  ["contributorApp.bankNamePlaceholder", "Enter the bank name"],
  ["contributorApp.accountNumber", "Account Number / IBAN"],
  ["contributorApp.accountNumberPlaceholder", "Enter the account number"],
  ["contributorApp.swiftCode", "Swift Code"],
  ["contributorApp.swiftCodePlaceholder", "Enter the swift code"],
  ["contributorApp.monetizationAccess", "Monetization & Access"],
  ["contributorApp.adSupported", "Ad-supported streaming"],
  [
    "contributorApp.subscriptionInclusion",
    "Subscription inclusion (user-centric payouts)",
  ],
  ["contributorApp.taxCompliance", "Tax Compliance"],
  ["contributorApp.taxResidency", "Tax Residency"],
  ["contributorApp.withholdingDetails", "Withholding Details"],
  ["contributorApp.selfCertification", "Self-certification"],
  ["contributorApp.warningAlt", "warning"],  ["contributorApp.signatureAlt", "signature"],
  ["contributorApp.fileAlt", "file"],
  ["contributorApp.signature", "Signature"],
  ["contributorApp.stagesCaption", "Contributor application stages"],
  [
    "contributorApp.paymentLegalNamePlaceholder",
    "Enter the legal name",
  ],
  ["contributorApp.roleAdmin", "Admin"],
  ["contributorApp.roleUser", "User"],
  // These labels are typed straight into the approve/reject dialogs. Reusing
  // the existing shared keys keeps one translation per word.
  ["common.approve", "Approve"],
  ["common.reject", "Reject"],
  ["common.cancel", "Cancel"],
];

const rows = [];
const seen = new Set();

function addRow(key, english, screen, notes = "") {
  if (seen.has(key)) return;
  seen.add(key);
  const current = urhFlat.get(key);
  const translated = typeof current === "string" && current.trim() && current !== english;
  rows.push({
    key,
    screen,
    english,
    urhobo: translated ? current : "",
    notes: translated ? "Already translated — reuse this wording" : notes,
  });
}

// Every folktale key, since all 382 were still English at the time of writing.
for (const [key, english] of enFlat) {
  if (!key.startsWith("folktales.")) continue;
  if (typeof english !== "string") continue;
  if (urhFlat.get(key) === english || !urhFlat.has(key)) {
    addRow(key, english, screenFor(key));
  }
}

// Contributor keys referenced by the code but absent from, or untranslated in,
// the Urhobo file.
for (const [key, english] of enFlat) {
  if (typeof english !== "string") continue;
  const isContributor =
    /contributor|Contributor|scope|Scope/.test(key) ||
    key.startsWith("messages.");
  if (!isContributor) continue;
  if (urhFlat.get(key) === english || !urhFlat.has(key)) {
    addRow(key, english, screenFor(key));
  }
}

// Keys the routed contributor screens already ask for. `common.*` keys are
// shared with the rest of the admin, but a translator working on the
// contributor area still needs every one of them.
const CONTRIBUTOR_DIRS = [
  "src/features/users/contributor-applications",
  "src/features/users/contributors",
];

for (const dir of CONTRIBUTOR_DIRS) {
  for (const [key, fallback] of stringsUsedIn(dir)) {
    const fromLocale = enFlat.get(key);
    const english = typeof fromLocale === "string" ? fromLocale : fallback;
    if (typeof english !== "string" || !english.trim()) continue;
    const missingFromEnglishFile = typeof fromLocale !== "string";
    if (urhFlat.get(key) === english || !urhFlat.has(key)) {
      addRow(
        key,
        english,
        screenFor(key),
        missingFromEnglishFile
          ? "Key not in en/common.json yet; English comes from the inline fallback"
          : "",
      );
    }
  }
}

for (const [key, english] of HARDCODED) {
  addRow(
    key,
    english,
    "Contributor application",
    "Hardcoded on screen — not in any locale file yet",
  );
}

const escapeCell = (value) => `"${String(value).replace(/"/g, '""')}"`;
const header = ["key", "screen", "english", "urhobo", "notes"];
const csv = [header, ...rows.map((row) => header.map((column) => row[column]))]
  .map((line) => line.map(escapeCell).join(","))
  .join("\r\n");

fs.mkdirSync(path.join(root, "docs"), { recursive: true });
const outFile = path.join(root, "docs/i18n-urhobo-todo.csv");
fs.writeFileSync(outFile, `\uFEFF${csv}\r\n`, "utf8");

console.log(`Wrote ${rows.length} rows to ${path.relative(root, outFile)}`);
