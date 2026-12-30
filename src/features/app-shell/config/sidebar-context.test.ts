import { describe, expect, it } from "vitest";
import { resolveSidebarActiveContext } from "./sidebar-context";

describe("resolveSidebarActiveContext", () => {
	it("uses the origin to keep the contributor context on record details", () => {
		const origin =
			"/users/contributors/c1/scopes/s1?search=foo&status=pending&page=2";
		expect(
			resolveSidebarActiveContext("/guonopedia/expressions/abc", origin),
		).toEqual({
			itemKey: "sidebar.users",
			childKey: null,
		});
	});

	it("falls back to the canonical pathname when no origin is present", () => {
		expect(
			resolveSidebarActiveContext("/guonopedia/expressions/abc", null),
		).toEqual({
			itemKey: "sidebar.guonopedia",
			childKey: "sidebar.expressions",
		});
	});

	it("resolves nested contributor routes to the users section", () => {
		expect(
			resolveSidebarActiveContext("/users/contributors/c1", null),
		).toEqual({
			itemKey: "sidebar.users",
			childKey: null,
		});
	});

	it("ignores invalid origins and uses the canonical pathname", () => {
		expect(
			resolveSidebarActiveContext(
				"/guonopedia/places/abc",
				"https://evil.example/phish",
			),
		).toEqual({
			itemKey: "sidebar.guonopedia",
			childKey: "sidebar.places",
		});
	});

	it("keeps the home context for records opened from the moderation queue", () => {
		expect(
			resolveSidebarActiveContext(
				"/guonopedia/folktales/abc",
				"/home?page=pending",
			),
		).toEqual({
			itemKey: "sidebar.home",
			childKey: null,
		});
	});

	it("returns no active item for unknown routes", () => {
		expect(resolveSidebarActiveContext("/unknown/path", null)).toEqual({
			itemKey: null,
			childKey: null,
		});
	});
});
