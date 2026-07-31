import { useEffect, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { GhostButton, Modal, PillButton, PrimaryButton, TextInput } from '../../components/ui';
import type { PillTone } from '../../components/ui';
import { useEasterEgg } from '../../components/EasterEgg';
import type { Urgency } from '../../lib/types';

interface RequestModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (r: { freeText: string; urgency: Urgency; note?: string }) => void;
}

const URGENCY_OPTIONS: { value: Urgency; label: string; tone: PillTone }[] = [
  { value: 'nice_to_have', label: 'Nice to have', tone: 'neutral' },
  { value: 'needed_soon', label: 'Needed soon', tone: 'amber' },
  { value: 'out_now', label: 'Out right now', tone: 'rose' },
];

/** "Ask for something else" — free-text request capture. */
export function RequestModal({ open, onClose, onSubmit }: RequestModalProps) {
  const { openDan, openUltimate } = useEasterEgg();
  const [text, setText] = useState('');
  const [note, setNote] = useState('');
  const [urgency, setUrgency] = useState<Urgency>('nice_to_have');
  const [done, setDone] = useState(false);

  // Reset everything whenever the modal is (re)opened.
  useEffect(() => {
    if (open) {
      setText('');
      setNote('');
      setUrgency('nice_to_have');
      setDone(false);
    }
  }, [open]);

  const canSubmit = text.trim().length > 0;

  const handleSubmit = () => {
    if (!canSubmit) return;
    // Secret commands: typing "/dan" fires the Dan performance and
    // "/dreamwalk" the ultimate encore, instead of filing a request.
    const cmd = text.trim().toLowerCase();
    if (cmd === '/dan') {
      onClose();
      openDan();
      return;
    }
    if (cmd === '/dreamwalk') {
      onClose();
      openUltimate();
      return;
    }
    onSubmit({ freeText: text.trim(), urgency, note: note.trim() || undefined });
    setDone(true);
  };

  const askAnother = () => {
    setText('');
    setNote('');
    setUrgency('nice_to_have');
    setDone(false);
  };

  return (
    <Modal open={open} onClose={onClose} title="Ask for something else" icon={<Sparkles size={22} />}>
      {done ? (
        <div className="flex flex-col gap-4" role="status">
          <div className="flex items-center gap-2 text-[#12796c] font-medium">
            <Check className="w-5 h-5" />
            Got it — added to the list for Wednesday&apos;s order.
          </div>
          <div className="grid grid-cols-2 gap-2">
            <GhostButton type="button" onClick={askAnother}>
              Ask for another
            </GhostButton>
            <PrimaryButton type="button" onClick={onClose}>
              Done
            </PrimaryButton>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-medium tracking-widest uppercase theme-text-muted mb-2">
              What do you need?
            </label>
            <TextInput
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g. Tim Tams"
              autoFocus
            />
          </div>

          <div>
            <span className="block text-xs font-medium tracking-widest uppercase theme-text-muted mb-2">
              How urgent?
            </span>
            <div className="grid grid-cols-3 gap-2">
              {URGENCY_OPTIONS.map((opt) => {
                const selected = urgency === opt.value;
                return (
                  <PillButton
                    key={opt.value}
                    type="button"
                    tone={selected ? opt.tone : 'neutral'}
                    aria-pressed={selected}
                    onClick={() => setUrgency(opt.value)}
                    className={`!px-2 text-xs ${
                      selected ? 'ring-2 ring-[#ff0a5f]' : 'opacity-70'
                    }`}
                  >
                    {opt.label}
                  </PillButton>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium tracking-widest uppercase theme-text-muted mb-2">
              Note <span className="normal-case tracking-normal text-[10px]">(optional)</span>
            </label>
            <TextInput
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Any brand or detail"
            />
          </div>

          <PrimaryButton type="button" onClick={handleSubmit} disabled={!canSubmit}>
            Add to the list
          </PrimaryButton>
        </div>
      )}
    </Modal>
  );
}

export default RequestModal;
