import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig';

interface WaterIntroSplashProps {
  onComplete: () => void;
}

const DROPLETS = [
  { id: 1, left: '12%', delay: 0, duration: 2.1, size: 12 },
  { id: 2, left: '26%', delay: 0.45, duration: 1.9, size: 16 },
  { id: 3, left: '39%', delay: 0.2, duration: 2.3, size: 10 },
  { id: 4, left: '50%', delay: 0.1, duration: 1.8, size: 20 },
  { id: 5, left: '63%', delay: 0.65, duration: 2.0, size: 14 },
  { id: 6, left: '76%', delay: 0.35, duration: 2.2, size: 15 },
  { id: 7, left: '88%', delay: 0.8, duration: 1.95, size: 11 },
];

export function playWaterVoiceIntro(muted = false): void {
  if (muted || typeof window === 'undefined') return;

  // Subtle synthesized water droplet chime via Web Audio API
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(1180, now + 0.14);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    }
  } catch {
    // Ignore audio context restrictions cleanly
  }

  // Spoken voice-over via Web Speech API
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        'Enviro Engineers. Protecting water, preventing leakage, preserving our future.'
      );
      utterance.lang = 'en-US';
      utterance.rate = 0.94;
      utterance.pitch = 1.0;
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang.startsWith('en') && /natural|google|microsoft/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferred) {
        utterance.voice = preferred;
      }
      window.speechSynthesis.speak(utterance);
    }
  } catch {
    // Ignore speech synthesis errors cleanly
  }
}

