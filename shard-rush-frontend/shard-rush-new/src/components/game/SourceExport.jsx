import { useState } from "react";
import { CheckCircle2, Download, FileArchive, Loader2 } from "lucide-react";
import { GlassButton } from "./GlassButton";
import { SOURCE_FILE_COUNT, ZIP_FILENAME, buildSourceZip } from "@/lib/export/gameSource";

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function SourceExport() {
  const [status, setStatus] = useState("idle");
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");

  const download = async () => {
    setStatus("building");
    setError("");
    await new Promise((r) => setTimeout(r, 80));
    try {
      const blob = buildSourceZip();
      if (!blob || blob.size === 0) throw new Error("empty archive");
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = ZIP_FILENAME;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 6000);
      setInfo({ size: blob.size, files: SOURCE_FILE_COUNT, date: new Date() });
      setStatus("done");
    } catch (e) {
      setError("The archive could not be created in this browser.");
      setStatus("error");
    }
  };

  return (
    <div className="rounded-2xl bg-white/55 p-3">
      <div className="flex items-start gap-2">
        <FileArchive className="mt-0.5 h-4 w-4 shrink-0 text-[#8a6ab5]" strokeWidth={2.6} />
        <div className="min-w-0">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#5b4680]">Poki build package</div>
          <p className="mt-0.5 text-[10px] font-semibold leading-snug text-[#8a6ab5]">
            Packages the full HTML5 game project ({SOURCE_FILE_COUNT} files: engine, puzzle generator, rivals, every
            screen, assets manifest, README and Poki checklist) — ready for <b>npm install &amp;&amp; npm run build</b>.
            No keys, tokens or secrets are included.
          </p>
        </div>
      </div>

      <GlassButton
        variant="blue"
        size="md"
        icon={status === "building" ? Loader2 : Download}
        className="mt-2 w-full"
        disabled={status === "building"}
        onClick={download}
      >
        {status === "building" ? "PACKAGING…" : "DOWNLOAD POKI GAME ZIP"}
      </GlassButton>

      {status === "done" && info && (
        <div className="mt-2 rounded-xl bg-emerald-50 px-2.5 py-2">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={3} /> Download started
          </div>
          <dl className="mt-1 grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px] font-bold text-[#4b3670]">
            <dt className="text-[#8a6ab5]">File</dt>
            <dd className="truncate text-right">{ZIP_FILENAME}</dd>
            <dt className="text-[#8a6ab5]">Size</dt>
            <dd className="text-right">{formatSize(info.size)}</dd>
            <dt className="text-[#8a6ab5]">Files</dt>
            <dd className="text-right">{info.files}</dd>
            <dt className="text-[#8a6ab5]">Created</dt>
            <dd className="text-right">
              {info.date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
            </dd>
          </dl>
        </div>
      )}

      {status === "error" && (
        <p className="mt-2 text-[10px] font-bold text-rose-500">{error}</p>
      )}
    </div>
  );
}
