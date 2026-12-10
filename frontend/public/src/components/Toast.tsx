"use client";

import { useState, createContext, useContext, ReactNode } from "react";

interface ToastData {
  id: string;
  message: string;
  type: "success" | "error" | "info" | "warning";
}

interface ToastContextType {
  toasts: ToastData[];
  addToast: (message: string, type?: ToastData["type"]) => void;
}

const ToastContext = createContext<ToastContextType>({
  toasts: [],
  addToast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const addToast = (message: string, type: ToastData["type"] = "info") => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const getBorderColor = (type: string) => {
    switch (type) {
      case "success": return "border-emerald-500/50";
      case "error": return "border-red-500/50";
      case "warning": return "border-amber-500/50";
      default: return "border-blue-500/50";
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "success": return "check_circle";
      case "error": return "error";
      case "warning": return "warning";
      default: return "info";
    }
  };

  const getTextColor = (type: string) => {
    switch (type) {
      case "success": return "text-emerald-400";
      case "error": return "text-red-400";
      case "warning": return "text-amber-400";
      default: return "text-blue-400";
    }
  };

  return (
    <ToastContext.Provider value={{ toasts, addToast }}>
      {children}
      <div className="fixed top-20 right-4 z-[100] space-y-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${getBorderColor(toast.type)} glass-panel shadow-xl toast-enter transition-all duration-300`}
          >
            <span className={`material-symbols-outlined ${getTextColor(toast.type)} text-lg`}>
              {getIcon(toast.type)}
            </span>
            <span className="text-sm text-white">{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
