import { useEffect, useState } from 'react';
import { Smartphone } from 'lucide-react';
import { Modal, PrimaryButton, TextInput } from '../../components/ui';

export interface DeviceDraft {
  name: string;
  note?: string;
}

interface AddDeviceModalProps {
  open: boolean;
  mode: 'add' | 'edit';
  initial?: DeviceDraft;
  onClose: () => void;
  onSubmit: (draft: DeviceDraft) => void;
}

/** Custodian add/edit form for a device (name + optional note). */
export function AddDeviceModal({ open, mode, initial, onClose, onSubmit }: AddDeviceModalProps) {
  const [name, setName] = useState('');
  const [note, setNote] = useState('');

  // Seed the fields whenever the modal (re)opens.
  useEffect(() => {
    if (open) {
      setName(initial?.name ?? '');
      setNote(initial?.note ?? '');
    }
  }, [open, initial]);

  const canSubmit = name.trim().length > 0;

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit({ name: name.trim(), note: note.trim() || undefined });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add device' : 'Edit device'}
      icon={<Smartphone size={22} />}
    >
      <div className="flex flex-col gap-4">
        <div>
          <label className="mb-2 block text-xs font-medium uppercase tracking-widest theme-text-muted">
            Device name
          </label>
          <TextInput
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. iPad Air"
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium uppercase tracking-widest theme-text-muted">
            Note <span className="text-[10px] normal-case tracking-normal">(optional)</span>
          </label>
          <TextInput
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. RED case, or a colour to tell duplicates apart"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
          />
        </div>

        <PrimaryButton type="button" onClick={handleSubmit} disabled={!canSubmit}>
          {mode === 'add' ? 'Add device' : 'Save changes'}
        </PrimaryButton>
      </div>
    </Modal>
  );
}

export default AddDeviceModal;
