import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { playAndyShout } from '../lib/andyShout';
import { startGuitarLoop } from '../lib/guitarStrum';
import danFace from '../assets/dan.png';

/* ==========================================================================
   Dreamwalk Pantry — a tasteful, SFW *The Office (US)* easter egg.
   Triple-tap the "Pantry" wordmark to summon the Regional Manager.
   ========================================================================== */

/** Michael Scott greetings — rotated at random per open. Kept workplace-safe. */
const GREETINGS = [
  'Hi. I’m Michael Scott. Welcome to the Pantry.',
  'I’m not superstitious… but I am a little stitious.',
  'Would I rather be feared or loved? Both. I want people to be afraid of how much they love the snacks.',
  'Boom. Restocked.',
  'I am Beyoncé, always. Now go check the milk.',
  'Well, well, well. How the turntables… we’re out of oat milk.',
] as const;

/** A Dunder-Mifflin-style mug, reworked to "WORLD'S BEST PANTRY". */
const MUG_ART = `        ) ) )
       ( ( (
     .-----------.
     |===========|
     |  WORLD'S  |__
     |   BEST    |  )
     |  PANTRY   | (
     |===========|__)
     '-----------'`;

interface EasterEggContextValue {
  /** Fire the Regional Manager (mug) egg. Call from inside a user gesture. */
  open: () => void;
  /** Fire the "Dan performs Iris" egg. Call from inside a user gesture. */
  openDan: () => void;
}

const EasterEggContext = createContext<EasterEggContextValue | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export function useEasterEgg(): EasterEggContextValue {
  const ctx = useContext(EasterEggContext);
  if (!ctx) throw new Error('useEasterEgg must be used within an EasterEggProvider');
  return ctx;
}

/**
 * Returns a pointer/click handler that fires `onTrigger` once `taps` taps land
 * within `windowMs`. A single tap does nothing — normal wordmark behaviour is
 * preserved. Keyboard-agnostic by design (pointer taps only).
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useTripleTap(onTrigger: () => void, taps = 3, windowMs = 1200) {
  const stamps = useRef<number[]>([]);
  return useCallback(() => {
    const now = Date.now();
    stamps.current = [...stamps.current, now].filter((t) => now - t <= windowMs);
    if (stamps.current.length >= taps) {
      stamps.current = [];
      onTrigger();
    }
  }, [onTrigger, taps, windowMs]);
}

/**
 * Provides `useEasterEgg().open()` to any descendant and renders the overlay
 * once, above the whole app. Mount high (see App.tsx) so both wordmarks —
 * shell sidebar and the standalone kitchen page — share the one overlay.
 */
type EggVariant = 'mug' | 'dan';

export function EasterEggProvider({ children }: { children: ReactNode }) {
  const [variant, setVariant] = useState<EggVariant | null>(null);
  const [closing, setClosing] = useState(false);
  const [greeting, setGreeting] = useState<string>(GREETINGS[0]);
  const closeTimer = useRef<number | undefined>(undefined);
  // Stop fn for the looping guitar (dan egg only); null when nothing is playing.
  const guitarStopRef = useRef<null | (() => void)>(null);

  // Stop and forget any running guitar loop. Safe to call when nothing plays.
  const stopGuitar = useCallback(() => {
    guitarStopRef.current?.();
    guitarStopRef.current = null;
  }, []);

  const open = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setGreeting(GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);
    setClosing(false);
    setVariant('mug');
    // Synthesized shout — still inside the originating user gesture here.
    playAndyShout();
  }, []);

  const openDan = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setClosing(false);
    setVariant('dan');
    // Gentle looping acoustic strum — still inside the originating user gesture.
    // startGuitarLoop() stops any prior loop internally, but stop first anyway.
    stopGuitar();
    guitarStopRef.current = startGuitarLoop();
  }, [stopGuitar]);

  const close = useCallback(() => {
    // Silence the guitar loop immediately on any close (Esc / backdrop / ✕).
    stopGuitar();
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      setVariant(null);
      setClosing(false);
    }, 200);
  }, [stopGuitar]);

  useEffect(
    () => () => {
      window.clearTimeout(closeTimer.current);
      // On provider unmount, ensure the loop is torn down too.
      stopGuitar();
    },
    [stopGuitar],
  );

  // QA hook: let a headless screenshot load `/#/r?egg=dan` to see the Dan egg.
  // Harmless in normal use; audio simply no-ops without a user gesture.
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.href.includes('egg=dan')) {
      openDan();
    }
  }, [openDan]);

  return (
    <EasterEggContext.Provider value={{ open, openDan }}>
      {children}
      {variant === 'mug' && (
        <EasterEggOverlay greeting={greeting} closing={closing} onClose={close} />
      )}
      {variant === 'dan' && <DanOverlay closing={closing} onClose={close} />}
    </EasterEggContext.Provider>
  );
}

