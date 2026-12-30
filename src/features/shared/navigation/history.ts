export type NavActionType = "init" | "push" | "replace" | "pop";

export type NavAction = {
	type: NavActionType;
	pathChanged: boolean;
	nonce: number;
};

export type NavEntry = {
	id: string;
	url: string;
	scroll: Record<string, number>;
};

export type NavSnapshot = {
	entries: NavEntry[];
	index: number;
	action: NavAction;
};

const STORAGE_KEY = "guono.navigation.history.v1";
const MAX_ENTRIES = 100;
const isBrowser = typeof window !== "undefined";

let nonce = 0;

const emptySnapshot: NavSnapshot = {
	entries: [],
	index: -1,
	action: { type: "init", pathChanged: false, nonce: 0 },
};

function createId(): string {
	try {
		if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
			return crypto.randomUUID();
		}
	} catch {
		// Fall through to a timestamp based id.
	}
	return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function readStoredState(): { entries: NavEntry[]; index: number } | null {
	try {
		const raw = window.sessionStorage.getItem(STORAGE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as {
			entries?: unknown;
			index?: unknown;
		};
		if (!Array.isArray(parsed.entries)) return null;
		const entries: NavEntry[] = [];
		for (const item of parsed.entries) {
			if (!item || typeof item !== "object") continue;
			const entry = item as Partial<NavEntry>;
			if (typeof entry.id !== "string" || typeof entry.url !== "string") {
				continue;
			}
			entries.push({
				id: entry.id,
				url: entry.url,
				scroll:
					entry.scroll && typeof entry.scroll === "object"
						? { ...entry.scroll }
						: {},
			});
		}
		if (entries.length === 0) return null;
		const index =
			typeof parsed.index === "number" && parsed.index >= 0
				? Math.min(parsed.index, entries.length - 1)
				: 0;
		return { entries, index };
	} catch {
		return null;
	}
}

function createInitialSnapshot(): NavSnapshot {
	if (!isBrowser) return emptySnapshot;
	const href = window.location.href;
	const stored = readStoredState();
	const storedCurrent = stored?.entries[stored.index];
	const stateNavId = (window.history.state as { __navId?: unknown } | null)
		?.__navId;
	// Only trust a stored stack when it belongs to this tab's history entry.
	// A new tab can inherit sessionStorage without inheriting the browser's
	// back stack, in which case trusting it would send Back out of the app.
	const canRestoreStored =
		stored &&
		storedCurrent?.url === href &&
		(stored.index === 0 || stateNavId === storedCurrent.id);
	if (stored && canRestoreStored) {
		return {
			entries: stored.entries,
			index: stored.index,
			action: { type: "init", pathChanged: false, nonce: ++nonce },
		};
	}
	return {
		entries: [{ id: createId(), url: href, scroll: {} }],
		index: 0,
		action: { type: "init", pathChanged: false, nonce: ++nonce },
	};
}

let snapshot: NavSnapshot = createInitialSnapshot();
const listeners = new Set<() => void>();
let scrollPersistTimer: ReturnType<typeof setTimeout> | null = null;

function persist() {
	if (!isBrowser) return;
	try {
		window.sessionStorage.setItem(
			STORAGE_KEY,
			JSON.stringify({ entries: snapshot.entries, index: snapshot.index }),
		);
	} catch {
		// Storage may be unavailable (private mode); the in-memory stack still works.
	}
}

function persistScrollSoon() {
	if (!isBrowser) return;
	if (scrollPersistTimer) return;
	scrollPersistTimer = setTimeout(() => {
		scrollPersistTimer = null;
		persist();
	}, 150);
}

function emit() {
	listeners.forEach((listener) => listener());
}

function setSnapshot(next: NavSnapshot) {
	snapshot = next;
	persist();
	emit();
}

export function subscribeHistory(listener: () => void): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function getHistorySnapshot(): NavSnapshot {
	return snapshot;
}

export function getServerHistorySnapshot(): NavSnapshot {
	return emptySnapshot;
}

export function saveScrollPosition(
	entryId: string,
	key: string,
	value: number,
) {
	const entry = snapshot.entries.find((item) => item.id === entryId);
	if (!entry) return;
	const rounded = Math.max(0, Math.round(value));
	if (entry.scroll[key] === rounded) return;
	entry.scroll[key] = rounded;
	persistScrollSoon();
}

export function getScrollPosition(
	entryId: string,
	key: string,
): number | undefined {
	const entry = snapshot.entries.find((item) => item.id === entryId);
	return entry?.scroll[key];
}

let installed = false;

export function installNavigationHistory(): () => void {
	if (!isBrowser || installed) return () => {};
	installed = true;

	const nativeReplace = History.prototype.replaceState;
	const basePush = window.history.pushState;
	const baseReplace = window.history.replaceState;
	let active = true;

	const withNavId = (data: unknown, id: string) => {
		const base =
			data && typeof data === "object" && !Array.isArray(data)
				? (data as Record<string, unknown>)
				: {};
		return { ...base, __navId: id };
	};

	const currentEntryId = () => snapshot.entries[snapshot.index]?.id ?? null;

	const patchedPushState = function (
		this: History,
		data: unknown,
		_unused: string,
		url?: string | URL | null,
	) {
		if (!active) {
			basePush.call(window.history, data, _unused, url ?? undefined);
			return;
		}
		const prevPathname = window.location.pathname;
		const id = createId();
		const nextData = withNavId(data, id);
		try {
			basePush.call(window.history, nextData, _unused, url ?? undefined);
		} catch {
			basePush.call(window.history, data, _unused, url ?? undefined);
			return;
		}
		const href = window.location.href;
		const pathChanged = window.location.pathname !== prevPathname;
		const entry: NavEntry = { id, url: href, scroll: {} };
		const kept = snapshot.entries.slice(
			0,
			Math.max(snapshot.index + 1, 0),
		);
		const entries = [...kept, entry];
		const trimmed =
			entries.length > MAX_ENTRIES
				? entries.slice(entries.length - MAX_ENTRIES)
				: entries;
		setSnapshot({
			entries: trimmed,
			index: trimmed.length - 1,
			action: { type: "push", pathChanged, nonce: ++nonce },
		});
	};

	const patchedReplaceState = function (
		this: History,
		data: unknown,
		_unused: string,
		url?: string | URL | null,
	) {
		if (!active) {
			baseReplace.call(window.history, data, _unused, url ?? undefined);
			return;
		}
		const prevHref = window.location.href;
		const current = snapshot.entries[snapshot.index];
		const existingStateId = (
			window.history.state as { __navId?: unknown } | null
		)?.__navId;
		const id =
			current?.id ??
			(typeof existingStateId === "string" ? existingStateId : createId());
		const nextData = withNavId(data, id);
		try {
			baseReplace.call(window.history, nextData, _unused, url ?? undefined);
		} catch {
			baseReplace.call(window.history, data, _unused, url ?? undefined);
			return;
		}

		const href = window.location.href;
		if (!current) {
			setSnapshot({
				entries: [{ id, url: href, scroll: {} }],
				index: 0,
				action: { type: "replace", pathChanged: true, nonce: ++nonce },
			});
			return;
		}

		// Next.js rewrites its own history state after soft navigations. That is
		// not a location change, so don't treat it as a navigation action.
		if (href === prevHref && current.url === href) {
			return;
		}

		const pathChanged =
			new URL(href).pathname !== new URL(current.url).pathname;
		const entries = snapshot.entries.slice();
		entries[snapshot.index] = {
			...current,
			url: href,
			scroll: pathChanged ? {} : current.scroll,
		};
		setSnapshot({
			entries,
			index: snapshot.index,
			action: { type: "replace", pathChanged, nonce: ++nonce },
		});
	};

	const handlePopState = () => {
		const href = window.location.href;
		const navId = (window.history.state as { __navId?: unknown } | null)
			?.__navId;
		let idx =
			typeof navId === "string"
				? snapshot.entries.findIndex((entry) => entry.id === navId)
				: -1;

		if (idx < 0) {
			const candidates = [
				snapshot.index + 1,
				snapshot.index - 1,
				snapshot.index,
			];
			for (const candidate of candidates) {
				if (snapshot.entries[candidate]?.url === href) {
					idx = candidate;
					break;
				}
			}
		}

		if (idx < 0) {
			let best = -1;
			let bestDistance = Number.POSITIVE_INFINITY;
			snapshot.entries.forEach((entry, entryIndex) => {
				if (entry.url !== href) return;
				const distance = Math.abs(entryIndex - snapshot.index);
				if (distance < bestDistance) {
					best = entryIndex;
					bestDistance = distance;
				}
			});
			idx = best;
		}

		if (idx >= 0) {
			const entry = snapshot.entries[idx];
			if (
				typeof navId !== "string" &&
				entry &&
				window.history.state !== null &&
				typeof window.history.state === "object"
			) {
				try {
					nativeReplace.call(
						window.history,
						withNavId(window.history.state, entry.id),
						"",
						window.location.href,
					);
				} catch {
					// Ignore: the entry can still be matched by URL next time.
				}
			}
			setSnapshot({
				...snapshot,
				index: idx,
				action: { type: "pop", pathChanged: false, nonce: ++nonce },
			});
			return;
		}

		const entry: NavEntry = { id: createId(), url: href, scroll: {} };
		const kept = snapshot.entries.slice(
			0,
			Math.max(snapshot.index + 1, 0),
		);
		const entries = [...kept, entry];
		try {
			nativeReplace.call(
				window.history,
				withNavId(window.history.state, entry.id),
				"",
				window.location.href,
			);
		} catch {
			// Ignore state enrichment failures.
		}
		setSnapshot({
			entries,
			index: entries.length - 1,
			action: { type: "pop", pathChanged: false, nonce: ++nonce },
		});
	};

	window.history.pushState =
		patchedPushState as typeof window.history.pushState;
	window.history.replaceState =
		patchedReplaceState as typeof window.history.replaceState;
	window.addEventListener("popstate", handlePopState);

	// Make sure the current entry carries our id so forward/back matching is
	// exact even when Next.js rewrites its internal history state.
	const activeId = currentEntryId();
	if (activeId) {
		try {
			nativeReplace.call(
				window.history,
				withNavId(window.history.state, activeId),
				"",
				window.location.href,
			);
		} catch {
			// Ignore: URL based matching still works.
		}
	}

	return () => {
		active = false;
		if (window.history.pushState === patchedPushState) {
			window.history.pushState = basePush;
		}
		if (window.history.replaceState === patchedReplaceState) {
			window.history.replaceState = baseReplace;
		}
		window.removeEventListener("popstate", handlePopState);
		installed = false;
	};
}
