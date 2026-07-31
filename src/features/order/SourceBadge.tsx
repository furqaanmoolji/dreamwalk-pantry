import type { LineSource } from '../../lib/types';
import { sourceBadge } from './orderLines';

/** Tiny uppercase provenance badge for an order line (§4 tiny label). */
export function SourceBadge({ source }: { source: LineSource }) {
  const { label, tone } = sourceBadge(source);

  const color =
    tone === 'amber'
      ? 'text-[#8a5a12]' // honey
      : tone === 'request'
        ? 'text-[#6365b7]' // indigo
        : 'text-[rgba(27,39,66,0.4)]'; // muted navy

  return (
    <span className={`text-[10px] font-medium tracking-widest uppercase ${color}`}>{label}</span>
  );
}

export default SourceBadge;
