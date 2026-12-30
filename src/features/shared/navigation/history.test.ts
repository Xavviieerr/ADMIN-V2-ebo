import { afterEach, describe, expect, it, vi } from "vitest";

async function loadHistoryModule() {
	vi.resetModules();
	window.sessionStorage.clear();
	const mod = await import("./history");
	return mod;
}

afterEach(() => {
	window.history.replaceState(null, "", "/");
});

describe("navigation history tracker", () => {
	it("tracks pushes, replacements and scroll positions", async () => {
		const mod = await loadHistoryModule();
		const cleanup = mod.installNavigationHistory();
		try {
			const initial = mod.getHistorySnapshot();
			expect(initial.index).toBe(0);

			window.history.pushState({ internal: true }, "", "/guonopedia/expressions/a");
			const afterPush = mod.getHistorySnapshot();
			expect(afterPush.index).toBe(1);
			expect(afterPush.action.type).toBe("push");
			expect(afterPush.action.pathChanged).toBe(true);
			expect(
				(window.history.state as { __navId?: string; internal?: boolean })
					.__navId,
			).toBe(afterPush.entries[1].id);
			expect(
				(window.history.state as { internal?: boolean }).internal,
			).toBe(true);

			const entryId = afterPush.entries[1].id;
			mod.saveScrollPosition(entryId, "app-main", 420);
			expect(mod.getScrollPosition(entryId, "app-main")).toBe(420);

			window.history.replaceState(null, "", "/guonopedia/expressions/a?tab=x");
			const afterReplace = mod.getHistorySnapshot();
			expect(afterReplace.index).toBe(1);
			expect(afterReplace.entries[1].id).toBe(entryId);
			expect(afterReplace.action.type).toBe("replace");
			expect(afterReplace.action.pathChanged).toBe(false);
			expect(afterReplace.entries[1].url).toContain("?tab=x");
		} finally {
			cleanup();
		}
	});

	it("clears scroll for the new history entry on path change", async () => {
		const mod = await loadHistoryModule();
		const cleanup = mod.installNavigationHistory();
		try {
			window.history.pushState(null, "", "/guonopedia/places/a");
			mod.saveScrollPosition(
				mod.getHistorySnapshot().entries[1].id,
				"app-main",
				300,
			);

			window.history.pushState(null, "", "/guonopedia/places/a/reviews");
			const afterPush = mod.getHistorySnapshot();
			expect(afterPush.entries[2].scroll).toEqual({});
			expect(afterPush.entries[1].scroll["app-main"]).toBe(300);
		} finally {
			cleanup();
		}
	});

	it("restores history methods when unmounted", async () => {
		const mod = await loadHistoryModule();
		const originalPush = window.history.pushState;
		const originalReplace = window.history.replaceState;
		const cleanup = mod.installNavigationHistory();
		expect(window.history.pushState).not.toBe(originalPush);
		expect(window.history.replaceState).not.toBe(originalReplace);
		cleanup();
		expect(window.history.pushState).toBe(originalPush);
		expect(window.history.replaceState).toBe(originalReplace);
	});
});
