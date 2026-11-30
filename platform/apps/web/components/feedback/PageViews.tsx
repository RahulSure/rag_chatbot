"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { track } from "@/lib/track";

/** One page_view per route the visitor opens (see lib/track.ts for what is kept). */
export function PageViews() {
  const path = usePathname();
  useEffect(() => {
    if (path) track("page_view");
  }, [path]);
  return null;
}
