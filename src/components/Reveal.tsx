import { ReactNode, useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

export function Reveal({ children, className = '', delayMs = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    // Only animate elements that start below the current viewport to avoid delaying above-the-fold paint
    if (rect.top <= window.innerHeight + 80) return;

    setVisible(false);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '140px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const delayClass = delayMs >= 30 ? 'delay-75' : '';

  return (
    <div
      ref={ref}
      className={`transition-transform duration-250 ease-out ${delayClass} ${
        visible ? 'translate-y-0' : 'translate-y-2.5'
      } ${className}`}
    >
      {children}
    </div>
  );
}