export function WaterIntroSplash({ onComplete }: WaterIntroSplashProps) {
  const prefersReducedMotion = useReducedMotion();
  const [exiting, setExiting] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);

  const dismissIntro = useCallback(() => {
    setExiting(true);
    window.setTimeout(onComplete, 420);
  }, [onComplete]);

  const handleEnterWithVoice = () => {
    setVoiceActive(true);
    playWaterVoiceIntro(false);
    window.setTimeout(dismissIntro, 950);
  };

  useEffect(() => {
    // Pre-warm speech voices list on load
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="ENVIRO ENGINEERS Water Intro"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#061523] via-[#0B253A] to-[#0F3952] text-white px-4 transition-opacity duration-500 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle Engineering Water Grid */}
      <div className="bg-engineering-grid-dark absolute inset-0 pointer-events-none opacity-45" />

      {/* Falling Water Drops & Surface Ripples */}
      {!prefersReducedMotion && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          {DROPLETS.map((drop) => (
            <motion.div
              key={drop.id}
              style={{ left: drop.left }}
              initial={{ y: '-10vh', opacity: 0 }}
              animate={{
                y: ['-10vh', '76vh'],
                opacity: [0, 0.9, 0.9, 0],
              }}
              transition={{
                duration: drop.duration,
                delay: drop.delay,
                repeat: Infinity,
                ease: 'easeIn',
              }}
              className="absolute top-0"
            >
              <svg
                width={drop.size}
                height={Math.round(drop.size * 1.45)}
                viewBox="0 0 24 34"
                fill="none"
              >
                <path
                  d="M12 1C12 1 2 14.5 2 22C2 27.8 6.5 32.5 12 32.5C17.5 32.5 22 27.8 22 22C22 14.5 12 1 12 1Z"
                  fill="url(#dropGrad)"
                  fillOpacity="0.85"
                />
                <path
                  d="M8.5 20C8.5 23.2 10 25.5 12.2 26.8"
                  stroke="#E0F2FE"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="dropGrad" x1="12" y1="1" x2="12" y2="32.5" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#7DD3FC" />
                    <stop offset="1" stopColor="#138A8A" />
                  </linearGradient>
                </defs>
              </svg>
            </motion.div>
          ))}

          {/* Expanding Ripples on Water Horizon */}
          <div className="absolute bottom-[16vh] inset-x-0 flex items-center justify-around px-10">
            {[0, 0.65, 1.3].map((delay, idx) => (
              <motion.div
                key={idx}
                initial={{ scale: 0.2, opacity: 0.7 }}
                animate={{ scale: 2.3, opacity: 0 }}
                transition={{
                  duration: 2.2,
                  delay,
                  repeat: Infinity,
                  ease: 'easeOut',
                }}
                className="w-28 h-8 rounded-full border border-[#7DD3FC]/45"
              />
            ))}
          </div>

          {/* Calm Luminous Water Floor */}
          <div className="absolute inset-x-0 bottom-0 h-[22vh] bg-gradient-to-t from-[#138A8A]/25 via-[#176B87]/12 to-transparent border-t border-[#7DD3FC]/20" />
        </div>
      )}

      {/* Center Typographic Reveal */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-3xl text-center"
      >
        <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-white/10 border border-[#7DD3FC]/35 backdrop-blur-md flex items-center justify-center shadow-xl">
          <svg width="38" height="32" viewBox="0 0 60 48" fill="none" aria-hidden="true">
            <path
              d="M2 20C6.5 14.5 11.5 14.5 16 19.5C19 22.8 21.5 22.5 24 20.5V26.5C21 28.5 17.5 28.5 14 25C10.2 21.2 6.2 21.5 2 26V20Z"
              fill="#38BDF8"
            />
            <path
              d="M4 31C8.2 26.5 12.5 26.5 16.5 30.8C19.2 33.5 21.6 33.4 24 31.8V37.2C20.8 39 17.4 39 14.2 35.8C10.8 32.4 7.2 32.5 4 36.2V31Z"
              fill="#2DD4BF"
            />
            <path d="M27 7H35.5V33H56.5L51 41H27V7Z" fill="#FFFFFF" />
            <path d="M38.5 7H56.5L51 14.5H38.5V7Z" fill="#4ADE80" />
            <path d="M38.5 19.5H52L46.8 27H38.5V19.5Z" fill="#38BDF8" />
          </svg>
        </div>

        <p className="font-mono-tech text-xs sm:text-sm tracking-[0.26em] text-[#7DD3FC] uppercase">
          Environmental &amp; Water Infrastructure · Pakistan
        </p>

        <h2 className="mt-4 font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-extrabold tracking-tight leading-[1.03]">
          <span className="bg-gradient-to-r from-white via-[#BAE6FD] to-[#5EEAD4] bg-clip-text text-transparent">
            ENVIRO
          </span>{' '}
          <span className="italic font-bold text-[#7DD3FC]">ENGINEERS</span>
        </h2>

        <p className="mt-4 text-sm sm:text-lg text-slate-200 max-w-xl mx-auto leading-relaxed">
          {SITE_CONFIG.tagline}
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={handleEnterWithVoice}
            className="inline-flex items-center gap-2.5 px-7 py-4 rounded-xl bg-gradient-to-r from-[#176B87] to-[#138A8A] hover:from-[#138A8A] hover:to-[#236B50] text-white text-sm sm:text-base font-semibold shadow-2xl shadow-black/40 border border-white/20 transition-all duration-200 hover:scale-[1.02] cursor-pointer"
          >
            <Volume2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>
              {voiceActive ? 'Playing Voice Intro...' : 'Play Voice Intro & Enter Website'}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={dismissIntro}
            className="inline-flex items-center gap-2 px-5 py-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-slate-100 text-sm font-medium transition-colors cursor-pointer"
          >
            <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Skip Intro</span>
          </button>
        </div>

        <p className="mt-5 font-mono-tech text-xs text-slate-300">
          Lahore Office: {SITE_CONFIG.phones[0].display} · {SITE_CONFIG.phones[1].display} ·{' '}
          {SITE_CONFIG.email} · {SITE_CONFIG.secondaryEmail}
        </p>
      </motion.div>
    </div>
  );
}
