// src/ui/toaster.tsx
import { useEffect, useState } from "react";
import { useToast } from "./use-toast";

interface ToastData {
  title: string;
  description?: string;
  variant?: "default" | "destructive";
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function Toast() {
  const { subscribe } = useToast();
  const [toast, setToast] = useState<ToastData | null>(null);

  useEffect(() => {
    return subscribe((data) => {
      setToast(data);
      setTimeout(() => setToast(null), 4000);
    });
  }, [subscribe]);

  if (!toast) return null;

  const isError = toast.variant === "destructive";

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <div
        className={`rounded-lg shadow-lg p-4 min-w-[280px]
        ${isError ? "bg-red-600 text-white" : "bg-surface text-text-primary"}
        `}
      >
        <p className="font-semibold">{toast.title}</p>

        {toast.description && (
          <p className="text-sm opacity-90 mt-1">{toast.description}</p>
        )}

        {toast.action && (
          <button
            onClick={toast.action.onClick}
            className="mt-3 text-sm underline"
          >
            {toast.action.label}
          </button>
        )}
      </div>
    </div>
  );
}
