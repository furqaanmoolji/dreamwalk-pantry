import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}

/**
 * Pantry Board — modal. White sheet, rounded-2xl, soft navy-tinted backdrop.
 * Scale + fade entrance; on close it runs a 200ms scale-95/opacity-0
 * transition before unmounting. Closes on Escape and on backdrop click.
 */
export function Modal({ open, onClose, title, icon, children }: ModalProps) {
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200); // matches the transition duration
  };

  useEffect(() => {
    if (!open) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className={`fixed inset-0 flex items-center justify-center p-4 z-[99999] transition-all duration-200 ${
        isClosing ? 'opacity-0' : 'opacity-100'
      }`}
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      {/* Backdrop — soft navy tint, light blur */}
      <div className="absolute inset-0 bg-[rgba(27,39,66,0.35)] backdrop-blur-sm" />

      {/* Modal card */}
      <div
        className={`relative w-full max-w-md rounded-2xl overflow-hidden bg-white border border-[rgba(27,39,66,0.08)] shadow-[0_24px_60px_rgba(27,39,66,0.22)] transition-all duration-200 ${
          isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        {/* Header */}
        <div className="p-6 pb-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {icon && (
              <div className="w-14 h-14 shrink-0 rounded-2xl bg-[rgba(255,10,95,0.08)] border border-[rgba(255,10,95,0.18)] flex items-center justify-center text-[#ff0a5f]">
                {icon}
              </div>
            )}
            <h3 className="font-display text-xl font-semibold truncate text-[#1b2742]">{title}</h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="p-2 rounded-xl min-h-[44px] min-w-[44px] flex items-center justify-center text-[rgba(27,39,66,0.45)] hover:text-[#1b2742] hover:bg-[rgba(27,39,66,0.05)] transition-colors focus-visible:outline-2 focus-visible:outline-[#ff0a5f]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 pt-0">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
