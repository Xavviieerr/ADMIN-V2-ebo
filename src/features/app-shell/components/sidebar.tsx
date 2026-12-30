"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
	Bars3Icon,
	XMarkIcon,
	ChevronDownIcon,
	ChevronRightIcon,
} from "@heroicons/react/24/outline";
import { Settings, LifeBuoy, LogOut } from "lucide-react";
import clsx from "clsx";
import { useState, useEffect } from "react";
import { usePermissions } from "@/hooks/usePermissions";
import { useTranslation } from "@/hooks/useTranslation";
import { useLocale } from "@/contexts/LocaleContext";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { SETTINGS_PERMISSIONS } from "@/types/permissions";
import Image from "next/image";
import { getOriginFromSearchParams } from "@/features/shared/navigation";
import { navigation } from "../config/navigation";
import { resolveSidebarActiveContext } from "../config/sidebar-context";

const SIDEBAR_EXPANDED_STORAGE_KEY = "guono.sidebar.expanded.v1";

function readExpandedItems(): Set<string> {
	if (typeof window === "undefined") return new Set();
	try {
		const raw = window.sessionStorage.getItem(SIDEBAR_EXPANDED_STORAGE_KEY);
		if (!raw) return new Set();
		const parsed: unknown = JSON.parse(raw);
		if (!Array.isArray(parsed)) return new Set();
		return new Set(parsed.filter((item): item is string => typeof item === "string"));
	} catch {
		return new Set();
	}
}

function writeExpandedItems(items: Set<string>) {
	if (typeof window === "undefined") return;
	try {
		window.sessionStorage.setItem(
			SIDEBAR_EXPANDED_STORAGE_KEY,
			JSON.stringify([...items]),
		);
	} catch {
		// Storage unavailable; expanded state still lives in memory.
	}
}

