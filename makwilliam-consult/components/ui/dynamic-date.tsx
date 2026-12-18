"use client";

import { useEffect, useState } from "react";

type DynamicDateProps = {
  format: "year" | "full";
  value?: string;
};

function useClientDateText(
  format: "year" | "full" | "iso",
  value?: string,
) {
  const [formattedDate, setFormattedDate] = useState("");

  useEffect(() => {
    const date = value ? new Date(value) : new Date();
    const text =
      format === "year"
        ? String(date.getFullYear())
        : format === "full"
          ? date.toLocaleDateString()
          : date.toISOString().split("T")[0];

    // This date is intentionally initialized after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFormattedDate(text);
  }, [format, value]);

  return formattedDate;
}

export function useTodayDate() {
  return useClientDateText("iso");
}

export function DynamicDate({ format, value }: DynamicDateProps) {
  const formattedDate = useClientDateText(format, value);

  return <span>{formattedDate}</span>;
}
