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
  /** Fire the easter egg. Call from inside a click handler (user gesture). */
  open: () => void;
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
export function EasterEggProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);
  const [greeting, setGreeting] = useState<string>(GREETINGS[0]);
  const closeTimer = useRef<number | undefined>(undefined);

  const open = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setGreeting(GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);
    setClosing(false);
    setVisible(true);
    // Synthesized shout — still inside the originating user gesture here.
    playAndyShout();
  }, []);

  const close = useCallback(() => {
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      setVisible(false);
      setClosing(false);
    }, 200);
  }, []);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  return (
    <EasterEggContext.Provider value={{ open }}>
      {children}
      {visible && <EasterEggOverlay greeting={greeting} closing={closing} onClose={close} />}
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

export default EasterEggProvider;
