"use client";

import { useState } from "react";
import { safeNext } from "@/utils/url";
import { unlockTab } from "@/lib/tab-access";
import Button from "@/components/ui/Button";

type HomeHeroGateProps = {
  /** The password was right and the cookie is set: the hero takes it from here (no reload) */
  onUnlock: () => void;
};

// Pre-launch gate (PRD-055): the glass password card over the hero film. A correct password sets the access cookie
// (see /api/site-access) and unlocks this tab for the hour. With ?next= (a shared link opened while locked) it goes
// to that page; otherwise the hero lets the visitor in where they are, the film still playing.
const HomeHeroGate = ({ onUnlock }: HomeHeroGateProps) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return setError("Enter the password");

    setPending(true);
    setError("");
    try {
      const res = await fetch("/api/site-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        // Unlock this tab for as long as the cookie lasts (a new tab asks again — see lib/tab-access)
        const { maxAge } = (await res.json()) as { maxAge: number };
        unlockTab(maxAge);
        const next = safeNext(new URLSearchParams(window.location.search).get("next"));
        // A full load to the page the visitor first asked for (a shared product link opens that product)
        if (next !== "/") return window.location.replace(next);
        return onUnlock();
      }
      setError("That password isn't right");
    } catch {
      setError("Couldn't connect — please try again");
    }
    setPending(false);
  };

  return (
    <div className="home-hero__gate absolute inset-0 z-2">
      {/* Soft shade at the foot so the glass card's white type reads over any frame */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/50 to-transparent" />

      {/* Glass card sits low so the film stays the focus */}
      <div className="absolute inset-x-0 bottom-0 flex justify-center px-(--spacing-gutter) pb-6 md:pb-10">
        <div className="w-full max-w-sm bg-white/5 p-5 text-center text-white backdrop-blur-xs backdrop-saturate-150 md:p-6">
          <h2 className="primary-font text-3xl font-normal uppercase leading-none md:text-4xl">Coming soon</h2>
          <p className="mt-2 text-xs text-white/75 md:text-sm">Enter the password to preview the site.</p>

          <form noValidate onSubmit={submit} className="mt-5 flex flex-col gap-3">
            <div>
              <label htmlFor="site-password" className="sr-only">
                Password
              </label>
              <input
                id="site-password"
                type="password"
                autoComplete="current-password"
                autoFocus
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "site-password-error" : undefined}
                className={`h-12 w-full rounded-none border bg-white/10 px-4 text-center text-sm text-white outline-none transition-colors duration-300 placeholder:text-white/60 ${
                  error ? "border-red-300" : "border-white/30 hover:border-white/60 focus:border-white"
                }`}
              />
              {error && (
                <p id="site-password-error" role="alert" className="mt-1.5 text-xs text-red-200">
                  {error}
                </p>
              )}
            </div>
            <Button type="submit" disabled={pending} className="w-full">
              {pending ? "Checking…" : "Enter"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default HomeHeroGate;
