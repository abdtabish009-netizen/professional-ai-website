import { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { isAutomatedCrawler } from '../data/siteConfig';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

export function Reveal({ children, className = '', delayMs = 0 }: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion || isAutomatedCrawler()) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '140px 0px' }}
      transition={{
        duration: 0.24,
        delay: Math.min(delayMs, 80) / 1000,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
