"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { buildViewHref, getOriginFromSearchParams } from "./origin";

/** The validated origin carried by the current URL, if any. */
export function useOrigin(): string | null {
	const searchParams = useSearchParams();
	return getOriginFromSearchParams(searchParams);
}

/**
 * The current view as a relative path + query without any origin param.
 * Useful for building the origin of links that leave a list page.
 */
export function useCurrentViewOrigin(): string {
	const pathname = usePathname();
	const searchParams = useSearchParams();
	return buildViewHref(pathname, searchParams);
}
