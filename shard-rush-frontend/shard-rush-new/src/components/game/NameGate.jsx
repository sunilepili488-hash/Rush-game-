import { useEffect, useState } from "react";
import { updateProfile } from "@/lib/game/storage";
import { GlassButton } from "./GlassButton";

export default function NameGate({ open, onClose, onSaved }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setName("");
      setError("");
    }
  }, [open]);

  if (!open) return null;

  const save = () => {
    const clean = name.trim().replace(/\s+/g, " ").slice(0, 16);
    if (clean.length < 2) {
      setError("Please enter at least 2 characters.");
      return;
    }
    const next = updateProfile({ name: clean });
    onSaved?.(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#2b1846]/45 backdrop-blur-sm" onClick={onClose} />
      <div className="glass sr-pop relative w-full max-w-sm rounded-[28px] p-5">
        <h3 className="font-display text-center text-xl font-extrabold text-[#3b2a5c]">Pick your player name</h3>
        <p className="mt-1 text-center text-sm font-semibold text-[#6b5a8a]">
          Rivals need something to call you. You can change it later.
        </p>
        <input
          autoFocus
          value={name}
          maxLength={16}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => e.key === "Enter" && save()}
          placeholder="Your name"
          className="font-display mt-4 w-full rounded-2xl border-2 border-white bg-white/80 px-4 py-3 text-center text-lg font-extrabold text-[#3b2a5c] outline-none placeholder:text-[#b3a3cd] focus:border-[#c77dff]"
        />
        {error && <p className="mt-2 text-center text-xs font-bold text-rose-500">{error}</p>}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <GlassButton variant="glass" size="md" onClick={onClose} className="w-full">
            Cancel
          </GlassButton>
          <GlassButton variant="primary" size="md" onClick={save} className="w-full">
            Save name
          </GlassButton>
        </div>
      </div>
    </div>
  );
}
