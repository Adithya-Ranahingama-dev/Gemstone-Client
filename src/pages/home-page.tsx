import { useEffect, useRef, useState } from "react";

import { motion, useReducedMotion } from "framer-motion";

export function HomePage() {
  const [isNextVisible, setIsNextVisible] = useState(false);
  const isNextVisibleRef = useRef(false);
  const transitionLockRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();
  const transitionLockMs = 700;

  useEffect(() => {
    isNextVisibleRef.current = isNextVisible;
  }, [isNextVisible]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 8) {
        return;
      }

      event.preventDefault();

      if (transitionLockRef.current) {
        return;
      }

      const direction = event.deltaY > 0 ? 1 : -1;
      const currentlyShowingNext = isNextVisibleRef.current;

      if (
        (direction > 0 && currentlyShowingNext) ||
        (direction < 0 && !currentlyShowingNext)
      ) {
        return;
      }

      transitionLockRef.current = true;
      setIsNextVisible(direction > 0);
      window.setTimeout(() => {
        transitionLockRef.current = false;
      }, transitionLockMs);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <main className="relative h-screen w-full overflow-hidden bg-[#ffffff]">
      <motion.section
        className={`absolute inset-0 z-10 flex h-screen w-full items-center justify-center overflow-hidden bg-[#ffffff] px-8 ${
          isNextVisible ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-label="Next Section"
        initial={false}
        animate={{
          opacity: isNextVisible ? 1 : 0,
          scale: isNextVisible ? 1 : 1.03,
        }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                duration: 0.45,
                delay: 0.2,
                ease: [0.22, 1, 0.36, 1],
              }
        }
      >
        <div className="max-w-2xl text-center">
          <p className="font-['DM_Sans',sans-serif] text-xs tracking-[0.16em] text-[#1a1a1a] uppercase">
            Curated Intelligence
          </p>
          <h2 className="mt-4 font-['Cormorant_Garamond',serif] text-[clamp(2.8rem,7vw,6.4rem)] leading-[0.9] font-[400] text-[#0d0d0d]">
            A Dissolve-Driven Product Experience
          </h2>
          <p className="mx-auto mt-6 max-w-xl font-['DM_Sans',sans-serif] text-[14px] leading-[1.8] text-[#1a1a1a]">
            Every scroll gesture advances one full scene. Sections fade in and
            out in place, creating a cinematic page-turn rhythm instead of
            continuous feed-like movement.
          </p>
        </div>
      </motion.section>

      <motion.section
        className={`absolute inset-0 z-20 h-screen w-full overflow-hidden bg-[#ffffff] ${
          isNextVisible ? "pointer-events-none" : "pointer-events-auto"
        }`}
        aria-label="Natural Rarity"
        initial={false}
        animate={{
          opacity: isNextVisible ? 0 : 1,
          scale: isNextVisible ? 0.97 : 1,
        }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                duration: 0.42,
                delay: 0.18,
                ease: [0.22, 1, 0.36, 1],
              }
        }
      >
        <div className="pointer-events-none absolute top-[14%] right-0 left-0 z-10 overflow-hidden max-[900px]:top-[17%] max-[640px]:top-[15%]">
          <h1
            className="mx-auto flex w-full max-w-[98vw] items-baseline justify-center gap-[0.22em] px-6 font-['Cormorant_Garamond',serif] text-[clamp(5rem,11vw,14rem)] leading-[0.84] font-[400] tracking-[0.02em] text-[#0d0d0d] uppercase max-[900px]:text-[clamp(3.9rem,14vw,8.5rem)] max-[640px]:flex-col max-[640px]:items-start max-[640px]:gap-[0.02em] max-[640px]:text-[clamp(3rem,16vw,5.4rem)]"
            aria-label="Natural Rarity"
          >
            <motion.span
              className="inline-block"
              initial={false}
              animate={{
                x: isNextVisible ? "-55vw" : 0,
                opacity: isNextVisible ? 0 : 1,
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.45,
                      delay: 0.15,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
            >
              Natural
            </motion.span>
            <motion.span
              className="inline-block"
              initial={false}
              animate={{
                x: isNextVisible ? "55vw" : 0,
                opacity: isNextVisible ? 0 : 1,
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.45,
                      delay: 0.15,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
            >
              Rarity
            </motion.span>
          </h1>
        </div>

        <div className="pointer-events-none absolute bottom-[9vh] left-1/2 z-30 -translate-x-1/2 max-[900px]:bottom-[8vh] max-[640px]:bottom-[6vh]">
          <div className="h-[64vh] max-[900px]:h-[58.4vh] max-[640px]:h-[52.8vh]">
            <motion.img
              src="/sapphire.png"
              alt="Faceted teardrop gemstone"
              className="h-[80vh] w-auto max-w-[90vw] object-contain max-[900px]:h-[73vh] max-[640px]:h-[66vh] max-[640px]:max-w-[98vw]"
              initial={prefersReducedMotion ? false : { y: 120, opacity: 0 }}
              animate={
                isNextVisible ? { y: -220, opacity: 0 } : { y: 0, opacity: 1 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : isNextVisible
                    ? { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
                    : { duration: 0.9, ease: [0.2, 0.9, 0.2, 1] }
              }
              loading="eager"
            />
          </div>
        </div>
      </motion.section>
    </main>
  );
}
