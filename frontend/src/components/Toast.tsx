"use client";

import { useEffect } from "react";
import { CheckCircle2, XCircle, X } from "lucide-react";

interface ToastProps {
  message: string;
  type?: "success" | "error";
  onClose: () => void;
}

export default function Toast({ message, type = "success", onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === "success";

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div
        className={`flex items-center gap-3 rounded-xl px-4 py-3 shadow-lg text-sm font-medium ${
          isSuccess ? "bg-green-600 text-white" : "bg-red-600 text-white"
        }`}
      >
        {isSuccess ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
        {message}
        <button onClick={onClose} className="ml-2 opacity-80 hover:opacity-100">
          <X size={15} />
        </button>
      </div>
    </div>
  );
}