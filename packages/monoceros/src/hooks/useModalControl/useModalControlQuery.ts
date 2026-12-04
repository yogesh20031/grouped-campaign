"use client";

import { useEffect, useState } from "react";

export const useModalControlQuery = <HasState extends boolean = false>(
  action_name: string,
  {
    openBehaviour = "push",
    closeBehaviour = "replace",
    key = "modal",
    onlyExplicitOpen,
    hasState,
  }: {
    openBehaviour?: "push" | "replace";
    closeBehaviour?: "push" | "replace";
    key?: string;
    onlyExplicitOpen?: boolean;
    hasState?: HasState;
  } = {},
) => {
  const getOpenSheet = () => {
    if (typeof window === "undefined") return null;
    const params = new URLSearchParams(window?.location?.search);
    return params.get(key);
  };

  const [openSheet, setOpenSheetInternal] = useState<string | null>(
    getOpenSheet(),
  );

  useEffect(() => {
    const handlePopState = () => {
      setOpenSheetInternal(getOpenSheet());
    };

    window?.addEventListener("popstate", handlePopState);

    return () => {
      window?.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const [open_action, state] = hasState
    ? (openSheet?.split(":") ?? [])
    : [openSheet];

  const set = (open: boolean | (HasState extends true ? string : boolean)) => {
    const behaviour = open ? openBehaviour : closeBehaviour;
    const newValue = open
      ? [action_name, ...(typeof open === "string" ? [open] : [])].join(":")
      : null;

    const params = new URLSearchParams(window?.location?.search);
    if (newValue) {
      params.set(key, newValue);
    } else {
      params.delete(key);
    }

    const newSearch = params.toString() ? `?${params.toString()}` : "";
    const newUrl =
      window?.location?.pathname + newSearch + window?.location?.hash;

    if (behaviour === "push") {
      window?.history?.pushState({}, "", newUrl);
    } else {
      window?.history?.replaceState({}, "", newUrl);
    }

    setOpenSheetInternal(getOpenSheet());
  };

  return {
    control: {
      open: open_action === action_name,
      onOpenChange: (open: boolean) => {
        if (open && onlyExplicitOpen) return;
        set(open);
      },
    },
    state: (typeof state === "string"
      ? state
      : openSheet) as HasState extends true
      ? string | boolean | null
      : boolean | null,
    set,
  };
};
