import { useState, type ReactNode } from 'react';
import { Modal, SuccessButton, TextInput } from '../../components/ui';

interface MoneyModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  icon?: ReactNode;
  label: string;
  confirmLabel: string;
  initialValue?: number;
  onConfirm: (amount: number) => void;
}

/**
 * A small modal that collects a single dollar amount and confirms it. Shared by
 * "Mark as placed" (order total) and "Confirm delivery" (receipt total).
 */
export function MoneyModal({
  open,
  onClose,
  title,
  icon,
  label,
  confirmLabel,
  initialValue,
  onConfirm,
}: MoneyModalProps) {
  const [value, setValue] = useState(initialValue != null ? initialValue.toFixed(2) : '');

  const amount = Number.parseFloat(value);
  const valid = Number.isFinite(amount) && amount >= 0;

  const handleConfirm = () => {
    if (!valid) return;
    onConfirm(Math.round(amount * 100) / 100);
  };

  return (
    <Modal open={open} onClose={onClose} title={title} icon={icon}>
      <label
        className="block text-sm font-medium mb-2 text-[rgba(27,39,66,0.7)]"
        htmlFor="money-modal-input"
      >
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[rgba(27,39,66,0.45)] pointer-events-none">
          $
        </span>
        <TextInput
          id="money-modal-input"
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          autoFocus
          placeholder="0.00"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleConfirm();
          }}
          className="pl-8 tabular-nums"
        />
      </div>
      <div className="mt-6 flex justify-end">
        <SuccessButton type="button" onClick={handleConfirm} disabled={!valid}>
          {confirmLabel}
        </SuccessButton>
      </div>
    </Modal>
  );
}

export default MoneyModal;
