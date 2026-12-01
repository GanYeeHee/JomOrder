"use client";

import { useEffect, useState } from "react";
import { Moon, Sun, SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react";
import { sounds } from "@/utils/audio";

export function ThemeToggleButton({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    sounds.playTap();
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("jomorder_theme", next ? "dark" : "light");
    } catch {
      // ignore
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line-dark/20 dark:border-[#283046] bg-surface-soft dark:bg-[#161A26] text-ink hover:border-primary transition-[transform,box-shadow,background-color,border-color,color] cursor-pointer active:scale-95 ${className}`}
    >
      {dark ? (
        <Sun size={16} weight="bold" className="text-amber-400" />
      ) : (
        <Moon size={16} weight="bold" className="text-ink" />
      )}
    </button>
  );
}

export function SoundToggleButton({ className = "" }: { className?: string }) {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    setEnabled(sounds.isEnabled());
  }, []);

  const toggle = () => {
    const next = !enabled;
    sounds.setEnabled(next);
    setEnabled(next);
    if (next) sounds.playTap();
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={enabled ? "Mute UI sounds" : "Enable UI sounds"}
      title={enabled ? "Sound on" : "Sound muted"}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line-dark/20 dark:border-[#283046] bg-surface-soft dark:bg-[#161A26] text-ink hover:border-primary transition-[transform,box-shadow,background-color,border-color,color] cursor-pointer active:scale-95 ${className}`}
    >
      {enabled ? (
        <SpeakerHigh size={16} weight="bold" className="text-primary" />
      ) : (
        <SpeakerSlash size={16} weight="bold" className="text-muted" />
      )}
    </button>
  );
}