interface OverlayProps {
  greeting: string;
  closing: boolean;
  onClose: () => void;
}

function EasterEggOverlay({ greeting, closing, onClose }: OverlayProps) {
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="A message from the Regional Manager"
      className={`fixed inset-0 z-[100000] flex items-center justify-center p-4 transition-opacity duration-200 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      style={reduceMotion || closing ? undefined : { animation: 'fadeIn 0.2s ease-out' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Backdrop — soft navy tint, light blur, click-to-dismiss */}
      <div className="absolute inset-0 bg-[rgba(27,39,66,0.45)] backdrop-blur-sm" />

      {/* Card */}
      <div
        className={`relative w-full max-w-md rounded-3xl bg-white border border-[rgba(27,39,66,0.08)] shadow-[0_24px_60px_rgba(27,39,66,0.28)] p-8 text-center transition-all duration-200 ${
          closing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
        style={
          reduceMotion || closing ? undefined : { animation: 'modalSlideIn 0.28s ease-out' }
        }
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 p-2 rounded-xl min-h-[44px] min-w-[44px] flex items-center justify-center text-[rgba(27,39,66,0.45)] hover:text-[#1b2742] hover:bg-[rgba(27,39,66,0.05)] transition-colors focus-visible:outline-2 focus-visible:outline-[#ff0a5f]"
        >
          <X size={20} />
        </button>

        {/* AAAARGH! — the Andy Bernard rage shout, made visible */}
        <div
          className={`font-display text-5xl sm:text-6xl font-semibold tracking-tight text-[#ff0a5f] ${
            reduceMotion ? '' : 'animate-bounce'
          }`}
          aria-hidden="true"
        >
          AAAARGH!
        </div>

        {/* WORLD'S BEST PANTRY mug — tap it to dismiss */}
        <pre
          aria-hidden="true"
          onClick={onClose}
          className="mt-5 font-mono text-[10px] sm:text-xs leading-[1.05] text-[#1b2742] whitespace-pre inline-block text-left cursor-pointer select-none"
        >
          {MUG_ART}
        </pre>

        {/* Michael Scott greeting */}
        <p className="mt-6 font-display text-xl sm:text-2xl font-semibold leading-snug text-[#1b2742]">
          {greeting}
        </p>
        <p className="mt-2 text-sm text-[rgba(27,39,66,0.55)]">
          — Regional Manager, Dreamwalk Pantry
        </p>

        <p className="mt-6 text-xs text-[rgba(27,39,66,0.4)]">
          Tap the mug again, click outside, or press Esc to close.
        </p>
      </div>
    </div>,
    document.body,
  );
}

/* ==========================================================================
   Dan's second easter egg — an animated cartoon guitarist "performing" Iris.
   Warm office ribbing about Brodie. COPYRIGHT-SAFE: we NEVER print a single
   line of the actual song. The joke is the *attempt* — the title/attribution,
   italic stage directions, and floating music notes.
   ========================================================================== */

/** The speech bubble cycles these — stage directions (italic) + kind ribbing. */
const DAN_LINES: { stage?: string; quote: string }[] = [
  { stage: '🎸 Dan grabs a guitar…', quote: 'This one’s for Brodie.' },
  {
    stage: 'strums the intro everyone half-knows',
    quote:
      'Brodie runs on Celsius the way this app runs on localStorage: constantly, and slightly against medical advice.',
  },
  {
    stage: 'holds the big note way too long 🎶',
    quote:
      '4:59 on a Friday, prod’s on fire, and Brodie’s already got a fix AND a fresh Celsius. Clutch.',
  },
  {
    quote:
      'Jack from Recycle Mate reopened the bug for the one-pixel shadow. Again. Brodie just sipped his Celsius and fixed it. The man’s a monk.',
  },
  {
    stage: 'closes eyes for the key change',
    quote: 'Anyway. Get back to work. Love you. — Dan 🎤',
  },
];

const LINE_MS = 2600;

/** Scoped CSS for the comic panel — keyframes gated behind no-preference. */
const DAN_STYLE = `
.dan-panel {
  background-color: #faf9f7;
  background-image: radial-gradient(rgba(27,39,66,0.10) 1.1px, transparent 1.2px);
  background-size: 9px 9px;
  border: 4px solid #1b2742;
  box-shadow: 8px 8px 0 rgba(27,39,66,0.85);
}
.dan-note { opacity: 0; }
@keyframes danPop {
  from { opacity: 0; transform: scale(0.85) rotate(-1.5deg); }
  to   { opacity: 1; transform: scale(1) rotate(0deg); }
}
@keyframes danStrum {
  from { transform: rotate(-16deg); }
  to   { transform: rotate(12deg); }
}
@keyframes danHeadBob {
  from { transform: rotate(-4deg) translateY(0px); }
  to   { transform: rotate(4deg) translateY(-3px); }
}
@keyframes danNoteFloat {
  0%   { opacity: 0; transform: translateY(0) scale(0.8); }
  15%  { opacity: 1; }
  70%  { opacity: 1; }
  100% { opacity: 0; transform: translateY(-70px) scale(1.1); }
}
@media (prefers-reduced-motion: no-preference) {
  .dan-panel { animation: danPop 0.34s ease-out; }
  .dan-strum {
    transform-box: view-box;
    transform-origin: 150px 118px;
    animation: danStrum 0.4s ease-in-out infinite alternate;
  }
  .dan-head { animation: danHeadBob 0.5s ease-in-out infinite alternate; }
  .dan-note { animation: danNoteFloat 2.8s ease-in-out infinite; }
}
`;

interface DanOverlayProps {
  closing: boolean;
  onClose: () => void;
}

function DanOverlay({ closing, onClose }: DanOverlayProps) {
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [lineIdx, setLineIdx] = useState(0);

  // Cycle the bubble text — runs in ALL motion modes (kept under reduced motion).
  useEffect(() => {
    const id = window.setInterval(() => {
      setLineIdx((i) => (i + 1) % DAN_LINES.length);
    }, LINE_MS);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const line = DAN_LINES[lineIdx];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Dan performs Iris — dedicated to Brodie"
      className={`fixed inset-0 z-[100000] flex items-center justify-center p-4 transition-opacity duration-200 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      style={reduceMotion || closing ? undefined : { animation: 'fadeIn 0.2s ease-out' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <style>{DAN_STYLE}</style>

      {/* Backdrop — soft navy tint, light blur, click-to-dismiss */}
      <div className="absolute inset-0 bg-[rgba(27,39,66,0.45)] backdrop-blur-sm" />

      {/* Comic panel */}
      <div
        className={`dan-panel relative w-full max-w-md rounded-3xl p-6 sm:p-8 text-center transition-all duration-200 ${
          closing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 p-2 rounded-xl min-h-[44px] min-w-[44px] flex items-center justify-center text-[rgba(27,39,66,0.45)] hover:text-[#1b2742] hover:bg-[rgba(27,39,66,0.06)] transition-colors focus-visible:outline-2 focus-visible:outline-[#ff0a5f]"
        >
          <X size={20} />
        </button>

        {/* Title */}
        <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-tight text-[#1b2742]">
          🎸 Dan performs <span className="italic">Iris</span>
        </h2>
        <p className="mt-1 text-xs font-semibold tracking-widest uppercase text-[#ff0a5f]">
          Goo Goo Dolls
        </p>

        {/* The little cartoon guitarist */}
        <div className="relative mx-auto mt-5 h-[240px] w-[220px]" aria-hidden="true">
          {/* Floating music notes */}
          <span
            className="dan-note absolute left-[150px] top-[130px] text-2xl text-[#6365b7]"
            style={{ animationDelay: '0s' }}
          >
            🎶
          </span>
          <span
            className="dan-note absolute left-[168px] top-[150px] text-xl text-[#ff0a5f]"
            style={{ animationDelay: '0.9s' }}
          >
            🎵
          </span>
          <span
            className="dan-note absolute left-[140px] top-[160px] text-lg text-[#1b2742]"
            style={{ animationDelay: '1.8s' }}
          >
            ♪
          </span>

          {/* Body, arms + acoustic guitar, drawn in SVG */}
          <svg
            viewBox="0 0 220 240"
            className="absolute inset-0 h-full w-full"
            role="presentation"
          >
            {/* Neck */}
            <rect x="98" y="86" width="24" height="20" rx="8" fill="#e8b98f" />
            {/* Torso / shirt */}
            <path
              d="M60 210 Q58 130 92 108 L128 108 Q162 130 160 210 Z"
              fill="#6365b7"
            />
            <path d="M92 108 L128 108 L120 122 L100 122 Z" fill="#eaf2fb" />
            {/* Acoustic guitar — long neck + figure-8 body */}
            <g>
              <rect
                x="24"
                y="86"
                width="96"
                height="12"
                rx="6"
                transform="rotate(20 72 92)"
                fill="#7a4a25"
              />
              <rect
                x="24"
                y="84"
                width="18"
                height="16"
                rx="3"
                transform="rotate(20 33 92)"
                fill="#3b2410"
              />
              {/* Guitar body */}
              <ellipse cx="132" cy="150" rx="34" ry="30" fill="#d68a3f" />
              <ellipse cx="146" cy="176" rx="40" ry="34" fill="#c9762c" />
              <circle cx="140" cy="166" r="11" fill="#5a3418" />
              {/* Strings hint */}
              <line x1="60" y1="110" x2="150" y2="176" stroke="#f3e2c7" strokeWidth="1" />
            </g>
            {/* Left (fretting) arm — up to the guitar neck, static */}
            <path
              d="M78 128 Q56 118 44 100"
              stroke="#6365b7"
              strokeWidth="14"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="44" cy="99" r="9" fill="#e8b98f" />
            {/* Right (strumming) forearm + hand — animated group */}
            <g className={reduceMotion ? undefined : 'dan-strum'}>
              <path
                d="M150 118 Q158 140 140 168"
                stroke="#6365b7"
                strokeWidth="14"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="140" cy="168" r="10" fill="#e8b98f" />
            </g>
          </svg>

          {/* Dan's face — real photo, rounded into the character's head, bobbing */}
          <div
            className={`absolute left-[72px] top-[8px] h-[78px] w-[78px] ${
              reduceMotion ? '' : 'dan-head'
            }`}
            style={{ transformOrigin: 'bottom center' }}
          >
            <img
              src={danFace}
              alt=""
              className="h-full w-full rounded-full object-cover border-[3px] border-[#1b2742] shadow-[0_3px_8px_rgba(27,39,66,0.3)]"
            />
          </div>
        </div>

        {/* Speech / lyric bubble — cycles jokes + stage directions */}
        <div className="mt-4 rounded-2xl border-2 border-[#1b2742] bg-white px-4 py-3 text-left shadow-[3px_3px_0_rgba(27,39,66,0.85)]">
          {line.stage && (
            <p className="text-sm italic text-[rgba(27,39,66,0.6)]">{line.stage}</p>
          )}
          <p className="mt-0.5 font-display text-base sm:text-lg font-semibold leading-snug text-[#1b2742]">
            “{line.quote}”
          </p>
        </div>

        {/* Attribution caption */}
        <p className="mt-4 text-xs text-[rgba(27,39,66,0.5)]">
          🎸 Dan performs <span className="italic">Iris</span> — dedicated to Brodie 🥤
        </p>
        <p className="mt-2 text-[11px] text-[rgba(27,39,66,0.4)]">
          Click outside, tap the ✕, or press Esc to close.
        </p>
      </div>
    </div>,
    document.body,
  );
}

export default EasterEggProvider;
