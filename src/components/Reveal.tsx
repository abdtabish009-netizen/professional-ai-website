import { ReactNode, useEffect, useRef, useState } from 'react';

export type RevealVariant = 'up' | 'scale' | 'left' | 'right';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  variant?: RevealVariant;
}

type RevealCallback = (isVisible: boolean) => void;

let sharedObserver: IntersectionObserver | null = null;
const observedCallbacks = new WeakMap<Element, RevealCallback>();

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const cb = observedCallbacks.get(entry.target);
            if (cb) {
              cb(true);
              observedCallbacks.delete(entry.target);
            }
            sharedObserver?.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '160px 0px', threshold: 0.04 }
    );
  }
  return sharedObserver;
}

function getDelayClass(delayMs: number): string {
  if (delayMs >= 160) return 'delay-150';
  if (delayMs >= 90) return 'delay-100';
  if (delayMs >= 30) return 'delay-75';
  return '';
}

function getHiddenTransform(variant: RevealVariant): string {
  switch (variant) {
    case 'scale':
      return 'opacity-0 scale-[0.97] translate-y-4';
    case 'left':
      return 'opacity-0 -translate-x-5';
    case 'right':
      return 'opacity-0 translate-x-5';
    case 'up':
    default:
      return 'opacity-0 translate-y-5';
  }
}

export function Reveal({
  children,
  className = '',
  delayMs = 0,
  variant = 'up',
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = getSharedObserver();
    if (!observer) return;

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight + 60) {
      return;
    }

    setVisible(false);
    observedCallbacks.set(el, () => setVisible(true));
    observer.observe(el);

    return () => {
      observedCallbacks.delete(el);
      observer.unobserve(el);
    };
  }, []);

  const delayClass = getDelayClass(delayMs);

  return (
    <div
      ref={ref}
      className={`transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${delayClass} ${
        visible ? 'opacity-100 translate-x-0 translate-y-0 scale-100' : getHiddenTransform(variant)
      } ${className}`}
    >
      {children}
    </div>
  );
}
