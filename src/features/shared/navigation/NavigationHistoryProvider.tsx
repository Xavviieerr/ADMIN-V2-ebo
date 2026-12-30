"use client";

import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import {
	getHistorySnapshot,
	getServerHistorySnapshot,
	installNavigationHistory,
	subscribeHistory,
	type NavAction,
	type NavEntry,
} from "./history";
import { getOriginFromLocation } from "./origin";

type NavigationHistoryValue = {
	entries: NavEntry[];
	index: number;
	entryId: string | null;
	canGoBackInApp: boolean;
	action: NavAction;
};

const fallbackValue: NavigationHistoryValue = {
	entries: [],
	index: -1,
	entryId: null,
	canGoBackInApp: false,
	action: { type: "init", pathChanged: false, nonce: 0 },
};

const NavigationHistoryContext =
	createContext<NavigationHistoryValue>(fallbackValue);

export function NavigationHistoryProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	useEffect(() => installNavigationHistory(), []);

	const snapshot = useSyncExternalStore(
		subscribeHistory,
		getHistorySnapshot,
		getServerHistorySnapshot,
	);

	const value = useMemo<NavigationHistoryValue>(() => {
		const entry = snapshot.entries[snapshot.index];
		return {
			entries: snapshot.entries,
			index: snapshot.index,
			entryId: entry?.id ?? null,
			canGoBackInApp: snapshot.index > 0,
			action: snapshot.action,
		};
	}, [snapshot]);

	return (
		<NavigationHistoryContext.Provider value={value}>
			{children}
		</NavigationHistoryContext.Provider>
	);
}

export function useNavigationHistory(): NavigationHistoryValue {
	return useContext(NavigationHistoryContext);
}

export function useAppCanGoBack(): boolean {
	return useContext(NavigationHistoryContext).canGoBackInApp;
}

/**
 * Shared back handler:
 * 1. explicit handler (wizard steps) wins;
 * 2. real browser history when it was built inside the app;
 * 3. otherwise replace to the validated origin or canonical fallback.
 */
export function useAppBack() {
	const router = useRouter();
	const canGoBackInApp = useAppCanGoBack();

	return useCallback(
		(options?: { fallbackHref?: string; onClick?: () => void }) => {
			if (options?.onClick) {
				options.onClick();
				return;
			}
			if (canGoBackInApp) {
				router.back();
				return;
			}
			const target = getOriginFromLocation() ?? options?.fallbackHref;
			if (target) {
				router.replace(target);
				return;
			}
			router.back();
		},
		[canGoBackInApp, router],
	);
}
