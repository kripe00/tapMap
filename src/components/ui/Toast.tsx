'use client';

import React, { useEffect } from 'react';
import { Check, Info, X } from 'lucide-react';
import clsx from 'clsx';

interface ToastProps {
  message: string | null;
  type?: 'success' | 'info' | 'error';
  onClose: () => void;
  duration?: number;
}

export default function Toast({ message, type = 'success', onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[200] animate-in fade-in slide-in-from-top-4 duration-300">
      <div className={clsx(
          "flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border backdrop-blur-md",
          type === 'success' && "bg-green-50/90 border-green-200 text-green-800",
          type === 'info' && "bg-blue-50/90 border-blue-200 text-blue-800",
          type === 'error' && "bg-red-50/90 border-red-200 text-red-800"
      )}>
        {type === 'success' && <Check size={16} className="text-green-600" />}
        {type === 'info' && <Info size={16} className="text-blue-600" />}
        {type === 'error' && <X size={16} className="text-red-600" />}
        
        <span className="text-sm font-semibold">{message}</span>
        
        <button onClick={onClose} className="ml-2 opacity-50 hover:opacity-100">
            <X size={14} />
        </button>
      </div>
    </div>
  );
}
