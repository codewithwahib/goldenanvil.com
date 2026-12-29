"use client";
import { useEffect, useState } from "react";
import { Upload } from "lucide-react";

type Props = { onFile: (file: File) => void; disabled?: boolean; documents?: boolean };
const DOCS = [".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx"];

export default function DropZone({ onFile, disabled, documents }: Props) {
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");

  // box se bahar file gire to browser usay khol na de
  useEffect(() => {
    const stop = (e: DragEvent) => { if (e.dataTransfer?.types.includes("Files")) e.preventDefault(); };
    addEventListener("dragover", stop);
    addEventListener("drop", stop);
    return () => { removeEventListener("dragover", stop); removeEventListener("drop", stop); };
  }, []);

  const pick = (file?: File) => {
    if (!file || disabled) return;
    if (documents) {
      if (!DOCS.some((x) => file.name.toLowerCase().endsWith(x))) return setError("Only PDF, Word, PowerPoint or Excel files can be uploaded.");
      if (file.size > 20 * 1024 * 1024) return setError("The file must be 20 MB or smaller.");
    } else if (!file.type.startsWith("image/")) return setError("Only image files can be uploaded.");
    setError("");
    onFile(file);
  };

  return (
    <>
      <label className={`adm-drop${over ? " over" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false); }}
        onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}>
        <Upload size={22} />
        <span>{disabled ? "Uploading..." : documents ? "Drag and drop a file here, or click to browse (PDF, Word, PowerPoint, Excel)" : "Drag and drop an image here, or click to browse"}</span>
        <input type="file" accept={documents ? DOCS.join(",") : "image/*"} disabled={disabled} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
