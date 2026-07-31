import type { Item, OrderLine } from '../../lib/types';
import { itemsById, lineLabel } from './orderLines';

// --------------------------------------------------------------------------
// The one place we turn an order into a plain-text shopping list and copy it
// to the clipboard. Shared by the Board footer and the Order helper card.
// --------------------------------------------------------------------------

/** e.g. "3× Protein milk\n1× Milk 3L\n..." */
export function buildListText(lines: OrderLine[], items: Item[]): string {
  const byId = itemsById(items);
  return lines.map((l) => `${l.qtyOrdered}× ${lineLabel(l, byId)}`).join('\n');
}

/**
 * Copy text to the clipboard. Uses the async Clipboard API in secure contexts
 * and falls back to a hidden <textarea> + execCommand('copy') otherwise (e.g.
 * plain-http previews) so the demo works everywhere. Resolves to whether the
 * copy succeeded.
 */
export async function copyText(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to the legacy path
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
