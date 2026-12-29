"use client";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

type Day = { day: string; views: number; visitors: number };
const H = 170, L = 36;
const COLORS = [100, 70, 50, 32, 18].map((n) => `color-mix(in srgb, var(--fg) ${n}%, var(--bg))`);
const SECTIONS = ["products", "news", "downloads", "jobs", "applications", "clients", "faqs", "inquiries", "contacts", "subscribers"];

export default function Dashboard() {
  // graph ki width screen ke mutabiq, taake text ka size na barhe
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(600);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);
  const [days, setDays] = useState<Day[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [counts, setCounts] = useState<[string, number][]>([]);
  const [pages, setPages] = useState<[string, number][]>([]);
  const [leads, setLeads] = useState<[string, number][]>([]);
  useEffect(() => {
    Promise.all(SECTIONS.map(async (t) => [t, (await supabase!.from(t).select("id", { count: "exact", head: true })).count ?? 0] as [string, number])).then(setCounts);
    // top pages: latest 1000 visits
    supabase!.from("page_views").select("path").order("id", { ascending: false }).limit(1000).then(({ data }) => {
      const m: Record<string, number> = {};
      data?.forEach((r) => (m[r.path] = (m[r.path] ?? 0) + 1));
      setPages(Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 5));
    });
    // inquiries per day, last 14 days
    supabase!.from("inquiries").select("created_at").gte("created_at", new Date(Date.now() - 14 * 864e5).toISOString()).then(({ data }) => {
      const key = (d: Date) => d.toLocaleDateString("en-CA");
      setLeads(Array.from({ length: 14 }, (_, i) => {
        const day = key(new Date(Date.now() - (13 - i) * 864e5));
        return [day, data?.filter((r) => key(new Date(r.created_at)) === day).length ?? 0];
      }));
    });
    supabase!.rpc("view_stats").then(({ data, error }) => (error ? setError(error.message) : setDays(data)));
    supabase!.from("page_views").select("id", { count: "exact", head: true }).then(({ count }) => setTotal(count ?? 0));
  }, []);
  const max = Math.max(4, ...days.map((d) => d.views));
  const x = (i: number) => L + (i * (W - L - 12)) / Math.max(1, days.length - 1);
  const y = (v: number) => H - 30 - (v / max) * (H - 45);
  // smooth curve
  const line = (k: "views" | "visitors") => days.map((d, i) => {
    if (!i) return `M${x(0)},${y(d[k])}`;
    const mid = (x(i - 1) + x(i)) / 2;
    return `C${mid},${y(days[i - 1][k])} ${mid},${y(d[k])} ${x(i)},${y(d[k])}`;
  }).join(" ");
  const today = days[days.length - 1];

  const top = Math.max(1, ...counts.map((c) => c[1]));
  const sum = pages.reduce((n, p) => n + p[1], 0);
  const peak = Math.max(1, ...leads.map((l) => l[1]));
  let offset = 0;

  return (
    <div className="adm-dash">
      <div className="adm-stats">
        {[["Total views", total], ["Today views", today?.views ?? 0], ["Today visitors", today?.visitors ?? 0]].map(([n, v]) => (
          <div key={n}><span>{n}</span><b>{v}</b></div>
        ))}
      </div>
      <div className="adm-chart" ref={box}>
        <header><b>Website Views (7 days)</b><span className="a">○ Views</span><span className="b">○ Visitors</span></header>
        {error && <p role="alert">{error}</p>}
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Views and visitors, last 7 days">
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1={L} x2={W} y1={y(max * f)} y2={y(max * f)} stroke="#8884" strokeDasharray="4" />
              <text x="0" y={y(max * f) + 4}>{Math.round(max * f)}</text>
            </g>
          ))}
          {days.map((d, i) => <line key={d.day} x1={x(i)} x2={x(i)} y1={y(max)} y2={y(0)} stroke="#8884" strokeDasharray="4" />)}
          {days.length > 0 && <>
            <path className="draw" pathLength={1} d={line("views")} fill="none" stroke="var(--fg)" strokeWidth="2" />
            <path d={line("visitors")} fill="none" stroke="#999" strokeWidth="2" strokeDasharray="5" />
          </>}
          {days.map((d, i) => (
            <g key={d.day}>
              {(["views", "visitors"] as const).map((k) => (
                <circle key={k} cx={x(i)} cy={y(d[k])} r="4" fill="var(--card)" stroke={k === "views" ? "var(--fg)" : "#999"} strokeWidth="2"><title>{`${d[k]} ${k}`}</title></circle>
              ))}
              <text x={x(i)} y={H - 6} textAnchor={i === days.length - 1 ? "end" : "middle"}>{d.day.slice(5)}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="adm-grid">
        <div className="adm-chart">
          <header><b>Content overview</b></header>
          {counts.map(([n, v], i) => (
            <div className="adm-bar-row" key={n}><span>{n}</span><i><b style={{ width: `${(v / top) * 100}%`, background: "var(--fg)" }} /></i><span>{v}</span></div>
          ))}
        </div>
        <div className="adm-chart">
          <header><b>Top pages</b></header>
          {!sum && <p>No visits yet.</p>}
          <div className="adm-donut">
            <svg viewBox="0 0 42 42" aria-hidden>
              {pages.map(([p, v], i) => {
                const part = (v / sum) * 100, start = offset;
                offset += part;
                return <circle key={p} cx="21" cy="21" r="15.915" fill="none" strokeWidth="6" stroke={COLORS[i]} strokeDasharray={`${part} ${100 - part}`} strokeDashoffset={-start} />;
              })}
            </svg>
            <div>{pages.map(([p, v], i) => <div key={p}><span style={{ color: COLORS[i] }}>● </span>{p} ({Math.round((v / sum) * 100)}%)</div>)}</div>
          </div>
        </div>
        <div className="adm-chart">
          <header><b>Inquiries (14 days)</b></header>
          <div className="adm-cols">
            {leads.map(([d, v]) => <div key={d} title={`${d}: ${v}`}>{v || ""}<i style={{ height: `${(v / peak) * 75}%`, minHeight: 3 }} />{d.slice(8)}</div>)}
          </div>
        </div>
      </div>
    </div>
  );
}
