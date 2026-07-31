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
import danIrisVideo from '../assets/dan-iris.mp4';
import danSamUltimateVideo from '../assets/dan-sam-ultimate.mp4';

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
  /** Fire the ultimate "Dan & Sam encore" egg. Call from inside a user gesture. */
  openUltimate: () => void;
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
type EggVariant = 'mug' | 'dan' | 'ultimate';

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

  const openUltimate = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    setClosing(false);
    setVariant('ultimate');
    // The video carries the sound here (unmuted only on localhost — see
    // UltimateOverlay), so no synth loop; make sure any prior one is stopped.
    stopGuitar();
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
    if (typeof window === 'undefined') return;
    if (window.location.href.includes('egg=ultimate')) openUltimate();
    else if (window.location.href.includes('egg=dan')) openDan();
  }, [openDan, openUltimate]);

  return (
    <EasterEggContext.Provider value={{ open, openDan, openUltimate }}>
      {children}
      {variant === 'mug' && (
        <EasterEggOverlay greeting={greeting} closing={closing} onClose={close} />
      )}
      {variant === 'dan' && <DanOverlay closing={closing} onClose={close} />}
      {variant === 'ultimate' && <UltimateOverlay closing={closing} onClose={close} />}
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

        {/* Dan, animated — the cartoon video, framed in the comic panel.
            No audio track on the video; the looping synth strum provides sound.
            Under reduced-motion we don't autoplay — show the poster + controls. */}
        <div className="relative mx-auto mt-5 w-full overflow-hidden rounded-2xl border-[3px] border-[#1b2742] shadow-[3px_3px_0_rgba(27,39,66,0.85)] bg-[#1b2742]">
          <video
            src={danIrisVideo}
            poster={danFace}
            autoPlay={!reduceMotion}
            controls={reduceMotion}
            loop
            muted
            playsInline
            preload="auto"
            aria-label="Dan playing guitar"
            className="block h-auto w-full aspect-video object-cover"
          />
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

// ---------------------------------------------------------------------------
//  The ULTIMATE easter egg — Dan powers up and he + Sam perform an encore.
//  The video has a copyrighted-song audio track, so it plays UNMUTED only on
//  localhost (private dev); on the public deploy it stays muted for copyright.
// ---------------------------------------------------------------------------
const ULTIMATE_LINES: { stage?: string; quote: string }[] = [
  { stage: 'the lights dim…', quote: 'Dan steps to the mic. Sam takes the harmony.' },
  { stage: 'the key change hits', quote: 'Dan powers up. Hair goes gold. The office WiFi drops. Worth it.' },
  { quote: 'Two seniors, one encore, zero chill. Absolute legends.' },
  { stage: 'holds the last note', quote: 'Somewhere, a code review approves itself out of respect.' },
];

// This is an internal tool. The song audio plays everywhere EXCEPT the one
// genuinely-public surface — the github.io Pages link — so the public URL never
// serves the copyrighted track, while every internal deploy (localhost, the
// office LAN / AI server) plays it with sound.
function soundAllowed(): boolean {
  if (typeof window === 'undefined') return false;
  return !window.location.hostname.endsWith('github.io');
}

function UltimateOverlay({ closing, onClose }: DanOverlayProps) {
  const reduceMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const soundOn = soundAllowed();

  const [lineIdx, setLineIdx] = useState(0);
  useEffect(() => {
    const id = window.setInterval(
      () => setLineIdx((i) => (i + 1) % ULTIMATE_LINES.length),
      LINE_MS,
    );
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const line = ULTIMATE_LINES[lineIdx];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Dan and Sam — the encore"
      className={`fixed inset-0 z-[100000] flex items-center justify-center p-4 transition-opacity duration-200 ${
        closing ? 'opacity-0' : 'opacity-100'
      }`}
      style={reduceMotion || closing ? undefined : { animation: 'fadeIn 0.2s ease-out' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <style>{DAN_STYLE}</style>
      <div className="absolute inset-0 bg-[rgba(20,14,4,0.6)] backdrop-blur-sm" />

      {/* Comic panel — golden "power-up" treatment */}
      <div
        className={`dan-panel relative w-full max-w-md rounded-3xl p-6 sm:p-8 text-center transition-all duration-200 ring-4 ring-[#f5b301]/70 shadow-[0_0_60px_rgba(245,179,1,0.45)] ${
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

        <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-tight text-[#1b2742]">
          ⚡ Dan &amp; Sam — the encore
        </h2>
        <p className="mt-1 text-xs font-semibold tracking-widest uppercase text-[#d98a00]">
          “You Found Me” · the super-saiyan cut
        </p>

        <div className="relative mx-auto mt-5 w-full overflow-hidden rounded-2xl border-[3px] border-[#f5b301] shadow-[3px_3px_0_rgba(217,138,0,0.85)] bg-[#140e04]">
          <video
            src={danSamUltimateVideo}
            autoPlay={!reduceMotion}
            controls={reduceMotion || !soundOn}
            loop
            muted={!soundOn}
            playsInline
            preload="auto"
            aria-label="Dan and Sam performing"
            className="block h-auto w-full aspect-video object-cover"
          />
        </div>

        <p className="mt-2 text-[11px] text-[rgba(27,39,66,0.45)]">
          {soundOn ? '🔊 sound on' : '🔇 muted on the public link — plays with sound on the office/internal deploy'}
        </p>

        <div className="mt-3 rounded-2xl border-2 border-[#1b2742] bg-white px-4 py-3 text-left shadow-[3px_3px_0_rgba(217,138,0,0.85)]">
          {line.stage && (
            <p className="text-sm italic text-[rgba(27,39,66,0.6)]">{line.stage}</p>
          )}
          <p className="mt-0.5 font-display text-base sm:text-lg font-semibold leading-snug text-[#1b2742]">
            “{line.quote}”
          </p>
        </div>

        <p className="mt-4 text-xs text-[rgba(27,39,66,0.5)]">
          ⚡ The masters, unplugged — Dan &amp; Sam 🎤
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
