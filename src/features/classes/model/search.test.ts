import { describe, expect, it } from "vitest";
import { filterClassApplications } from "./search";
import type { ClassApplication } from "./types";

function application(
  overrides: Partial<ClassApplication> = {},
): ClassApplication {
  return {
    id: "a1de2db7-5df0-4f11-a6e1-570eddec1cfe",
    referenceNumber: "GUO-1234",
    fullName: "Efe Okoro",
    email: "efe@example.com",
    whatsappPhone: "+2348000000000",
    basedIn: "Warri",
    whoFor: "myself",
    urhoboLevel: "none",
    goals: [],
    dialect: "warri",
    preferredSessionTime: "morning_wat",
    packageInterest: "starter",
    minutesPerDay: 20,
    coachStyle: "patient",
    message: "I want to learn Urhobo",
    status: "applied",
    assignedCoach: null,
    internalNotes: null,
    contactedAt: null,
    placementTestAt: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

const applications = [
  application(),
  application({
    id: "second",
    fullName: "Osaro Ivie",
    referenceNumber: "GUO-5678",
    email: "osaro@example.com",
    basedIn: "Lagos",
    assignedCoach: "Tega",
    internalNotes: "Prefers weekends",
  }),
  application({
    id: "third",
    fullName: "Efe Akpe",
    referenceNumber: "GUO-9012",
    email: "akpe@example.com",
    basedIn: "Abuja",
  }),
];

describe("filterClassApplications", () => {
  it("returns all applications for a blank search", () => {
    expect(filterClassApplications(applications, "   ")).toHaveLength(3);
  });

  it("matches name, reference, email, location, coach, and notes", () => {
    expect(filterClassApplications(applications, "osaro").map((a) => a.id)).toEqual([
      "second",
    ]);
    expect(filterClassApplications(applications, "guo-9012").map((a) => a.id)).toEqual([
      "third",
    ]);
    expect(filterClassApplications(applications, "efe@example.com").map((a) => a.id)).toEqual([
      "a1de2db7-5df0-4f11-a6e1-570eddec1cfe",
    ]);
    expect(filterClassApplications(applications, "lagos").map((a) => a.id)).toEqual([
      "second",
    ]);
    expect(filterClassApplications(applications, "tega").map((a) => a.id)).toEqual([
      "second",
    ]);
    expect(filterClassApplications(applications, "weekends").map((a) => a.id)).toEqual([
      "second",
    ]);
  });

  it("requires every search token to match and is case-insensitive", () => {
    expect(filterClassApplications(applications, "EFE warri").map((a) => a.id)).toEqual([
      "a1de2db7-5df0-4f11-a6e1-570eddec1cfe",
    ]);
    expect(filterClassApplications(applications, "efe warri lagos")).toEqual([]);
  });
});
