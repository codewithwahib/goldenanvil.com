"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Day = { day: string; views: number; visitors: number };
const W = 800, H = 280, L = 44;

export default function Dashboard() {
  const [days, setDays] = useState<Day[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  useEffect(() => {
    supabase!.rpc("view_stats").then(({ data, error }) => (error ? setError(error.message) : setDays(data)));
    supabase!.from("page_views").select("id", { count: "exact", head: true }).then(({ count }) => setTotal(count ?? 0));
  }, []);
  const max = Math.max(4, ...days.map((d) => d.views));
  const x = (i: number) => L + (i * (W - L - 12)) / Math.max(1, days.length - 1);
  const y = (v: number) => H - 30 - (v / max) * (H - 45);
  const pts = (k: "views" | "visitors") => days.map((d, i) => `${x(i)},${y(d[k])}`).join(" ");
  const today = days[days.length - 1];

  return (
    <>
      <div className="adm-stats">
        {[["Total views", total], ["Today views", today?.views ?? 0], ["Today visitors", today?.visitors ?? 0]].map(([n, v]) => (
          <div key={n}><span>{n}</span><b>{v}</b></div>
        ))}
      </div>
      <div className="adm-chart">
        <header><b>Website Views (7 days)</b><span className="a">○ Views</span><span className="b">○ Visitors</span></header>
        {error && <p role="alert">{error}</p>}
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Views and visitors, last 7 days">
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1={L} x2={W} y1={y(max * f)} y2={y(max * f)} stroke="#8884" strokeDasharray="4" />
              <text x="0" y={y(max * f) + 4}>{Math.round(max * f)}</text>
            </g>
          ))}
          {days.length > 0 && <polygon points={`${x(0)},${y(0)} ${pts("views")} ${x(days.length - 1)},${y(0)}`} fill="#00bba722" />}
          <polyline points={pts("views")} fill="none" stroke="#00bba7" strokeWidth="2" />
          <polyline points={pts("visitors")} fill="none" stroke="#f6339a" strokeWidth="2" strokeDasharray="5" />
          {days.map((d, i) => (
            <g key={d.day}>
              {(["views", "visitors"] as const).map((k) => (
                <circle key={k} cx={x(i)} cy={y(d[k])} r="5" fill="var(--card)" stroke={k === "views" ? "#00bba7" : "#f6339a"} strokeWidth="2"><title>{`${d[k]} ${k}`}</title></circle>
              ))}
              <text x={x(i)} y={H - 6} textAnchor={i === days.length - 1 ? "end" : "middle"}>{d.day.slice(5)}</text>
            </g>
          ))}
        </svg>
      </div>
    </>
  );
}
