import React from "react";
import { initials } from "../model/format";

const CommunityAvatar = ({
  name,
  src,
  className = "h-9 w-9",
}: {
  name?: string | null;
  src?: string | null;
  className?: string;
}) => {
  if (src) {
    return (
      <span
        className={`inline-flex shrink-0 overflow-hidden rounded-full bg-[#2a2a2a] ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={name ?? ""}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#2a2a2a] text-xs font-semibold text-gray-200 ${className}`}
    >
      {initials(name)}
    </span>
  );
};

export default CommunityAvatar;
