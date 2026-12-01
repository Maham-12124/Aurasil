"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";

const MESSAGES = [
  `♥ At ${BRAND_NAME}, what you see is exactly what you get ♥`,
  "Chat with us, we're happy to assist you",
  "Premium imported handbags & watches",
];

const DISMISS_KEY = "ffb-topbar-dismissed";
const listeners = new Set<() => void>();

function readDismissed() {
  try {
    return sessionStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false; // storage unavailable: just show the bar
  }
}

function dismiss() {
  try {
    sessionStorage.setItem(DISMISS_KEY, "1");
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function TopBar() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  // Server render always shows the bar; the client then hides it if the
  // visitor already closed it this session.
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => false);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIndex((i) => (i + 1) % MESSAGES.length);
        setVisible(true);
      }, 250);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  if (dismissed) return null;

  return (
    <div className="relative bg-gold text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-center px-10 py-2.5 sm:px-12">
        <p
          className="text-center text-[11px] uppercase leading-relaxed tracking-[0.18em] transition-opacity duration-300 sm:text-xs"
          style={{ opacity: visible ? 1 : 0 }}
        >
          {MESSAGES[index]}
        </p>
      </div>
      <button
        onClick={dismiss}
        aria-label="Close announcement"
        className="absolute right-3 top-1/2 -translate-y-1/2 opacity-90 hover:opacity-100 sm:right-5"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
