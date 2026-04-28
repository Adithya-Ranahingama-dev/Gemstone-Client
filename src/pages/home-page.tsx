import { useEffect, useRef, useState } from "react";

import { motion, useReducedMotion } from "framer-motion";
import {Link} from "react-router-dom";

export function HomePage() {
  const [currentSection, setCurrentSection] = useState(0);
  const currentSectionRef = useRef(0);
  const transitionLockRef = useRef(false);
  const prefersReducedMotion = useReducedMotion();
  const transitionLockMs = 700;
  const totalSections = 5;

  useEffect(() => {
    currentSectionRef.current = currentSection;
  }, [currentSection]);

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
      const nextSection = currentSectionRef.current + direction;

      if (nextSection < 0 || nextSection >= totalSections) {
        return;
      }

      transitionLockRef.current = true;
      setCurrentSection(nextSection);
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

  const getAnimationProps = (sectionIndex: number) => {
    const isActive = currentSection === sectionIndex;
    const isNext = currentSection < sectionIndex;
    const isPrev = currentSection > sectionIndex;

    return {
      isActive,
      isNext,
      isPrev,
      opacity: isActive ? 1 : 0,
      scale: isActive ? 1 : isNext ? 1.05 : 0.95,
      y: isActive ? 0 : isNext ? 40 : -40,
      pointerEvents: isActive ? "auto" : "none",
    };
  };

  return (
    <main className="relative h-screen w-full overflow-hidden bg-[#ffffff]">
      {/* Section 0: Natural Rarity */}
      <motion.section
        className={`absolute inset-0 z-20 h-screen w-full overflow-hidden bg-[#ffffff] ${
          getAnimationProps(0).pointerEvents === "auto"
            ? "pointer-events-auto"
            : "pointer-events-none"
        }`}
        aria-label="Natural Rarity"
        initial={false}
        animate={{
          opacity: getAnimationProps(0).opacity,
          scale: getAnimationProps(0).scale,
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
            className="mx-auto flex w-full max-w-[98vw] items-baseline justify-center gap-[0.22em] px-6 font-['Cormorant_Garamond',serif] text-[clamp(5rem,11vw,14rem)] leading-[0.84] font-normal tracking-[0.02em] text-[#0d0d0d] uppercase max-[900px]:text-[clamp(3.9rem,14vw,8.5rem)] max-[640px]:flex-col max-[640px]:items-start max-[640px]:gap-[0.02em] max-[640px]:text-[clamp(3rem,16vw,5.4rem)]"
            aria-label="Natural Rarity"
          >
            <motion.span
              className="inline-block"
              initial={false}
              animate={{
                x: currentSection > 0 ? "-55vw" : 0,
                opacity: currentSection > 0 ? 0 : 1,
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
                x: currentSection > 0 ? "55vw" : 0,
                opacity: currentSection > 0 ? 0 : 1,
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
                currentSection > 0 ? { y: -220, opacity: 0 } : { y: 0, opacity: 1 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : currentSection > 0
                    ? { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
                    : { duration: 0.9, ease: [0.2, 0.9, 0.2, 1] }
              }
              loading="eager"
            />
          </div>
        </div>
      </motion.section>

      {/* Section 1: Gem Identification */}
      <motion.section
        className={`absolute inset-0 z-10 flex h-screen w-full items-center justify-center overflow-hidden bg-linear-to-br from-[#f5f0ea] via-[#ffffff] to-[#e8f4f8] px-8 ${
          getAnimationProps(1).pointerEvents === "auto"
            ? "pointer-events-auto"
            : "pointer-events-none"
        }`}
        aria-label="AI Gem Identification"
        initial={false}
        animate={{
          opacity: getAnimationProps(1).opacity,
          scale: getAnimationProps(1).scale,
          y: getAnimationProps(1).y,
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
        <div className="max-w-3xl">
          <div className="mb-6 flex items-center justify-center gap-3">
            <div className="h-1 w-8 rounded-full bg-[#d4a574]"></div>
            <p className="font-['DM_Sans',sans-serif] text-xs tracking-[0.16em] text-[#1a1a1a] uppercase">
              Advanced Technology
            </p>
            <div className="h-1 w-8 rounded-full bg-[#d4a574]"></div>
          </div>
          <h2 className="text-center font-['Cormorant_Garamond',serif] text-[clamp(2.4rem,6vw,5.2rem)] leading-[1.1] font-normal text-[#0d0d0d]">
            Intelligent Gem <br className="max-[640px]:hidden" />
            Identification
          </h2>
          <p className="mx-auto mt-8 max-w-xl text-center font-['DM_Sans',sans-serif] text-[15px] leading-[1.8] text-[#3a3a3a]">
            Upload an image of any gemstone and let our AI-powered system instantly analyze its characteristics, composition, and quality metrics with precision.
          </p>
        </div>
      </motion.section>

      {/* Section 2: Price Prediction */}
      <motion.section
        className={`absolute inset-0 z-10 flex h-screen w-full items-center justify-center overflow-hidden bg-linear-to-br from-[#f8e8e8] via-[#ffffff] to-[#fff0f5] px-8 ${
          getAnimationProps(2).pointerEvents === "auto"
            ? "pointer-events-auto"
            : "pointer-events-none"
        }`}
        aria-label="AI Price Prediction"
        initial={false}
        animate={{
          opacity: getAnimationProps(2).opacity,
          scale: getAnimationProps(2).scale,
          y: getAnimationProps(2).y,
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
        <div className="max-w-3xl">
          <div className="mb-6 flex items-center justify-center gap-3">
            <div className="h-1 w-8 rounded-full bg-[#c14c6b]"></div>
            <p className="font-['DM_Sans',sans-serif] text-xs tracking-[0.16em] text-[#1a1a1a] uppercase">
              Market Intelligence
            </p>
            <div className="h-1 w-8 rounded-full bg-[#c1c6b]"></div>
          </div>
          <h2 className="text-center font-['Cormorant_Garamond',serif] text-[clamp(2.4rem,6vw,5.2rem)] leading-[1.1] font-normal text-[#0d0d0d]">
            Predictive Gem <br className="max-[640px]:hidden" />
            Valuation
          </h2>
          <p className="mx-auto mt-8 max-w-xl text-center font-['DM_Sans',sans-serif] text-[15px] leading-[1.8] text-[#3a3a3a]">
            Our machine learning model leverages historical market data and gemstone characteristics to predict fair market prices with remarkable accuracy.
          </p>
        </div>
      </motion.section>

      {/* Section 3: Analytics & Insights */}
      <motion.section
        className={`absolute inset-0 z-10 flex h-screen w-full items-center justify-center overflow-hidden bg-linear-to-br from-[#e8f5e9] via-[#ffffff] to-[#e0f2f1] px-8 ${
          getAnimationProps(3).pointerEvents === "auto"
            ? "pointer-events-auto"
            : "pointer-events-none"
        }`}
        aria-label="Analytics Dashboard"
        initial={false}
        animate={{
          opacity: getAnimationProps(3).opacity,
          scale: getAnimationProps(3).scale,
          y: getAnimationProps(3).y,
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
        <div className="max-w-3xl">
          <div className="mb-6 flex items-center justify-center gap-3">
            <div className="h-1 w-8 rounded-full bg-[#2d6a4f]"></div>
            <p className="font-['DM_Sans',sans-serif] text-xs tracking-[0.16em] text-[#1a1a1a] uppercase">
              Comprehensive Analytics
            </p>
            <div className="h-1 w-8 rounded-full bg-[#2d6a4f]"></div>
          </div>
          <h2 className="text-center font-['Cormorant_Garamond',serif] text-[clamp(2.4rem,6vw,5.2rem)] leading-[1.1] font-normal text-[#0d0d0d]">
            Market Insights &amp; <br className="max-[640px]:hidden" />
            Performance Tracking
          </h2>
          <p className="mx-auto mt-8 max-w-xl text-center font-['DM_Sans',sans-serif] text-[15px] leading-[1.8] text-[#3a3a3a]">
            Track your gem collection, analyze market trends, and monitor price fluctuations through our advanced analytics dashboard.
          </p>
        </div>
      </motion.section>

      {/* Section 4: Call to Action */}
      <motion.section
        className={`absolute inset-0 z-10 flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-linear-to-br from-[#0d0d0d] via-[#1a1a1a] to-[#0d0d0d] px-8 ${
          getAnimationProps(4).pointerEvents === "auto"
            ? "pointer-events-auto"
            : "pointer-events-none"
        }`}
        aria-label="Get Started"
        initial={false}
        animate={{
          opacity: getAnimationProps(4).opacity,
          scale: getAnimationProps(4).scale,
          y: getAnimationProps(4).y,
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
        <div className="max-w-3xl text-center">
          <motion.div
            initial={false}
            animate={{
              opacity: currentSection === 4 ? 1 : 0,
              scale: currentSection === 4 ? 1 : 0.8,
            }}
            transition={{
              duration: 0.45,
              delay: currentSection === 4 ? 0.2 : 0,
            }}
          >
            <p className="font-['DM_Sans',sans-serif] text-xs tracking-[0.16em] text-[#d4a574] uppercase">
              Begin Your Journey
            </p>
            <h2 className="mt-6 font-['Cormorant_Garamond',serif] text-[clamp(2.8rem,7vw,6.4rem)] leading-none font-normal text-[#ffffff]">
              Ready to Explore Gemstones?
            </h2>
            <p className="mx-auto mt-8 max-w-xl font-['DM_Sans',sans-serif] text-[16px] leading-[1.8] text-[#b0b0b0]">
              Unlock the power of AI-driven gem identification and price prediction. Start analyzing your gemstones today.
            </p>
          </motion.div>

          <motion.div
            className="mt-12 flex flex-col gap-4 sm:flex-row items-center justify-center"
            initial={false}
            animate={{
              opacity: currentSection === 4 ? 1 : 0,
            }}
            transition={{
              duration: 0.45,
              delay: currentSection === 4 ? 0.4 : 0,
            }}
          >
            <Link to="/identify-gems" className="group relative px-8 py-3 rounded-lg bg-[#d4a574] text-[#0d0d0d] font-['DM_Sans',sans-serif] font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-[#d4a574]/30 active:scale-95">
              Identify Gems
            </Link>
            <Link to="/price-predictions"  className="px-8 py-3 rounded-lg border border-[#d4a574] text-[#d4a574] font-['DM_Sans',sans-serif] font-semibold transition-all duration-300 hover:bg-[#d4a574]/10 active:scale-95">
              Predict Price
            </Link>
          </motion.div>
        </div>
      </motion.section>
    </main>
  );
}
