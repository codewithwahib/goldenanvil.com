"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Pencil, Trash2 } from "lucide-react";
import Sidebar from "./sidebar";
import Dashboard from "./dashboard";
import Password from "./password";
import PopupImage from "./popup";
import DropZone from "./dropzone";
import Switch from "@/components/ui/switch";
import "./admin.css";

type Tab = "dashboard" | "products" | "jobs" | "news" | "downloads" | "applications" | "inquiries" | "contacts" | "faqs" | "subscribers" | "clients" | "popup" | "settings";
type Row = Record<string, any>;
const FIELDS: Record<Tab, string[]> = { dashboard: [], products: ["title", "description", "image_url", "sort"], jobs: ["title", "description", "requirements"], news: ["title", "body"], downloads: ["title", "description", "file_url", "sort"], applications: [], inquiries: [], contacts: [], faqs: ["title", "answer", "sort"], subscribers: [], clients: ["title", "image_url", "sort"], popup: [], settings: ["key", "value"] };
const SORTED = ["products", "faqs", "clients", "downloads"];

export default function Admin() {
  const [admin, setAdmin] = useState(false);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [rows, setRows] = useState<Row[]>([]);
  const [edit, setEdit] = useState<Row>({});
  const [msg, setMsg] = useState("");
  const [open, setOpen] = useState(false); // add/edit dialog
  const [step, setStep] = useState(1); // login: email, then password
  const [uploading, setUploading] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);

  const check = useCallback(async () => {
    const { data } = await supabase!.rpc("is_admin");
    setAdmin(data === true);
    return data === true;
  }, []);

  const load = useCallback(async () => {
    if (tab === "dashboard" || tab === "popup") return;
    const { data, error } = await supabase!.from(tab).select("*").order(SORTED.includes(tab) ? "sort" : "id", { ascending: [...SORTED, "settings"].includes(tab) });
    setRows(data ?? []);
    if (error) setMsg(error.message);
  }, [tab]);

  useEffect(() => { if (supabase) check(); }, [check]);
  useEffect(() => { if (admin) load(); }, [admin, load]);

  if (!supabase) return <main className="wrap page"><h1>Admin</h1><p>Add your Supabase keys in .env.local and restart the server.</p></main>;

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");
    if (step === 1) return setStep(2);
    const f = new FormData(e.currentTarget);
    const { error } = await supabase!.auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
    if (error) return setMsg(error.message);
    setMsg((await check()) ? "" : "This account is not an admin.");
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (tab === "downloads" && !edit.file_url) return setMsg("Please upload a file first.");
    const values = Object.fromEntries(FIELDS[tab].map((k) => [k, k === "sort" ? Number(edit[k] || 0) : (edit[k] ?? "")]));
    const { error } = edit.id ? await supabase!.from(tab).update(values).eq("id", edit.id) : await supabase!.from(tab).insert(values);
    setMsg(error ? error.message : "Saved");
    if (!error) { setOpen(false); setEdit({}); load(); }
  }

  async function remove(ids: number[]) {
    if (!confirm(`Delete ${ids.length} item(s)?`)) return;
    const files = tab === "applications" ? rows.filter((r) => ids.includes(r.id)).map((r) => r.cv_path) : [];
    const { error } = await supabase!.from(tab).delete().in("id", ids);
    const cvError = !error && files.length ? (await supabase!.storage.from("cvs").remove(files)).error : null;
    if (!error && tab === "downloads") {
      const paths = rows.filter((r) => ids.includes(r.id)).map((r) => decodeURIComponent(String(r.file_url).split("/object/public/downloads/")[1] ?? "")).filter(Boolean);
      if (paths.length) await supabase!.storage.from("downloads").remove(paths);
    }
    setMsg(error ? error.message : cvError ? `Deleted, but the CV file was not removed: ${cvError.message}` : "Deleted");
    setPicked([]);
    load();
  }

  // CV private hai: 60 second ka download link banta hai
  async function downloadCv(path: string) {
    const { data, error } = await supabase!.storage.from("cvs").createSignedUrl(path, 60, { download: true });
    if (error) return setMsg(error.message);
    location.assign(data.signedUrl);
  }

  async function upload(file?: File) {
    if (!file) return;
    const path = `${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
    setUploading(true);
    setMsg("Uploading...");
    const bucket = tab === "downloads" ? "downloads" : "images";
    const { error } = await supabase!.storage.from(bucket).upload(path, file);
    setUploading(false);
    if (error) return setMsg(error.message);
    const url = supabase!.storage.from(bucket).getPublicUrl(path).data.publicUrl;
    setEdit((v) => ({ ...v, [bucket === "downloads" ? "file_url" : "image_url"]: url }));
    setMsg("File uploaded. Click Save.");
  }

  if (!admin)
    return (
      <main className="adm-login">
        <span className="adm-theme"><Switch /></span>
        <div>
          <h1>Welcome back</h1>
          <p>Sign in to your account</p>
          <form onSubmit={login}>
            <label><input name="email" type="email" placeholder="Please enter your Email" required autoComplete="username" />
              {step === 1 && <button aria-label="Continue">→</button>}</label>
            {step === 2 && (
              <label><input name="password" type="password" placeholder="Password" required autoFocus autoComplete="current-password" />
                <button aria-label="Log in">→</button></label>
            )}
          </form>
          <p role="alert">{msg}</p>
        </div>
      </main>
    );

  const canEdit = FIELDS[tab].length > 0;
  const cols: string[] = canEdit ? [...FIELDS[tab], ...(rows[0]?.created_at ? ["created_at"] : [])] : tab === "applications" ? ["job", "name", "email", "phone", "message", "cv_path", "created_at"] : tab === "inquiries" ? ["name", "company", "product", "phone", "email", "subject", "message", "created_at"] : tab === "contacts" ? ["name", "email", "phone", "message", "created_at"] : ["email", "created_at"];
  const label = (k: string) => (k === "created_at" ? "date" : k === "image_url" ? "image" : k === "cv_path" ? "CV" : k === "file_url" ? "file" : k).replace(/^./, (c) => c.toUpperCase());
  const show = (r: Row, k: string) =>
    k === "file_url" && r[k] ? <a href={r[k]} target="_blank" rel="noreferrer">View</a> : k === "cv_path" ? <button type="button" onClick={() => downloadCv(r[k])}>Download</button> : k === "created_at" ? r[k] ? new Date(r[k]).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", hour12: true }) : "" : k === "image_url" && r[k] ? <img src={r[k]} alt="" /> : String(r[k] ?? "");

  return (
    <main className="adm">
      <Sidebar
        tabs={Object.keys(FIELDS)}
        active={tab}
        onSelect={(t) => { setTab(t as Tab); setRows([]); setPicked([]); setOpen(false); setMsg(""); }}
        onLogout={async () => { await supabase!.auth.signOut(); setAdmin(false); }}
      />
      <section className="adm-main">
        <div className="adm-head"><h2>{tab}</h2><div><Password /><Switch /></div></div>
        {tab === "dashboard" ? <Dashboard /> : tab === "popup" ? <PopupImage /> : <>
        <div className="adm-top">
          <p role="status">{msg}</p>
          {picked.length > 0 && <button onClick={() => remove(picked)}>Delete selected ({picked.length})</button>}
          {canEdit && <button className="primary" onClick={() => { setEdit({}); setMsg(""); setOpen(true); }}>+ Add</button>}
        </div>
        <div className="adm-table">
          <table>
            <thead>
              <tr>
                <th><input type="checkbox" aria-label="Select all" checked={rows.length > 0 && picked.length === rows.length} onChange={(e) => setPicked(e.target.checked ? rows.map((r) => r.id) : [])} /></th>
                <th>S.No</th>
                {cols.map((k) => <th key={k}>{label(k)}</th>)}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id}>
                  <td><input type="checkbox" aria-label="Select row" checked={picked.includes(r.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, r.id] : picked.filter((x) => x !== r.id))} /></td>
                  <td>{i + 1}</td>
                  {cols.map((k) => <td key={k} title={String(r[k] ?? "")}>{show(r, k)}</td>)}
                  <td>
                    {canEdit && <button className="ico" onClick={() => { setEdit(r); setOpen(true); }} aria-label="Edit" title="Edit"><Pencil size={15} /></button>}{" "}
                    <button className="ico" aria-label="Delete" title="Delete" onClick={() => remove([r.id])}><Trash2 size={15} /></button>
                  </td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={cols.length + 3}>No data yet.</td></tr>}
            </tbody>
          </table>
        </div>
        </>}
      </section>

      {open && (
        <div className="adm-modal">
          <form onSubmit={save}>
            {FIELDS[tab].filter((k) => k !== "file_url").map((k) => (
              <label key={k}>{label(k)}
                {["body", "description", "requirements", "value", "answer"].includes(k) ? (
                  <textarea rows={4} value={edit[k] ?? ""} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} />
                ) : (
                  <input type={k === "sort" ? "number" : "text"} required={k === "title" || k === "key"} value={edit[k] ?? ""} onChange={(e) => setEdit({ ...edit, [k]: e.target.value })} />
                )}
              </label>
            ))}
            {FIELDS[tab].includes("image_url") && <>
              <DropZone onFile={upload} disabled={uploading} />
              {edit.image_url && <img className="adm-preview" src={edit.image_url} alt="Selected image" />}
            </>}
            {tab === "downloads" && <>
              <DropZone documents onFile={upload} disabled={uploading} />
              {edit.file_url && <a href={edit.file_url} target="_blank" rel="noreferrer">View uploaded file</a>}
            </>}
            <p role="alert">{msg}</p>
            <div>
              <button type="button" onClick={() => setOpen(false)}>Cancel</button>
              <button className="primary" disabled={uploading}>Save</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
