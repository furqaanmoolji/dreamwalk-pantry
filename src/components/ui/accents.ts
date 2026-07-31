/**
 * Pantry Board — deterministic per-item accents so the Pinterest tiles stay
 * colourful and consistent. Ten known staples get a curated emoji + brand
 * accent (matched on lowercased-name substrings); everything else falls back
 * to a stable hash → one of six brand-tinted accents with a generic 🛒 emoji.
 *
 * All colour fields are Tailwind / arbitrary class strings drawn from the
 * Dreamwalk palette so callers can drop them straight into className.
 */
export interface ItemAccent {
  key: string;
  emoji: string;
  /** soft tinted background (e.g. tile / chip fill) */
  softBg: string;
  /** solid brand fill (e.g. a badge dot) */
  solidBg: string;
  /** readable accent text colour */
  text: string;
  /** ring colour for focus / selected states */
  ring: string;
}

type PaletteAccent = Omit<ItemAccent, 'key' | 'emoji'>;

/** Six brand-tinted accents: magenta, indigo, mint, navy, honey, lilac. */
const PALETTE: Record<string, PaletteAccent> = {
  magenta: {
    softBg: 'bg-[rgba(255,10,95,0.08)]',
    solidBg: 'bg-[#ff0a5f]',
    text: 'text-[#c70a4d]',
    ring: 'ring-[rgba(255,10,95,0.35)]',
  },
  indigo: {
    softBg: 'bg-[rgba(99,101,183,0.1)]',
    solidBg: 'bg-[#6365b7]',
    text: 'text-[#4f519a]',
    ring: 'ring-[rgba(99,101,183,0.35)]',
  },
  mint: {
    softBg: 'bg-[rgba(140,235,221,0.2)]',
    solidBg: 'bg-[#8cebdd]',
    text: 'text-[#12796c]',
    ring: 'ring-[rgba(140,235,221,0.5)]',
  },
  navy: {
    softBg: 'bg-[rgba(27,39,66,0.06)]',
    solidBg: 'bg-[#1b2742]',
    text: 'text-[#1b2742]',
    ring: 'ring-[rgba(27,39,66,0.25)]',
  },
  honey: {
    softBg: 'bg-[rgba(246,179,82,0.16)]',
    solidBg: 'bg-[#f6b352]',
    text: 'text-[#8a5a12]',
    ring: 'ring-[rgba(246,179,82,0.4)]',
  },
  lilac: {
    softBg: 'bg-[rgba(179,164,230,0.18)]',
    solidBg: 'bg-[#b3a4e6]',
    text: 'text-[#6a5ba8]',
    ring: 'ring-[rgba(179,164,230,0.45)]',
  },
};

/** Fallback ordering — hash indexes into these six. */
const FALLBACK_KEYS = ['magenta', 'indigo', 'mint', 'navy', 'honey', 'lilac'] as const;

interface Staple {
  /** substrings to match against the lowercased item name (most specific first) */
  match: string[];
  key: string;
  emoji: string;
  paletteKey: keyof typeof PALETTE;
}

/**
 * Curated staples. Order matters: more specific names first so "protein milk"
 * is matched before the plain "milk" rule.
 */
const STAPLES: Staple[] = [
  { match: ['protein milk'], key: 'protein-milk', emoji: '🥤', paletteKey: 'indigo' },
  { match: ['yogurt', 'yoghurt'], key: 'yogurt', emoji: '🍶', paletteKey: 'lilac' },
  { match: ['banana bread'], key: 'banana-bread', emoji: '🍌', paletteKey: 'honey' },
  { match: ['celsius'], key: 'celsius', emoji: '⚡', paletteKey: 'magenta' },
  { match: ['red bull'], key: 'red-bull', emoji: '🐂', paletteKey: 'navy' },
  { match: ['lipton', 'iced tea'], key: 'iced-tea', emoji: '🧋', paletteKey: 'honey' },
  { match: ['sparkling water'], key: 'sparkling-water', emoji: '💧', paletteKey: 'mint' },
  { match: ['coffee', 'boss'], key: 'coffee', emoji: '☕', paletteKey: 'navy' },
  { match: ['deli rocks', 'chips'], key: 'chips', emoji: '🥔', paletteKey: 'honey' },
  { match: ['milk'], key: 'milk', emoji: '🥛', paletteKey: 'mint' },
];

/** Stable string hash (djb2-ish) for the fallback bucket. */
function hashName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/** Return a delightful, deterministic accent for an item name. */
export function accentForItem(name: string): ItemAccent {
  const lower = name.toLowerCase();

  for (const staple of STAPLES) {
    if (staple.match.some((needle) => lower.includes(needle))) {
      return { key: staple.key, emoji: staple.emoji, ...PALETTE[staple.paletteKey] };
    }
  }

  const paletteKey = FALLBACK_KEYS[hashName(lower) % FALLBACK_KEYS.length];
  return { key: `fallback-${paletteKey}`, emoji: '🛒', ...PALETTE[paletteKey] };
}
