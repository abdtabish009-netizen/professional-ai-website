import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { motion, useScroll, useSpring } from 'motion/react';

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const [showTopBtn, setShowTopBtn] = useState(false);

  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      setShowTopBtn(window.scrollY > 560);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#38BDF8] via-[#138A8A] to-[#4ADE80] origin-left z-50 pointer-events-none"
      />

      {showTopBtn && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="hidden sm:inline-flex fixed bottom-5 left-5 z-30 items-center gap-1.5 rounded-full bg-[#102B3F]/92 hover:bg-[#176B87] text-white border border-white/15 px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <ArrowUp className="w-3.5 h-3.5 text-[#7DD3FC]" aria-hidden="true" />
          <span>Top</span>
        </button>
      )}
    </>
  );
}
