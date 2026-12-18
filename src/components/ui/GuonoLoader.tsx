import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export default function GuonoLoader({
  className,
  imageClassName,
  label,
}: {
  className?: string;
  imageClassName?: string;
  label?: ReactNode;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex items-center justify-center", className)}
    >
      <Image
        src="/guono-load-light.gif"
        alt=""
        aria-hidden="true"
        width={180}
        height={180}
        className={cn(
          "h-36 w-36 object-contain sm:h-44 sm:w-44",
          imageClassName,
        )}
        unoptimized
        priority
      />
      <span className="sr-only">{label ?? "Loading..."}</span>
    </div>
  );
}
