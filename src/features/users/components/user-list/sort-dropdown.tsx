"use client";

import { ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";

type SortDropdownProps = {
	label: string;
	options: { value: string; label: string }[];
	value: string;
	onChange: (value: string) => void;
};

export default function SortDropdown({
	label,
	options,
	value,
	onChange,
}: SortDropdownProps) {
	const [open, setOpen] = useState(false);
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!open) return;

		const handleClickOutside = (event: MouseEvent) => {
			if (ref.current && !ref.current.contains(event.target as Node)) {
				setOpen(false);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, [open]);

	return (
		<div
			ref={ref}
			role="button"
			tabIndex={0}
			aria-haspopup="listbox"
			aria-expanded={open}
			onClick={() => setOpen(!open)}
			onKeyDown={(e) => {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					setOpen(!open);
				} else if (e.key === "Escape") {
					setOpen(false);
				}
			}}
			className="relative flex h-9 min-w-30 cursor-pointer items-center justify-between gap-2 rounded-lg bg-gray-txt-100 px-3 text-sm outline-none ring-foreground-50 focus:ring-1"
		>
			<p>
				<span className="text-gray-400 mr-2">{label}:</span>
				{options.find((o) => o.value === value)?.label || label}
			</p>
			<ChevronDown className="h-4 w-4 shrink-0" />

			{open && (
				<div
					role="listbox"
					className="absolute top-full left-0 z-10 mt-2 max-h-60 w-full overflow-y-auto overscroll-contain rounded-lg bg-secondary-bg shadow-lg transition-all ease-in-out custom-scrollbar"
				>
					{options.map((item) => (
						<button
							key={item.value}
							role="option"
							aria-selected={item.value === value}
							onClick={() => {
								onChange(item.value);
								setOpen(false);
							}}
							className="w-full text-left px-3 py-2 text-sm hover:bg-gray-txt-100 cursor-pointer"
						>
							{item.label}
						</button>
					))}
				</div>
			)}
		</div>
	);
}
