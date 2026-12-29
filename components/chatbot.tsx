"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, Send, X } from "lucide-react";
import "./chatbot.css";

type Msg = { role: "user" | "assistant"; content: string };
const HELLO = "Hello! Ask me about our products, lead times, careers or how to get a quote.";
const IDEAS = ["What are your lead times?", "Where do you manufacture?", "How do I get a quote?"];

export default function ChatBot() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [msgs, busy, open]);
  if (path.startsWith("/goldenanviladmin")) return null;

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs(next);
    setText("");
    setBusy(true);
    let answer = "Connection problem. Please try again.";
    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ messages: next }) });
      answer = (await res.json()).reply ?? answer;
    } catch {}
    setMsgs([...next, { role: "assistant", content: answer }]);
    setBusy(false);
  }

  const send = (e: FormEvent) => { e.preventDefault(); ask(text); };

  return (
    <div className="chat">
      {open && (
        <div className="chat-box" role="dialog" aria-label="Golden Anvil assistant" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
          <div className="chat-head">Golden Anvil assistant</div>
          <div className="chat-list" aria-live="polite">
            <p className="bot">{HELLO}</p>
            {!msgs.length && IDEAS.map((q) => <button key={q} type="button" className="chat-idea" onClick={() => ask(q)}>{q}</button>)}
            {msgs.map((m, i) => <p key={i} className={m.role === "user" ? "me-msg" : "bot"}>{m.content}</p>)}
            {busy && <p className="bot">Typing...</p>}
            <div ref={end} />
          </div>
          <form onSubmit={send}>
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Type your question" aria-label="Your question" autoFocus />
            <button type="submit" aria-label="Send" disabled={busy || !text.trim()}><Send size={16} /></button>
          </form>
          <small>AI answers can be wrong. Please do not share private information.</small>
        </div>
      )}
      <button type="button" className="chat-fab" aria-label={open ? "Close chat" : "Open chat"} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </div>
  );
}
