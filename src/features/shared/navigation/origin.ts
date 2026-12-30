export const NAV_ORIGIN_PARAM = "origin";

const INTERNAL_ORIGIN = "http://guono.internal";
const AUTH_PATHS = ["/login", "/forgot-password"];

function isAuthPath(pathname: string): boolean {
	return AUTH_PATHS.some(
		(authPath) => pathname === authPath || pathname.startsWith(`${authPath}/`),
	);
}

/**
 * Validates a navigation origin. An origin must be a same-app relative path
 * (optionally with a query string). Anything else is ignored so a record's
 * back fallback can never leave the app or bounce through the login screen.
 */
export function sanitizeOrigin(
	value: string | null | undefined,
): string | null {
	if (!value) return null;
	const trimmed = value.trim();
	if (!trimmed || trimmed.length > 2048) return null;
	if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
	if (trimmed.includes("\\")) return null;
	if (/[\u0000-\u001f\u007f]/.test(trimmed)) return null;

	try {
		const url = new URL(trimmed, INTERNAL_ORIGIN);
		if (url.origin !== INTERNAL_ORIGIN) return null;
		if (isAuthPath(url.pathname)) return null;
		// Never nest origins inside origins.
		url.searchParams.delete(NAV_ORIGIN_PARAM);
		return `${url.pathname}${url.search}`;
	} catch {
		return null;
	}
}

export function getOriginFromSearchParams(
	searchParams: { get(name: string): string | null } | null | undefined,
): string | null {
	if (!searchParams) return null;
	return sanitizeOrigin(searchParams.get(NAV_ORIGIN_PARAM));
}

/** Reads the origin from the browser address bar at event time. */
export function getOriginFromLocation(): string | null {
	if (typeof window === "undefined") return null;
	return getOriginFromSearchParams(new URLSearchParams(window.location.search));
}

/**
 * Appends a validated origin to an href, preserving any existing query and
 * hash on the href. External links, hash links and auth links are unchanged.
 */
export function withOrigin(
	href: string,
	origin?: string | null,
): string {
	const cleanOrigin = sanitizeOrigin(origin);
	if (!cleanOrigin) return href;
	if (!href.startsWith("/") || href.startsWith("//")) return href;

	try {
		const url = new URL(href, INTERNAL_ORIGIN);
		if (url.origin !== INTERNAL_ORIGIN) return href;
		if (isAuthPath(url.pathname)) return href;
		url.searchParams.set(NAV_ORIGIN_PARAM, cleanOrigin);
		return `${url.pathname}${url.search}${url.hash}`;
	} catch {
		return href;
	}
}

/** Removes the origin param from an href. */
export function withoutOrigin(href: string): string {
	if (!href.startsWith("/") || href.startsWith("//")) return href;
	try {
		const url = new URL(href, INTERNAL_ORIGIN);
		if (url.origin !== INTERNAL_ORIGIN) return href;
		url.searchParams.delete(NAV_ORIGIN_PARAM);
		return `${url.pathname}${url.search}${url.hash}`;
	} catch {
		return href;
	}
}

/**
 * Builds a relative view href (path + query) without any navigation origin.
 * Used to describe a list view that a record link should return to.
 */
export function buildViewHref(
	pathname: string,
	search?:
		| URLSearchParams
		| { toString(): string }
		| Record<string, string | string[] | undefined>
		| string
		| null,
): string {
	const params = new URLSearchParams();
	if (typeof search === "string") {
		new URLSearchParams(search).forEach((value, key) => {
			if (key !== NAV_ORIGIN_PARAM) params.append(key, value);
		});
	} else if (
		search &&
		typeof search === "object" &&
		"forEach" in search &&
		typeof search.forEach === "function" &&
		"toString" in search
	) {
		// URLSearchParams (or a compatible params instance).
		new URLSearchParams(search.toString()).forEach((value, key) => {
			if (key !== NAV_ORIGIN_PARAM) params.append(key, value);
		});
	} else if (search && typeof search === "object") {
		Object.entries(search).forEach(([key, value]) => {
			if (key === NAV_ORIGIN_PARAM) return;
			const first = Array.isArray(value) ? value[0] : value;
			if (typeof first === "string") params.set(key, first);
		});
	}
	const query = params.toString();
	return `${pathname}${query ? `?${query}` : ""}`;
}
