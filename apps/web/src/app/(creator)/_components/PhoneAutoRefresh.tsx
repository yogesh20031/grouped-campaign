"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const REFRESH_EVERY_MS = 5_000;

// Inside the phone beside the brand screens, jobs and reviews change from the other side.
// A soft refresh picks them up without losing what the creator is doing on the page.
export function PhoneAutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => router.refresh(), REFRESH_EVERY_MS);
    return () => clearInterval(timer);
  }, [router]);
  return undefined;
}
