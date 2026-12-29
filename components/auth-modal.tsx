"use client";
import { FormEvent, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Eye, EyeOff, X } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { userAuth } from "@/lib/supabase";
import "./auth-modal.css";

export type Mode = "login" | "signup" | "reset" | "newpass";

const TITLE = { login: "Log In", signup: "Create account", reset: "Reset password", newpass: "New password" };
const ACTION = { login: "Log In", signup: "Create account", reset: "Send link", newpass: "Save password" };
const NO_KEYS = "Add your Supabase keys in .env.local first.";

interface Props { start: Mode; error?: string; onClose: () => void }

export default function AuthModal({ start, error = "", onClose }: Props) {
  const [mode, setMode] = useState<Mode>(start);
  const [msg, setMsg] = useState(error);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [onClose]);

  function changeMode(next: Mode) {
    setMsg("");
    setMode(next);
  }

  async function google() {
    if (!userAuth) return setMsg(NO_KEYS);
    // Google ke baad user isi page par wapas aayega
    const { error } = await userAuth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } });
    if (error) setMsg(error.message);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userAuth) return setMsg(NO_KEYS);
    const f = new FormData(e.currentTarget);
    const mail = String(f.get("email") ?? "");
    const password = String(f.get("password") ?? "");
    setBusy(true);
    setMsg("");
    if (mode === "login") {
      const { error } = await userAuth.signInWithPassword({ email: mail, password });
      if (error) setMsg(error.message);
      else onClose();
    } else if (mode === "signup") {
      const { data, error } = await userAuth.signUp({ email: mail, password, options: { data: { full_name: String(f.get("name")).trim() }, emailRedirectTo: location.origin } });
      if (error) setMsg(error.message);
      else if (data.session) onClose();
      else setMsg("Check your email to confirm your account.");
    } else if (mode === "reset") {
      const { error } = await userAuth.resetPasswordForEmail(mail, { redirectTo: location.origin + "/?reset=1" });
      setMsg(error ? error.message : "If this email has an account, a reset link is on its way.");
    } else {
      const { error } = await userAuth.updateUser({ password });
      if (error) setMsg(error.message);
      else {
        history.replaceState(null, "", location.pathname);
        onClose();
      }
    }
    setBusy(false);
  }

  return createPortal(
    <div className="auth-shade" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="auth-panel" role="dialog" aria-modal="true" aria-label={TITLE[mode]}>
        <button type="button" className="icon x" aria-label="Close" onClick={onClose}><X size={22} /></button>
        <h2>{TITLE[mode]}</h2>

        <form key={mode} onSubmit={submit}>
          {mode === "signup" && <label><span>Full name <b className="req">*</b></span><input name="name" required autoComplete="name" /></label>}
          {["login", "signup", "reset"].includes(mode) && <label><span>Email <b className="req">*</b></span><input name="email" type="email" required autoComplete="email" /></label>}
          {["login", "signup", "newpass"].includes(mode) && (
            <label><span>Password <b className="req">*</b></span>
              <span className="pass">
                <input name="password" type={show ? "text" : "password"} required minLength={mode === "login" ? undefined : 8} autoComplete={mode === "login" ? "current-password" : "new-password"} />
                <button type="button" className="icon eye" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>
                  {show ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </span>
            </label>
          )}
          {mode === "login" && <button type="button" className="link" onClick={() => changeMode("reset")}>Forgot password?</button>}
          {msg && <p role="status">{msg}</p>}
          <button className="btn dark" disabled={busy}>{ACTION[mode]}</button>
        </form>

        {(mode === "login" || mode === "signup") && <button type="button" className="btn google" onClick={google}><FcGoogle size={20} /> Continue with Google</button>}
        {["login", "signup", "reset"].includes(mode) && (
          <button type="button" className="link" onClick={() => changeMode(mode === "login" ? "signup" : "login")}>
            {mode === "login" ? "New here? Create account" : "Back to Log In"}
          </button>
        )}
      </div>
    </div>,
    document.body
  );
}
