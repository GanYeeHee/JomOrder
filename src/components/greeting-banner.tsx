"use client";

import Link from "next/link";
import { ArrowRight, CookingPot, Receipt, Copy, Check } from "@phosphor-icons/react";
import { useState } from "react";
import { sounds } from "@/utils/audio";

/**
 * Hero greeting banner — the "first eye" of the dashboard.
 * Deep violet gradient (matches AuthShell panel), serif greeting,
 * live numbers woven into a sentence, one primary action.
 */
export function GreetingBanner({
  merchantName,
  storeName,
  storeSlug,
  published,
  todayPrepCount,
  pendingCount,
  onNavigate,
}: {
  merchantName: string;
  storeName: string;
  storeSlug: string;
  published: boolean;
  todayPrepCount: number;
  pendingCount: number;
  onNavigate: (href: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = merchantName.trim().split(/\s+/)[0] || "Boss";

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/s/${storeSlug}`);
      setCopied(true);
      sounds.playCheckoutSuccess();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <section className="relative overflow-hidden rounded-3xl border-2 border-ink bg-gradient-to-br from-[#2b1a5e] via-[#7047eb] to-[#a78bfa] text-white shadow-[4px_4px_0px_#18181b] dark:shadow-none">
      {/* decorative floating food emojis */}
      <div className="pointer-events-none absolute -right-4 -top-6 select-none text-[90px] opacity-30 blur-[1px]">
        🥧
      </div>
      <div className="pointer-events-none absolute right-24 top-16 select-none text-5xl opacity-20">
        🍮
      </div>
      <div className="pointer-events-none absolute -bottom-8 right-40 select-none text-[70px] opacity-20">
        🍜
      </div>

      <div className="relative p-7 sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/60">
          {new Date().toLocaleDateString("en-MY", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
        <h2 className="font-serif-display mt-2 text-3xl font-bold leading-tight sm:text-4xl">
          {greeting}, {firstName} 👋
        </h2>

        {/* Live sentence — the numbers ARE the message */}
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
          {pendingCount > 0 ? (
            <>
              You have{" "}
              <span className="font-tabular rounded-lg bg-white/15 px-2 py-0.5 font-bold text-white">
                {pendingCount} order{pendingCount > 1 ? "s" : ""}
              </span>{" "}
              waiting for confirmation, and{" "}
              <span className="font-tabular rounded-lg bg-white/15 px-2 py-0.5 font-bold text-white">
                {todayPrepCount} pcs
              </span>{" "}
              to prep today.
            </>
          ) : todayPrepCount > 0 ? (
            <>
              All orders confirmed ✨ —{" "}
              <span className="font-tabular rounded-lg bg-white/15 px-2 py-0.5 font-bold text-white">
                {todayPrepCount} pcs
              </span>{" "}
              on today&apos;s prep sheet.
            </>
          ) : (
            <>No orders yet today — your first order is one share away.</>
          )}
        </p>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              sounds.playTap();
              onNavigate("/dashboard/orders");
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#2b1a5e] shadow-[2px_2px_0px_#18181b] transition-transform hover:-translate-y-px active:translate-y-0.5 active:shadow-none cursor-pointer"
          >
            <CookingPot size={17} weight="bold" />
            View prep sheet
            <ArrowRight size={15} weight="bold" />
          </button>
          {published ? (
            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                copyLink();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-white/40 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white/10 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check size={16} weight="bold" className="text-emerald-300" />
                  Link copied!
                </>
              ) : (
                <>
                  <Copy size={16} weight="bold" />
                  Copy store link
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                sounds.playTap();
                onNavigate("/dashboard/settings");
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-amber-300 bg-amber-300/20 px-5 py-2.5 text-sm font-bold text-amber-200 transition-colors hover:bg-amber-300/30 cursor-pointer"
            >
              🚀 Publish your store
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
