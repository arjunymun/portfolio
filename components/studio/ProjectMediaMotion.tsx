"use client";

import {
  AnimatePresence,
  LazyMotion,
  domAnimation,
  m,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { RefObject } from "react";
import type { ShowcaseView } from "@/lib/studio";
import { ScreenshotDetail, ScreenshotImage } from "./ProjectMedia";

export default function ProjectMediaMotion({
  view,
  target,
}: {
  view: ShowcaseView;
  target: RefObject<HTMLDivElement | null>;
}) {
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "end start"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 32,
    mass: 0.7,
  });
  const rotation = useTransform(progress, [0, 0.5, 1], [2, 0, -1.5]);
  const offset = useTransform(progress, [0, 0.5, 1], [18, 0, -18]);
  return (
    <LazyMotion features={domAnimation} strict>
      <m.div
        className="showcase-screen"
        data-motion-state="animated"
        style={{ rotateX: rotation, y: offset }}
      >
        <AnimatePresence initial={false} mode="sync">
          <m.div
            key={view.label}
            className="showcase-image"
            initial={{
              opacity: 0,
              x: 42,
              scale: 1.035,
              clipPath: "inset(0 0 0 7%)",
            }}
            animate={{
              opacity: 1,
              x: 0,
              scale: 1,
              clipPath: "inset(0 0 0 0%)",
            }}
            exit={{
              opacity: 0,
              x: -24,
              scale: 0.99,
              transition: { duration: 0.26 },
            }}
            transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
          >
            <ScreenshotImage view={view} />
          </m.div>
        </AnimatePresence>
      </m.div>
      <AnimatePresence initial={false}>
        <m.div
          key={`${view.label}-detail`}
          className="showcase-detail"
          aria-hidden
          initial={{ opacity: 0, x: 28, y: 12, clipPath: "inset(0 0 10% 0)" }}
          animate={{ opacity: 1, x: 0, y: 0, clipPath: "inset(0 0 0% 0)" }}
          exit={{ opacity: 0, transition: { duration: 0.18 } }}
          transition={{ duration: 0.62, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        >
          <ScreenshotDetail view={view} />
        </m.div>
      </AnimatePresence>
    </LazyMotion>
  );
}
