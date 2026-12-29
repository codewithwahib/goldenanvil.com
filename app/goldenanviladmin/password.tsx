"use client";
import { FormEvent, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Password() {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function change(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (d.next !== d.again) return setMsg("New passwords do not match.");
    setBusy(true);
    const { data } = await supabase!.auth.getUser();
    const check = await supabase!.auth.signInWithPassword({ email: data.user?.email ?? "", password: d.current });
    if (check.error) { setBusy(false); return setMsg("Current password is wrong."); }
    const { error } = await supabase!.auth.updateUser({ password: d.next });
    setBusy(false);
    setMsg(error ? error.message : "Password changed.");
    if (!error) form.reset();
  }

  return (
    <>
      <button onClick={() => { setMsg(""); setOpen(true); }}>Change password</button>
      {open && (
        <div className="adm-modal">
          <form onSubmit={change}>
            <label><span>Current password <b className="req">*</b></span><input name="current" type="password" required autoComplete="current-password" /></label>
            <label><span>New password <b className="req">*</b></span><input name="next" type="password" required minLength={8} autoComplete="new-password" /></label>
            <label><span>Confirm new password <b className="req">*</b></span><input name="again" type="password" required minLength={8} autoComplete="new-password" /></label>
            <p role="status">{msg}</p>
            <div>
              <button type="button" onClick={() => setOpen(false)}>Close</button>
              <button className="primary" disabled={busy}>Save</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
