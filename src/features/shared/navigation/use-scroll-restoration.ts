"use client";

import { useEffect, useRef } from "react";
import { getScrollPosition, saveScrollPosition } from "./history";
import { useNavigationHistory } from "./NavigationHistoryProvider";

/**
 * Saves and restores the scroll position of a scroll container per history
 * entry. Works for the app shell's `main` scroller as well as pages that own
 * an internal vertical scroller (e.g. record details).
 */
export function useScrollRestoration<T extends HTMLElement = HTMLElement>(
	key: string,
) {
	const ref = useRef<T | null>(null);
	const { entryId, action } = useNavigationHistory();
	const restoringRef = useRef(false);

	useEffect(() => {
		const el = ref.current;
		if (!el || !entryId) return;

		const handleScroll = () => {
			if (restoringRef.current) return;
			saveScrollPosition(entryId, key, el.scrollTop);
		};

		el.addEventListener("scroll", handleScroll, { passive: true });
		return () => {
			el.removeEventListener("scroll", handleScroll);
		};
	}, [entryId, key]);

	useEffect(() => {
		const el = ref.current;
		if (!el || !entryId) return;

		const resetToTop = () => {
			restoringRef.current = false;
			el.scrollTop = 0;
		};

		if (action.type === "pop" || action.type === "init") {
			const saved = getScrollPosition(entryId, key) ?? 0;
			if (saved <= 0) {
				resetToTop();
				return;
			}

			restoringRef.current = true;
			let stopped = false;
			let restoreFrame = 0;
			const startedAt = performance.now();

			const cleanup = () => {
				el.removeEventListener("wheel", handleUserIntent);
				el.removeEventListener("touchstart", handleUserIntent);
				el.removeEventListener("keydown", handleKeyDown);
			};

			const stop = () => {
				if (stopped) return;
				stopped = true;
				restoringRef.current = false;
				if (restoreFrame) cancelAnimationFrame(restoreFrame);
				cleanup();
			};

			const handleUserIntent = () => stop();
			const handleKeyDown = (event: KeyboardEvent) => {
				if (
					[
						"ArrowUp",
						"ArrowDown",
						"PageUp",
						"PageDown",
						"Home",
						"End",
						" ",
					].includes(event.key)
				) {
					stop();
				}
			};

			el.addEventListener("wheel", handleUserIntent, { passive: true });
			el.addEventListener("touchstart", handleUserIntent, { passive: true });
			el.addEventListener("keydown", handleKeyDown);

			const attempt = () => {
				if (stopped) return;
				el.scrollTop = saved;
				if (
					Math.abs(el.scrollTop - saved) > 1 &&
					performance.now() - startedAt < 2000
				) {
					restoreFrame = requestAnimationFrame(attempt);
					return;
				}
				restoringRef.current = false;
				cleanup();
				saveScrollPosition(entryId, key, el.scrollTop);
			};

			restoreFrame = requestAnimationFrame(attempt);
			return () => {
				stopped = true;
				restoringRef.current = false;
				if (restoreFrame) cancelAnimationFrame(restoreFrame);
				cleanup();
			};
		}

		if (
			(action.type === "push" || action.type === "replace") &&
			action.pathChanged
		) {
			resetToTop();
			return;
		}
		if (action.type === "push" || action.type === "replace") {
			// Same-pathname updates (filters, tabs) keep the viewport where it is.
			saveScrollPosition(entryId, key, el.scrollTop);
		}
	}, [entryId, key, action]);

	return ref;
}
