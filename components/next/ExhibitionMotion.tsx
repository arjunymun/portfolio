"use client";

import { useEffect } from "react";
import { useCinematicMotion } from "../studio/useCinematicMotion";

export function ExhibitionMotion() {
  const active = useCinematicMotion();
  useEffect(() => {
    const main = document.querySelector<HTMLElement>(".portfolio-next");
    if (!main) return;
    main.dataset.motion = active ? "active" : "static";
    if (!active) return;
    const chapters = Array.from(
      main.querySelectorAll<HTMLElement>("section, .project-showcase"),
    );
    let frame = 0;
    function draw() {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      document.documentElement.style.setProperty(
        "--reading-progress",
        String(max > 0 ? scrollY / max : 0),
      );
      chapters.forEach((chapter) => {
        const rect = chapter.getBoundingClientRect();
        if (rect.top > innerHeight || rect.bottom < 0) return;
        const progress = Math.max(
          -1,
          Math.min(1, (innerHeight / 2 - rect.top) / innerHeight),
        );
        chapter.style.setProperty("--chapter-progress", String(progress));
      });
    }
    function update() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.documentElement.style.removeProperty("--reading-progress");
      chapters.forEach((chapter) =>
        chapter.style.removeProperty("--chapter-progress"),
      );
    };
  }, [active]);
  return null;
}
