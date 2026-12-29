import "./how-it-works.css";

const STEPS = [
  ["Send your requirements", "Use the Contact page or email our sales team with your project details."],
  ["Confirm the specs", "Switchboards, switchgear, busways or transformers, matched to UL, ANSI, IEEE and CSA standards."],
  ["Get your quote", "Sales confirms pricing and the current lead time for your equipment."],
  ["Manufacturing", "Built in Excelsior Springs, Missouri and Chennai, India, with custom utility metering if needed."],
  ["Delivery", "Busways from 6 weeks, dry type transformers 12, UL 891 switchboards 14, MV switchgear about 22."],
];

export default function HowItWorks() {
  return (
    <section className="hiw">
      <h2>How it works</h2>
      <div className="hiw-board">
        <svg viewBox="0 0 1000 1130" preserveAspectRatio="none" aria-hidden="true">
          <path d="M290 150C500 150 550 270 710 270C850 270 500 350 290 450C290 600 550 720 750 720C950 720 500 800 290 930" />
        </svg>
        {STEPS.map(([title, text], i) => (
          <article key={title} className="hiw-card">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 3a1 1 0 0 1 .117 1.993l-.117.007v4.764l1.894 3.789a1 1 0 0 1 .1.331l.006.116v2a1 1 0 0 1-.883.993L17 17h-4v4a1 1 0 0 1-1.993.117L11 21v-4H7a1 1 0 0 1-.993-.883L6 16v-2a1 1 0 0 1 .06-.34l.046-.107L8 9.762V5a1 1 0 0 1-.117-1.993L8 3h8z" /></svg>
            <div>
              <b>0{i + 1}</b>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
