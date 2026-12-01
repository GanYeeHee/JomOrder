"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SignOut } from "@phosphor-icons/react/dist/ssr";

export function SignOutButton({ compact }: { compact?: boolean }) {
  const router = useRouter();
  if (compact) {
    return (
      <button
        aria-label="Log out"
        onClick={async () => {
          await createClient().auth.signOut();
          router.push("/login");
          router.refresh();
        }}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-violet-tint hover:text-ink"
      >
        <SignOut size={16} weight="bold" />
      </button>
    );
  }
  return (
    <button
      className="btn-outline mt-2 w-full text-xs"
      onClick={async () => {
        await createClient().auth.signOut();
        router.push("/login");
        router.refresh();
      }}
    >
      Log out
    </button>
  );
}
