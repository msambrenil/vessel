"use client";

import React, { useMemo } from "react";
import Link from "@/lib/navigation/router";
import { ExternalLink } from "lucide-react";
import { parseMessageLinks } from "@/lib/groups/linkParser";

interface GroupMessageTextProps {
  text: string;
  isMine?: boolean;
}

/**
 * Renders plain-text group messages with safe clickable HTTP/HTTPS links.
 */
export const GroupMessageText: React.FC<GroupMessageTextProps> = React.memo(
  ({ text, isMine = false }) => {
    const segments = useMemo(() => parseMessageLinks(text), [text]);

    const linkClass = isMine
      ? "underline decoration-1 underline-offset-2 break-all inline-flex items-center gap-1 font-medium text-white hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded"
      : "underline decoration-1 underline-offset-2 break-all inline-flex items-center gap-1 font-medium text-[var(--vessel-accent-ink)] hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded";

    return (
      <p className="text-[14px] leading-relaxed whitespace-pre-wrap break-words">
        {segments.map((seg, idx) => {
          if (seg.type === "text") {
            return <React.Fragment key={idx}>{seg.value}</React.Fragment>;
          }

          if (seg.isInternal) {
            let internalPath = seg.href;
            try {
              const parsed = new URL(seg.href);
              internalPath = `${parsed.pathname}${parsed.search}${parsed.hash}`;
            } catch {}
            return (
              <Link key={idx} href={internalPath} className={linkClass}>
                <span>{seg.label}</span>
              </Link>
            );
          }

          return (
            <a
              key={idx}
              href={seg.href}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className={linkClass}
            >
              <span>{seg.label}</span>
              <ExternalLink className="w-3 h-3 shrink-0 inline" aria-hidden="true" />
            </a>
          );
        })}
      </p>
    );
  }
);

GroupMessageText.displayName = "GroupMessageText";
