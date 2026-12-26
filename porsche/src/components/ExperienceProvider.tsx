"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MODE_PRESETS, type DriveMode } from "@/data/modes";
import { engineAudio } from "@/lib/engineAudio";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { setLenis } from "@/lib/scroll";

type ExperienceContextValue = {
  mode: DriveMode;
  setMode: (mode: DriveMode) => void;
  soundOn: boolean;
  toggleSound: () => void;
  reducedMotion: boolean;
  motionReady: boolean;
  ignitionDone: boolean;
  completeIgnition: () => void;
};

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const { reduced, ready } = usePrefersReducedMotion();
  const [mode, setModeState] = useState<DriveMode>("sport");
  const [soundOn, setSoundOn] = useState(false);
  const [ignitionDone, setIgnitionDone] = useState(false);

  const completeIgnition = useCallback(() => setIgnitionDone(true), []);

  // Skip the ignition sequence for visitors who ask for reduced motion.
  useEffect(() => {
    if (ready && reduced) setIgnitionDone(true);
  }, [ready, reduced]);

  // Reflect the selected driving mode on the root element.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.mode = mode;
  }, [mode]);

  // Lock document scrolling while the ignition sequence is on screen.
  useEffect(() => {
    document.documentElement.classList.toggle("is-locked", !ignitionDone);
    return () => document.documentElement.classList.remove("is-locked");
  }, [ignitionDone]);

  // Smooth scrolling + ScrollTrigger sync, started after ignition.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (!ignitionDone) return;
    let lenis: Lenis | null = null;
    let raf: ((time: number) => void) | null = null;

    if (!reduced) {
      lenis = new Lenis({
        lerp: 0.085,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.5,
        smoothWheel: true,
        syncTouch: false,
      });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      raf = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    ScrollTrigger.refresh();
    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 700);

    return () => {
      window.clearTimeout(refreshTimer);
      if (raf) gsap.ticker.remove(raf);
      lenis?.destroy();
      setLenis(null);
    };
  }, [ignitionDone, reduced]);

  const setMode = useCallback((next: DriveMode) => {
    setModeState(next);
    engineAudio.blip(next);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      if (next) {
        void engineAudio.enable().then((ok) => {
          if (ok) engineAudio.blip(mode);
        });
      } else {
        engineAudio.disable();
      }
      return next;
    });
  }, [mode]);

  // Stop audio if the tab is hidden.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) engineAudio.setTrack(false);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const value = useMemo<ExperienceContextValue>(
    () => ({
      mode,
      setMode,
      soundOn,
      toggleSound,
      reducedMotion: reduced,
      motionReady: ready,
      ignitionDone,
      completeIgnition,
    }),
    [mode, setMode, soundOn, toggleSound, reduced, ready, ignitionDone, completeIgnition],
  );

  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>;
}

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) throw new Error("useExperience must be used inside ExperienceProvider");
  return ctx;
}

export function modePreset(mode: DriveMode) {
  return MODE_PRESETS[mode];
}
