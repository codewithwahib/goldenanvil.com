"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import DropZone from "./dropzone";

// image ko chhota karke text (data URL) banata hai, taake database mai save ho sake
async function shrink(file: File) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/webp", 0.8);
}

export default function PopupImage() {
  const [url, setUrl] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase!.from("settings").select("value").eq("key", "popup_image").maybeSingle()
      .then(({ data, error }) => (error ? setMsg(error.message) : setUrl(data?.value ?? "")));
  }, []);

  async function save(value: string, done: string) {
    const { error } = await supabase!.from("settings").upsert({ key: "popup_image", value }, { onConflict: "key" });
    if (error) return setMsg(error.message);
    setUrl(value);
    setMsg(done);
  }

  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    setMsg("Uploading...");
    try {
      const path = `popup-${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
      const { error } = await supabase!.storage.from("images").upload(path, file);
      if (!error) await save(supabase!.storage.from("images").getPublicUrl(path).data.publicUrl, "Saved");
      else await save(await shrink(file), `Saved in database (Storage error: ${error.message})`);
    } catch {
      setMsg("This image could not be read. Please try a JPG or PNG file.");
    }
    setBusy(false);
  }

  return (
    <div className="adm-chart">
      <p>This image pops up when a visitor first opens the website.</p>
      {url ? <img src={url} alt="Current popup" style={{ maxWidth: 360, width: "100%", margin: "16px 0", display: "block" }} /> : <p>No popup image.</p>}
      <DropZone onFile={upload} disabled={busy} />
      {url && <button type="button" className="btn" onClick={() => save("", "Popup removed")}>Remove popup</button>}
      <p role="status">{msg}</p>
    </div>
  );
}
