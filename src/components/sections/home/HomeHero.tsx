"use client";

import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { RiArrowDownSLine, RiPauseFill, RiPlayFill } from "@remixicon/react";
import { LOADER_ENABLED, useLoader } from "@/components/providers/LoaderProvider";
import { useSiteLocked } from "@/hooks/useSiteLocked";
import { setSiteLocked } from "@/lib/tab-access";
import HomeHeroGate from "./HomeHeroGate";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Layout position of an element, ignoring any transforms on it (offset* skip transforms)
const layoutRect = (el: HTMLElement) => {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, width: el.offsetWidth };
};

type HomeHeroProps = {
  /** No live access cookie: the server sent the hero alone (PRD-055) */
  locked?: boolean;
};

const HomeHero = ({ locked = false }: HomeHeroProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  // With the loader off the film wants its sound on, until the visitor sets the sound or scrolls the film away
  const soundWantedRef = useRef(!LOADER_ENABLED);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const { isLoaded, entry } = useLoader();
  // Under the loader the film only buffers; coming back to the page later it autoplays muted as usual
  const [hadEnteredAtMount] = useState(entry !== null);

  // Pre-launch gate (PRD-055): locked by the server (no access cookie) or by this tab (lib/tab-access), the hero
  // is the password page. Unlocking here lets the visitor in where they are: the film never stops.
  const router = useRouter();
  const siteLocked = useSiteLocked();
  const [unlocked, setUnlocked] = useState(false);
  const [, startRefresh] = useTransition();
  const isGated = !unlocked && (locked || siteLocked);

  // The film may already show a frame (or have failed) before hydration, when React wasn't yet listening
  const attachVideo = (video: HTMLVideoElement | null) => {
    videoRef.current = video;
    if (video && (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA || video.error)) setIsVideoReady(true);
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play();
    else video.pause();
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    soundWantedRef.current = false;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  // Locked by the server: mark the page locked, so the header, loader and footer stay out of the way
  useLayoutEffect(() => {
    if (locked) setSiteLocked(true);
  }, [locked]);

  // Locked, there's no loader to start the film: it plays muted behind the card
  useEffect(() => {
    if (isGated) videoRef.current?.play().catch(() => {});
  }, [isGated]);

  // Unlocked and every section below is in (straight away for a tab lock; after the refresh for a server lock):
  // the page is taller now, so scroll positions and the wordmark dock are measured again
  useEffect(() => {
    if (!unlocked || locked) return;
    const frame = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      window.lenis?.resize();
    });
    return () => cancelAnimationFrame(frame);
  }, [unlocked, locked]);

  const { contextSafe } = useGSAP({ scope: sectionRef });

  // Right password: the card fades, the header comes in over the still-playing film, and the server renders the
  // rest of the page under it (now that the cookie is set) without a reload
  const unlock = contextSafe(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    gsap
      .timeline()
      .to(".home-hero__gate", { autoAlpha: 0, duration: 0.6, ease: "power2.inOut" })
      .call(() => {
        if (header) gsap.set(header, { autoAlpha: 0 });
        setSiteLocked(false);
        setUnlocked(true);
        if (locked) startRefresh(() => router.refresh());
      })
      .to(header, { autoAlpha: 1, duration: 0.8, ease: "power2.out", clearProps: "opacity,visibility" });
  });

  // Entering from the loader starts the film from its first frame, with sound if that was the choice;
  // if the browser refuses the sound, it plays muted
  useEffect(() => {
    const video = videoRef.current;
    if (!video || entry === null || hadEnteredAtMount) return;
    video.currentTime = 0;
    video.muted = entry !== "sound";
    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => {});
    });
  }, [entry, hadEnteredAtMount]);

  // Loader off (LoaderProvider): the film starts with its sound on. Browsers refuse sound until the visitor has
  // clicked, tapped or typed, so then it plays muted and the sound comes on with their first interaction (on the
  // locked hero, usually the password) — unless they've set the sound themselves or scrolled the film away first.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !soundWantedRef.current) return;
    let active = true;
    const events = ["pointerdown", "keydown", "touchend"] as const;

    const withSound = () => {
      video.muted = false;
      return video.play();
    };
    const silent = () => {
      video.muted = true;
      video.play().catch(() => {});
    };
    const stop = () => events.forEach((type) => window.removeEventListener(type, onGesture, true));
    const onGesture = (e: Event) => {
      stop();
      // A click on the sound control is the visitor's own choice; it decides
      if (e.target instanceof Element && e.target.closest(".home-hero__sound")) return;
      if (soundWantedRef.current) withSound().catch(silent);
    };

    withSound().catch(() => {
      silent();
      if (active && soundWantedRef.current) events.forEach((type) => window.addEventListener(type, onGesture, true));
    });
    return () => {
      active = false;
      stop();
    };
  }, []);

  // Intro — the video is full screen from the start; only the text over it comes in, held hidden under the loader
  useGSAP(
    () => {
      const wordmark = wordmarkRef.current;
      const film = gsap.utils.toArray<HTMLElement>(".home-hero__film-item");
      const cue = ".home-hero__scroll";

      if (!isLoaded) {
        gsap.set([wordmark, ...film, cue], { autoAlpha: 0 });
        return;
      }

      // fromTo, not to: on a client-side route change (loader already done) or after the !isLoaded set is
      // reverted, everything is already at full opacity, so a plain .to(1) would have nothing to animate
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .fromTo(
          wordmark,
          { autoAlpha: 0, y: 40, filter: "blur(8px)" },
          { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.6, clearProps: "transform,filter" },
          0.5,
        )
        .fromTo(film, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.12 }, 0.5)
        // Opacity only: the cue's own nudge animation owns its transform
        .fromTo(cue, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1, ease: "power2.out" }, 0.9);
    },
    { scope: sectionRef, dependencies: [isLoaded] },
  );

  // Sound switches itself off once the hero scrolls out of view; it stays off until turned back on
  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom top",
        onLeave: () => {
          soundWantedRef.current = false;
          const video = videoRef.current;
          if (!video || video.muted) return;
          video.muted = true;
          setMuted(true);
        },
      });
    },
    { scope: sectionRef },
  );

  // Wordmark docks into the header logo slot as soon as scrolling starts, and undocks back at the top.
  // It stays fixed, so the page scrolling under it never throws the landing spot off.
  useGSAP(
    () => {
      const logo = wordmarkRef.current?.querySelector("img");
      const target = document.querySelector<HTMLElement>(".site-header__logo img");
      if (!logo || !target) return;

      gsap.fromTo(
        logo,
        { x: 0, y: 0, scale: 1 },
        {
          x: () => layoutRect(target).x - layoutRect(logo).x,
          y: () => layoutRect(target).y - layoutRect(logo).y,
          scale: () => layoutRect(target).width / layoutRect(logo).width,
          transformOrigin: "0 0",
          duration: 0.5,
          ease: "power3.inOut",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 1,
            toggleActions: "play none none reverse",
            invalidateOnRefresh: true,
          },
        },
      );

      // Turns dark with the header once it goes white (same 30% threshold as the header)
      gsap.fromTo(logo, { filter: "invert(0)" }, {
        filter: "invert(1)",
        duration: 0.3,
        ease: "none",
        scrollTrigger: { trigger: sectionRef.current, start: "top -30%", toggleActions: "play none none reverse" },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} id="home-hero" data-hero data-locked={isGated || undefined} className="home-hero relative h-screen bg-white">
      {/* Video layer — full screen from the start; a dark skeleton sweeps until the film can play, then it fades in */}
      <div
        className="home-hero__media img-skeleton img-skeleton--dark absolute inset-0 overflow-hidden bg-ink"
        data-loaded={isVideoReady || undefined}
      >
        <video
          ref={attachVideo}
          loop autoPlay={hadEnteredAtMount} preload="auto" muted playsInline
          className={`cover ${isVideoReady ? "opacity-100" : "opacity-0"}`}
          src="/videos/home_hero_video.mp4"
          // The skeleton ends on the first frame, or if the film can't load at all (rather than sweeping for good)
          onLoadedData={() => setIsVideoReady(true)}
          onCanPlay={() => setIsVideoReady(true)}
          onError={() => setIsVideoReady(true)}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
          onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
        />
        {/* Caption, controls and scroll cue wait behind the password card, then fade in */}
        <div className={`home-hero__chrome absolute inset-0 transition-opacity duration-700 ${isGated ? "invisible opacity-0" : "opacity-100"}`}>
          {/* Film caption + playback controls */}
          <div className="home-hero__film secondary-font absolute inset-x-0 bottom-16 z-1 md:bottom-6">
            {/* One line on every screen: on phones the caption gives way (ellipsis) and the controls never wrap */}
            <div className="container flex items-center justify-between gap-4 whitespace-nowrap text-[0.625rem] uppercase leading-none text-white md:gap-6 md:text-xs">
              <p className="home-hero__film-item min-w-0 truncate font-medium tracking-[0.12em] md:tracking-[0.2em]">
                Autumn Winter 2026 — The Film
              </p>
              <div className="home-hero__film-item flex shrink-0 items-center gap-4 tracking-wide md:gap-6">
                <button type="button" onClick={togglePlay} className="flex items-center gap-1 uppercase md:gap-1.5">
                  {paused ? <RiPlayFill size={14} /> : <RiPauseFill size={14} />}
                  {paused ? "Play" : "Pause"}
                </button>
                <button type="button" onClick={toggleSound} aria-pressed={!muted} className="home-hero__sound uppercase">
                  {muted ? "Sound Off" : "Sound On"}
                </button>
              </div>
            </div>
          </div>
          {/* Scroll cue */}
          <div
            aria-hidden="true"
            className="home-hero__scroll center absolute inset-x-0 bottom-6 mx-auto size-8 animate-nudge text-white"
          >
            <RiArrowDownSLine size={20} />
          </div>
        </div>
      </div>

      {isGated && <HomeHeroGate onUnlock={unlock} />}

      {/* Wordmark — fixed above the header so it can dock into the logo slot; the header hides its own logo on this page */}
      <div ref={wordmarkRef} aria-hidden="true" className="home-hero__wordmark pointer-events-none fixed inset-x-0 top-0 z-51" style={{ opacity: 0, visibility: "hidden" }}>
        <div className="container pt-header">
          <img src="/logo.svg" alt="Birelle" width={1307} height={127} className="block h-auto w-full" />
        </div>
      </div>
    </section>
  );
};

export default HomeHero;