export default function Sidebar() {
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const origin = getOriginFromSearchParams(searchParams);
	const activeContext = resolveSidebarActiveContext(pathname, origin);
	const [mobileOpen, setMobileOpen] = useState(false);
	const [expandedItems, setExpandedItems] = useState<Set<string>>(
		() => readExpandedItems(),
	);
	const { hasPermission, isSuperAdmin } = usePermissions();
	const { logout } = useLogout();
	const { locale } = useLocale();
	const { t } = useTranslation(locale);
	const canViewSettings = hasPermission(SETTINGS_PERMISSIONS.view);

	const searchKey = searchParams.toString();

	useEffect(() => {
		setMobileOpen(false);
	}, [pathname, searchKey]);

	useEffect(() => {
		const activeItem = navigation.find(
			(item) => item.translationKey === activeContext.itemKey,
		);
		if (!activeItem?.children?.length) return;
		const parentKey = activeItem.translationKey;
		setExpandedItems((prev) => {
			if (prev.has(parentKey)) return prev;
			const next = new Set(prev);
			next.add(parentKey);
			writeExpandedItems(next);
			return next;
		});
	}, [activeContext.itemKey]);

	const toggleExpanded = (key: string) => {
		setExpandedItems((prev) => {
			const next = new Set(prev);
			if (next.has(key)) {
				next.delete(key);
			} else {
				next.add(key);
			}
			writeExpandedItems(next);
			return next;
		});
	};

	return (
		<>
			<div className="md:hidden fixed top-4 left-4 z-50">
				<button
					onClick={() => setMobileOpen(true)}
					className="p-2 rounded-md bg-[#191919] text-[#ffe6b0] focus:outline-none"
				>
					<Bars3Icon className="h-6 w-6" />
				</button>
			</div>

			{mobileOpen && (
				<div
					className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
					onClick={() => setMobileOpen(false)}
				/>
			)}

			<aside
				className={clsx(
					"fixed z-50 flex h-full w-64 shrink-0 flex-col border-r border-[#23232a] bg-[#191919] p-6 transition-transform duration-300 md:static md:translate-x-0",
					mobileOpen ? "translate-x-0" : "-translate-x-full",
				)}
			>
				<div className="mb-4 flex shrink-0 items-center justify-between">
					<Link href="/home">
						<Image
							src="/logo_bright.svg"
							alt="Gwono"
							width={120}
							height={32}
							className="rounded-md"
						/>
					</Link>
					<button
						className="md:hidden p-2 rounded-md text-[#ffe6b0]"
						onClick={() => setMobileOpen(false)}
					>
						<XMarkIcon className="h-6 w-6" />
					</button>
				</div>

				<nav className="custom-scrollbar mb-4 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overflow-x-hidden pr-2 pb-4">
					{navigation.map((item) => {
						const canAccess = (navItem: typeof item) =>
							(navItem.superAdminOnly ? isSuperAdmin : true) &&
							(!navItem.permission ||
								isSuperAdmin ||
								hasPermission(navItem.permission));

						const visibleChildren = (item.children ?? []).filter(canAccess);
						const itemHasChildren = Boolean(item.children?.length);
						const shouldShow =
							canAccess(item) &&
							(!itemHasChildren || visibleChildren.length > 0);

						if (!shouldShow) return null;

						const hasChildren = visibleChildren.length > 0;
						const isExpanded = expandedItems.has(item.translationKey);
						const isActive = activeContext.itemKey === item.translationKey;

						const handleNavClick = (href: string) => {
							if (typeof window !== "undefined") {
								window.dispatchEvent(
									new CustomEvent("nav-click", { detail: { href } }),
								);
								if (href === "/dictionary") {
									sessionStorage.setItem("dictionary-clear-search", "1");
								}
								if (href === "/province") {
									sessionStorage.setItem("province-clear-pagination", "1");
								}
							}
						};

						if (hasChildren) {
							return (
								<div key={item.translationKey} className="flex flex-col">
									<button
										onClick={() => toggleExpanded(item.translationKey)}
										className={clsx(
											"flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition w-full",
											isActive
												? " text-white shadow"
												: "text-[#f5f5f5] hover:bg-[#23232a] hover:text-[#ffe6b0]",
										)}
									>
										<item.icon
											className={clsx(
												"h-6 w-6",
												isActive ? "text-[#ffe6b0]" : "text-[#ffe6b0]",
											)}
										/>
										<span className="flex-1 text-left">
											{t(item.translationKey)}
										</span>
										{isExpanded ? (
											<ChevronDownIcon className="h-5 w-5" />
										) : (
											<ChevronRightIcon className="h-5 w-5" />
										)}
									</button>
									{isExpanded && visibleChildren.length > 0 && (
										<div className="ml-4 mt-1 space-y-1">
											{visibleChildren.map((child) => {
												const isChildActive =
													activeContext.itemKey === item.translationKey &&
													activeContext.childKey === child.translationKey;
												return (
													<Link
														key={child.translationKey}
														href={child.href}
														onClick={() => {
															setMobileOpen(false);
															handleNavClick(child.href);
														}}
														className={clsx(
															"flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition",
															isChildActive
																? "bg-[#ffe6b0] text-black shadow"
																: "text-[#f5f5f5] hover:bg-[#23232a] hover:text-[#ffe6b0]",
														)}
													>
														<child.icon
															className={clsx(
																"h-5 w-5",
																isChildActive ? "text-black" : "text-[#ffe6b0]",
															)}
														/>
														{t(child.translationKey)}
													</Link>
												);
											})}
										</div>
									)}
								</div>
							);
						}
						return (
							<Link
								key={item.translationKey}
								href={item.href}
								onClick={() => {
									setMobileOpen(false);
									handleNavClick(item.href);
								}}
								className={clsx(
									"flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition",
									isActive
										? "bg-[#ffe6b0] text-black shadow"
										: "text-[#f5f5f5] hover:bg-[#23232a] hover:text-[#ffe6b0]",
								)}
							>
								<item.icon
									className={clsx(
										"h-6 w-6",
										isActive ? "text-black" : "text-[#ffe6b0]",
									)}
								/>
								{t(item.translationKey)}
							</Link>
						);
					})}
				</nav>

				<div className="mt-2 shrink-0 space-y-2 border-t border-white/10 pt-4">
					<Link
						href="/support"
						onClick={() => setMobileOpen(false)}
						className={clsx(
							"flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition w-full",
							pathname === "/support" || pathname.startsWith("/support/")
								? "bg-[#ffe6b0] text-black shadow"
								: "text-[#f5f5f5] hover:bg-[#23232a] hover:text-[#ffe6b0]",
						)}
					>
						<LifeBuoy
							className={clsx(
								"h-6 w-6",
								pathname === "/support" || pathname.startsWith("/support/")
									? "text-black"
									: "text-[#ffe6b0]",
							)}
						/>
						{t("sidebar.helpSupport")}
					</Link>
					{canViewSettings && (
						<Link
							href="/settings"
							onClick={() => setMobileOpen(false)}
							className={clsx(
								"flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition w-full",
								pathname === "/settings"
									? "bg-[#ffe6b0] text-black shadow"
									: "text-[#f5f5f5] hover:bg-[#23232a] hover:text-[#ffe6b0]",
							)}
						>
							<Settings
								className={clsx(
									"h-6 w-6",
									pathname === "/settings" ? "text-black" : "text-[#ffe6b0]",
								)}
							/>
							{t("sidebar.settings")}
						</Link>
					)}
					<button
						type="button"
						onClick={() => {
							setMobileOpen(false);
							void logout();
						}}
						className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-base font-medium text-red-400 transition hover:bg-[#23232a] hover:text-red-300"
					>
						<LogOut className="h-6 w-6 shrink-0" />
						{t("sidebar.logout")}
					</button>
				</div>
			</aside>
		</>
	);
}
