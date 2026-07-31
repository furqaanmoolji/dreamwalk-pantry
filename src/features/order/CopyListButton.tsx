import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { GhostButton } from '../../components/ui';
import type { Item, OrderLine } from '../../lib/types';
import { buildListText, copyText } from './copyList';

interface CopyListButtonProps {
  lines: OrderLine[];
  items: Item[];
  className?: string;
}

/**
 * Shared "copy the order as a plain-text list" button. The Copy icon swaps to
 * an emerald Check for 2s after a successful copy.
 */
export function CopyListButton({ lines, items, className = '' }: CopyListButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleCopy = async () => {
    const ok = await copyText(buildListText(lines, items));
    if (!ok) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <GhostButton type="button" onClick={handleCopy} className={className}>
      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
      {copied ? 'Copied' : 'Copy list as text'}
    </GhostButton>
  );
}

export default CopyListButton;
