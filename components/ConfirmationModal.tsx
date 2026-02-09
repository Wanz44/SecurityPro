
import React from 'react';

interface ConfirmationModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  type?: 'danger' | 'warning' | 'info';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Annuler',
  onConfirm,
  onCancel,
  type = 'info'
}) => {
  if (!isOpen) return null;

  const typeStyles = {
    danger: {
      icon: 'fa-triangle-exclamation',
      color: 'text-red-500',
      bg: 'bg-red-500/10',
      button: 'bg-red-600 hover:bg-red-500 shadow-red-900/40',
      border: 'border-red-500/30'
    },
    warning: {
      icon: 'fa-circle-exclamation',
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
      button: 'bg-orange-600 hover:bg-orange-500 shadow-orange-900/40',
      border: 'border-orange-500/30'
    },
    info: {
      icon: 'fa-circle-info',
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
      button: 'bg-blue-600 hover:bg-blue-500 shadow-blue-900/40',
      border: 'border-blue-500/30'
    }
  };

  const currentStyle = typeStyles[type];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm animate-fade-in" onClick={onCancel}></div>
      <div className={`relative w-full max-w-md glass-panel rounded-[40px] border ${currentStyle.border} shadow-2xl overflow-hidden animate-bounce-in p-8 text-center`}>
        <div className={`w-20 h-20 ${currentStyle.bg} ${currentStyle.color} rounded-3xl mx-auto flex items-center justify-center text-3xl mb-6 shadow-xl`}>
          <i className={`fas ${currentStyle.icon}`}></i>
        </div>
        
        <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-3">{title}</h2>
        <p className="text-slate-400 text-sm font-medium leading-relaxed mb-8">
          {message}
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onConfirm}
            className={`flex-1 py-4 rounded-2xl text-white font-black uppercase text-xs tracking-[0.2em] transition-all shadow-xl ${currentStyle.button}`}
          >
            {confirmLabel}
          </button>
          <button
            onClick={onCancel}
            className="flex-1 py-4 bg-slate-800 hover:bg-slate-700 text-slate-400 font-black uppercase text-xs tracking-widest rounded-2xl transition-all"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
