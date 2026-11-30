"use client";

import { useState } from "react";
import Image from "next/image";
import { safeNext } from "@/utils/url";
import { unlockTab } from "@/lib/tab-access";
import Button from "@/components/ui/Button";

// Full-screen campaign film with the logo on top and a glass password card near the bottom.
// A correct password sets the access cookie (see /api/site-access) and unlocks this tab for the hour, then loads the page the visitor asked
// for; on the home page the loader asks how to enter — with sound or without.
const ComingSoon = () => {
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
        // A full load, not a client navigation, so the site boots fresh behind the loader — on the page the
        // visitor first asked for (a shared product link opens that product), else the home page
        window.location.replace(safeNext(new URLSearchParams(window.location.search).get("next")));
        return;
      }
      setError("That password isn't right");
    } catch {
      setError("Couldn't connect — please try again");
    }
    setPending(false);
  };

  return (
    <section className="coming-soon relative h-svh w-full overflow-hidden bg-deep">
      <video
        src="/videos/home_hero_video.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        className="absolute inset-0 size-full object-cover"
      />
      {/* Soft shade at the top so the white logo always reads */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-black/40 to-transparent" />

      <header className="absolute inset-x-0 top-0 z-1 flex justify-center pt-8 md:pt-10">
        <Image src="/logo.svg" alt="BIRELLE" width={1307} height={127} priority className="h-auto w-40 md:w-56" />
      </header>

      {/* Soft shade at the foot so the glass card's white type reads over any frame */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/50 to-transparent" />

      {/* Glass card sits low so the film stays the focus */}
      <div className="absolute inset-x-0 bottom-0 flex justify-center px-(--spacing-gutter) pb-6 md:pb-10">
        <div className="w-full max-w-sm  bg-white/5 p-5 text-center text-white backdrop-blur-xs backdrop-saturate-150 md:p-6">
          <h1 className="primary-font text-3xl font-normal uppercase leading-none md:text-4xl">Coming soon</h1>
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
    </section>
  );
};

export default ComingSoon;
