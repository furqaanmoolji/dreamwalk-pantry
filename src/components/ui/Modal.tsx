import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}

/**
 * §19 — Modal. Scale + fade entrance; on close it runs a 200ms
 * scale-95/opacity-0 transition before unmounting. Closes on Escape and on
 * backdrop click.
 */
export function Modal({ open, onClose, title, icon, children }: ModalProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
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
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Modal card */}
      <div
        className={`relative w-full max-w-md rounded-2xl overflow-hidden shadow-2xl transition-all duration-200 ${
          isClosing ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        } ${
          isDark
            ? 'bg-gradient-to-br from-[#1a1a2e] to-[#12121a] border border-white/[0.1] shadow-black/50'
            : 'bg-white border border-slate-200 shadow-slate-200/50'
        }`}
      >
        {/* Header */}
        <div className="p-6 pb-4 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {icon && (
              <div className="w-14 h-14 shrink-0 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                {icon}
              </div>
            )}
            <h3
              className={`text-xl font-semibold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}
            >
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className={`p-2 rounded-xl min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-indigo-500 ${
              isDark
                ? 'hover:bg-white/[0.06] text-white/40 hover:text-white'
                : 'hover:bg-slate-100 text-slate-400 hover:text-slate-600'
            }`}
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
