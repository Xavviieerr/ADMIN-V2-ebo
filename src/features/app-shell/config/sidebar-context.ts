import { sanitizeOrigin } from "@/features/shared/navigation/origin";
import { navigation } from "./navigation";

export type SidebarActiveContext = {
	itemKey: string | null;
	childKey: string | null;
};

function matchesHref(pathname: string, href: string): boolean {
	if (!href || href === "#" || !href.startsWith("/")) return false;
	return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Resolves which sidebar item should be active for a route. When the route
 * carries a valid `origin` (a record opened from another section), the origin
 * determines the active section so the sidebar keeps showing where the user
 * came from. Otherwise the canonical route is used.
 */
export function resolveSidebarActiveContext(
	pathname: string,
	origin?: string | null,
): SidebarActiveContext {
	let contextPath = pathname;
	const cleanOrigin = sanitizeOrigin(origin);
	if (cleanOrigin) {
		try {
			contextPath = new URL(cleanOrigin, "http://guono.internal").pathname;
		} catch {
			contextPath = pathname;
		}
	}

	let best: { itemKey: string; childKey: string | null; length: number } | null =
		null;

	for (const item of navigation) {
		if (matchesHref(contextPath, item.href)) {
			const length = item.href.length;
			if (!best || length > best.length) {
				best = { itemKey: item.translationKey, childKey: null, length };
			}
		}
		for (const child of item.children ?? []) {
			if (matchesHref(contextPath, child.href)) {
				const length = child.href.length;
				if (!best || length > best.length) {
					best = {
						itemKey: item.translationKey,
						childKey: child.translationKey,
						length,
					};
				}
			}
		}
	}

	return best
		? { itemKey: best.itemKey, childKey: best.childKey }
		: { itemKey: null, childKey: null };
}
