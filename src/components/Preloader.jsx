"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import cpu from "../../public/cpu.svg";

function waitForPageReady() {
  const tasks = [];

  if (document.fonts?.ready) {
    tasks.push(document.fonts.ready);
  }

  if (document.readyState === "complete") {
    tasks.push(Promise.resolve());
  } else {
    tasks.push(
      new Promise((resolve) => {
        window.addEventListener("load", resolve, { once: true });
      })
    );
  }

  return Promise.all(tasks);
}

export default function Preloader() {
  const [phase, setPhase] = useState("loading");
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const rafRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = "hidden";

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const minDuration = reducedMotion ? 300 : 900;

    let cancelled = false;
    let progressTimer;

    const tickProgress = () => {
      if (cancelled) return;

      const target = progressRef.current < 90 ? 90 : 98;
      setProgress((current) => {
        const next = current + (target - current) * 0.08;
        return next >= target ? target : next;
      });

      progressTimer = window.setTimeout(tickProgress, 80);
    };

    tickProgress();

    const finish = async () => {
      const start = performance.now();

      await waitForPageReady();
      if (cancelled) return;

      const elapsed = performance.now() - start;
      if (elapsed < minDuration) {
        await new Promise((resolve) =>
          setTimeout(resolve, minDuration - elapsed)
        );
      }
      if (cancelled) return;

      progressRef.current = 100;
      setProgress(100);

      await new Promise((resolve) => setTimeout(resolve, reducedMotion ? 80 : 350));
      if (cancelled) return;

      setPhase("exit");

      const exitDelay = reducedMotion ? 120 : 650;
      rafRef.current = window.setTimeout(() => {
        setPhase("hidden");
        document.body.style.overflow = "";
      }, exitDelay);
    };

    finish();

    return () => {
      cancelled = true;
      clearTimeout(progressTimer);
      clearTimeout(rafRef.current);
      document.body.style.overflow = "";
    };
  }, []);

  if (phase === "hidden") return null;

  return (
    <div
      className={`fixed inset-0 z-9999 flex items-center justify-center bg-white bg-[linear-gradient(180deg,rgb(115,188,230)_0%,rgb(177,216,239)_47%,rgb(255,255,255)_100%)] transition-[opacity,visibility] duration-600 ease-out motion-reduce:duration-100 ${
        phase === "exit" ? "invisible pointer-events-none opacity-0" : ""
      }`}
      role="status"
      aria-live="polite"
      aria-label="Loading page"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[url('/bg-ai.svg')] bg-cover bg-top bg-no-repeat opacity-35"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col items-center gap-3 p-8 text-center">
        <div className="flex size-16 animate-[preloader-pulse_1.8s_ease-in-out_infinite] items-center justify-center rounded-full border border-[#053447]/10 bg-white/55 shadow-[0_12px_32px_rgba(5,52,71,0.12)] motion-reduce:animate-none">
          <Image src={cpu} alt="" width={32} height={32} className="size-7" priority />
        </div>

        <span className="bg-linear-to-r from-[#2EAADB] to-[#053447] bg-clip-text text-[clamp(1.5rem,4vw,2rem)] font-bold tracking-wide text-transparent">
          Medical
        </span>
        <span className="text-[clamp(0.75rem,2vw,0.9rem)] font-semibold text-[#053447]/80">
          AI-Powered NCLEX Prep
        </span>

        <div
          className="mt-2 h-1.5 w-[min(16rem,70vw)] overflow-hidden rounded-full bg-[#053447]/10"
          aria-hidden="true"
        >
          <div
            className="h-full w-full origin-left rounded-full bg-linear-to-r from-[#2EAADB] to-[#053447] transition-transform duration-200 ease-out motion-reduce:transition-none"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>

        <span className="text-xs font-semibold tabular-nums text-secondary-text">
          {Math.round(progress)}%
        </span>
      </div>
    </div>
  );
}
