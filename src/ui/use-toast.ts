// src/ui/use-toast.ts
import { useCallback } from "react";

type ToastVariant = "default" | "destructive";

// ADICIONEI O className AQUI EMBAIXO
interface ToastProps {
  title: string;
  description?: string;
  variant?: ToastVariant;
  className?: string; // <--- NOVO: Permite passar classes customizadas (bg-green-600...)
  action?: {
    label: string;
    onClick: () => void;
  };
}

type ToastListener = (toast: ToastProps) => void;

let listeners: ToastListener[] = [];

export function toast(props: ToastProps) {
  listeners.forEach((listener) => listener(props));
}

export function useToast() {
  const subscribe = useCallback((listener: ToastListener) => {
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  return { subscribe };
}