import { AlertTriangle } from "lucide-react";
import { GlassButton } from "./GlassButton";

export default function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#2b1846]/45 backdrop-blur-sm" onClick={onCancel} />
      <div className="glass sr-pop relative w-full max-w-sm rounded-[28px] p-5 text-center">
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-rose-100 text-rose-500">
          <AlertTriangle className="h-6 w-6" strokeWidth={2.6} />
        </div>
        <h3 className="font-display text-xl font-extrabold text-[#3b2a5c]">{title}</h3>
        <p className="mt-1 text-sm font-semibold leading-snug text-[#6b5a8a]">{message}</p>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <GlassButton variant="glass" size="md" onClick={onCancel} className="w-full">
            Stay
          </GlassButton>
          <GlassButton variant="primary" size="md" onClick={onConfirm} className="w-full">
            {confirmLabel}
          </GlassButton>
        </div>
      </div>
    </div>
  );
}
