import { describe, expect, it } from "vitest";
import type {
  ClassApplicationStats,
  HomeStatsSummary,
  SupportTicketStats,
} from "../types";
import { getStatCards } from "./analytics";

const t = (_key: string, fallback?: string) => fallback ?? _key;

const stats: HomeStatsSummary = {
  totalUsers: 1234,
  activeUsersToday: 12,
  activeUsersThisWeek: 45,
  activeUsersThisMonth: 90,
  flaggedPosts: 7,
};

const classApplication: ClassApplicationStats = {
  total: 20,
  applied: 2,
  matched: 3,
  placementTestDone: 1,
  contacted: 4,
  trailDone: 5,
  cancelled: 2,
  declined: 1,
  enrolled: 2,
};

const supportTicket: SupportTicketStats = {
  total: 15,
  open: 6,
  inProgress: 4,
  resolved: 3,
  closed: 2,
};

describe("getStatCards", () => {
  it("returns eight cards in the expected row order", () => {
    const cards = getStatCards(stats, t, 9, classApplication, supportTicket);

    expect(cards).toHaveLength(8);
    expect(cards.map((card) => card.key)).toEqual([
      "totalUsers",
      "activeToday",
      "activeWeek",
      "activeMonth",
      "awaitingReview",
      "flaggedPosts",
      "openClassApplications",
      "openSupportTickets",
    ]);
  });

  it("formats existing metric values and captions", () => {
    const cards = getStatCards(stats, t, 9, classApplication, supportTicket);
    const byKey = Object.fromEntries(cards.map((card) => [card.key, card]));

    expect(byKey.totalUsers.value).toBe((1234).toLocaleString());
    expect(byKey.activeToday.value).toBe("12");
    expect(byKey.activeWeek.value).toBe("45");
    expect(byKey.activeMonth.value).toBe("90");
    expect(byKey.awaitingReview.value).toBe("9");
    expect(byKey.flaggedPosts.value).toBe("7");
  });

  it("derives open class applications from active pipeline stages only", () => {
    const cards = getStatCards(stats, t, 0, classApplication, supportTicket);
    const card = cards.find((item) => item.key === "openClassApplications");

    // 2 applied + 3 matched + 1 placementTestDone + 4 contacted + 5 trailDone
    expect(card?.value).toBe("15");
    expect(card?.href).toBe("/classes");
    expect(card?.permission).toBe("view_class");
  });

  it("reads open support tickets from the open count", () => {
    const cards = getStatCards(stats, t, 0, classApplication, supportTicket);
    const card = cards.find((item) => item.key === "openSupportTickets");

    expect(card?.value).toBe("6");
    expect(card?.href).toBe("/support");
    expect(card?.permission).toBeUndefined();
  });

  it("falls back to zero for missing class or support payloads", () => {
    const cards = getStatCards(undefined, t);
    const byKey = Object.fromEntries(cards.map((card) => [card.key, card]));

    expect(cards).toHaveLength(8);
    expect(byKey.openClassApplications.value).toBe("0");
    expect(byKey.openSupportTickets.value).toBe("0");
    expect(byKey.totalUsers.value).toBe("0");
  });
});
