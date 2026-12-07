import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement | null>(null);
  const [showTopBtn, setShowTopBtn] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
      setShowTopBtn(scrollY > 560);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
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
      <div
        ref={barRef}
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#38BDF8] via-[#138A8A] to-[#4ADE80] origin-left scale-x-0 z-50 pointer-events-none transition-transform duration-75 ease-out"
      />

      {showTopBtn && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="hidden sm:inline-flex min-h-[44px] fixed bottom-5 left-5 z-30 items-center gap-1.5 rounded-full bg-[#102B3F]/92 hover:bg-[#176B87] text-white border border-white/15 px-4 py-2 text-xs font-semibold shadow-lg backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <ArrowUp className="w-3.5 h-3.5 text-[#7DD3FC]" aria-hidden="true" />
          <span>Top</span>
        </button>
      )}
    </>
  );
}
