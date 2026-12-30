import { describe, expect, it } from "vitest";
import {
	buildViewHref,
	getOriginFromSearchParams,
	NAV_ORIGIN_PARAM,
	sanitizeOrigin,
	withOrigin,
	withoutOrigin,
} from "./origin";

describe("sanitizeOrigin", () => {
	it("accepts same-app paths with query strings", () => {
		expect(
			sanitizeOrigin(
				"/users/contributors/c1/scopes/s1?search=foo&status=pending&page=2",
			),
		).toBe(
			"/users/contributors/c1/scopes/s1?search=foo&status=pending&page=2",
		);
	});

	it("rejects external, protocol-relative, backslash and auth origins", () => {
		expect(sanitizeOrigin("https://evil.example/phish")).toBeNull();
		expect(sanitizeOrigin("//evil.example/phish")).toBeNull();
		expect(sanitizeOrigin("/\\evil.example")).toBeNull();
		expect(sanitizeOrigin("/login")).toBeNull();
		expect(sanitizeOrigin("/login?next=/home")).toBeNull();
		expect(sanitizeOrigin("/forgot-password")).toBeNull();
		expect(sanitizeOrigin("javascript:alert(1)")).toBeNull();
		expect(sanitizeOrigin("/home\nSet-Cookie: x=1")).toBeNull();
		expect(sanitizeOrigin("")).toBeNull();
		expect(sanitizeOrigin(null)).toBeNull();
	});

	it("removes nested origin params so origins cannot nest", () => {
		expect(
			sanitizeOrigin("/users?tab=scopes&origin=%2Fguonopedia%2Fexpressions"),
		).toBe("/users?tab=scopes");
	});
});

describe("withOrigin", () => {
	it("appends the encoded origin while preserving query and hash", () => {
		const href = withOrigin(
			"/guonopedia/expressions/abc?view=full#related",
			"/users/contributors/c1/scopes/s1?page=3",
		);
		const url = new URL(href, "http://guono.internal");
		expect(url.pathname).toBe("/guonopedia/expressions/abc");
		expect(url.searchParams.get("view")).toBe("full");
		expect(url.searchParams.get(NAV_ORIGIN_PARAM)).toBe(
			"/users/contributors/c1/scopes/s1?page=3",
		);
		expect(url.hash).toBe("#related");
	});

	it("ignores invalid origins and non-app hrefs", () => {
		expect(withOrigin("/guonopedia/expressions", "//evil.example")).toBe(
			"/guonopedia/expressions",
		);
		expect(withOrigin("/guonopedia/expressions", "/login")).toBe(
			"/guonopedia/expressions",
		);
		expect(withOrigin("https://evil.example", "/home")).toBe(
			"https://evil.example",
		);
		expect(withOrigin("/login", "/home")).toBe("/login");
	});
});

describe("withoutOrigin", () => {
	it("removes only the origin param", () => {
		expect(
			withoutOrigin(
				"/guonopedia/expressions/abc?origin=%2Fhome&view=full#top",
			),
		).toBe("/guonopedia/expressions/abc?view=full#top");
	});
});

describe("buildViewHref", () => {
	it("builds a clean path + query and drops nested origins", () => {
		expect(
			buildViewHref("/users/contributors/c1/scopes/s1", {
				search: "hello",
				status: "pending",
				page: "2",
				origin: "/guonopedia/expressions",
			}),
		).toBe(
			"/users/contributors/c1/scopes/s1?search=hello&status=pending&page=2",
		);
	});

	it("works with URLSearchParams and omits empty search", () => {
		expect(buildViewHref("/users/contributors", new URLSearchParams())).toBe(
			"/users/contributors",
		);
	});
});

describe("getOriginFromSearchParams", () => {
	it("returns a validated origin from search params", () => {
		const params = new URLSearchParams(
			"origin=%2Fusers%2Fcontributors%2Fc1%2Fscopes%2Fs1%3Fpage%3D2",
		);
		expect(getOriginFromSearchParams(params)).toBe(
			"/users/contributors/c1/scopes/s1?page=2",
		);
	});

	it("returns null for invalid origins", () => {
		expect(
			getOriginFromSearchParams(new URLSearchParams("origin=https://evil.example")),
		).toBeNull();
		expect(getOriginFromSearchParams(null)).toBeNull();
	});
});
