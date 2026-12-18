"use client";

import { useEffect, useState } from "react";

export function CurrentYear() {
  const [year, setYear] = useState<string | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear().toString());
  }, []);

  // Render a static fallback during SSR/prerender to prevent the build error
  if (!year) return <span>2025</span>;

  return <>{year}</>;
}