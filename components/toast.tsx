"use client";

import { useEffect } from "react";
import { EssetionalTickCircleBold, EssetionalCloseCircleBold, EssetionalInfoCircleBold } from "react-icons-sax";

interface ToastProps {
  message: string;
  type?: "success" | "error" | "info";
  isOpen: boolean;
  onClose: () => void;
  duration?: number;
}

export function Toast({
  message,
  type = "info",
  isOpen,
  onClose,
  duration = 3000,
}: ToastProps) {
  useEffect(() => {
    if (isOpen && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [isOpen, duration, onClose]);

  if (!isOpen) return null;

  const bgColor = {
    success: "bg-green-500",
    error: "bg-red-500",
    info: "bg-blue-500",
  }[type];

  const Icon = {
    success: EssetionalTickCircleBold,
    error: EssetionalCloseCircleBold,
    info: EssetionalInfoCircleBold,
  }[type];

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-top">
      <div className={`${bgColor} text-white px-6 py-4 rounded-2xl shadow-lg flex items-center gap-3 min-w-[300px]`}>
        <Icon size={24} />
        <p className="flex-1 font-medium">{message}</p>
        <button
          onClick={onClose}
          className="hover:bg-white/20 rounded-full p-1 transition-colors"
        >
          <EssetionalCloseCircleBold size={20} />
        </button>
      </div>
    </div>
  );
}
