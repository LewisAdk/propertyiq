import { documentAssistant } from "./routes";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  SlidersHorizontal,
  Table2,
  Sun,
  Moon,
  Columns2,
  ArrowUpRight,
} from "lucide-react";
import { money, pct, multiple } from "./format";
import type { Assumptions, Model } from "../finance/types";
import { calculate } from "../finance/model";

import { criteriaOf, judge, quickActuals } from "../finance/criteria";
import { decodeSaved, STORAGE_KEY, type SavedAnalysis } from "../data/storage";
import { originOf } from "../data/provenance";
const raw = [
  () => import("./cover0.svg?raw"),
  () => import("./cover1.svg?raw"),
  () => import("./cover2.svg?raw"),
];
const examples: Assumptions[] = [
  {
    origin: "example",
    name: "The Linden",
    location: "Logan Square, Chicago",
    taxesGrowth: 0.03,
    insuranceGrowth: 0.03,
    inflation: 0.03,
    taxReassessment: false,
    reassessmentRate: 0.02,
    exitCapMode: "manual",
    exitSpread: 0.00625,
    requiredReturn: 0.13,
    minDscr: 1.25,
    minDebtYield: 0.08,
    ioConvention: "after-io",
    accrual: "30/360",
    startDate: "2026-10-01",
    units: 24,
    price: 4200000,
    rent: 1975,
    otherIncome: 1350,
    mode: "manual",
    occupiedMonthlyRent: 0,
    vacancy: 0.05,
    creditLoss: 0,
    concessions: 0,
    rentGrowth: 0.035,
    otherGrowth: 0.035,
    expenseGrowth: 0.03,
    expenses: {
      taxes: 75140,
      insurance: 32045,
      repairs: 39780,
      utilities: 26520,
      payroll: 22100,
      administration: 10608,
      marketing: 5525,
      other: 9282,
    },
    managementMode: "percent",
    management: 0,
    reserves: 300,
    annualCapex: 9300,
    loanMode: "ltv",
    ltv: 0.65,
    loanAmount: 1820000,
    rate: 0.06125,
    amortization: 30,
    maturity: 10,
    interestOnlyMonths: 0,
    loanFee: 0,
    closingCosts: 84000,
    initialCapex: 112000,
    hold: 5,
    exitCap: 0.0815,
    sellingCosts: 0.025,
    criteria: { minDscr: 1.25 },
  },
  {
    origin: "example",
    name: "Alden Court",
    location: "Hyde Park, Chicago",
    taxesGrowth: 0.03,
    insuranceGrowth: 0.03,
    inflation: 0.03,
    taxReassessment: false,
    reassessmentRate: 0.02,
    exitCapMode: "manual",
    exitSpread: 0.00625,
    requiredReturn: 0.13,
    minDscr: 1.25,
    minDebtYield: 0.08,
    ioConvention: "after-io",
    accrual: "30/360",
    startDate: "2026-10-01",
    units: 18,
    price: 2925000,
    rent: 1990,
    otherIncome: 750,
    mode: "manual",
    occupiedMonthlyRent: 0,
    vacancy: 0.06,
    creditLoss: 0,
    concessions: 0,
    rentGrowth: 0.03,
    otherGrowth: 0.03,
    expenseGrowth: 0.03,
    expenses: {
      taxes: 59568,
      insurance: 25404,
      repairs: 31536,
      utilities: 21024,
      payroll: 17520,
      administration: 8410,
      marketing: 4380,
      other: 7358,
    },
    managementMode: "percent",
    management: 0,
    reserves: 300,
    annualCapex: 7600,
    loanMode: "ltv",
    ltv: 0.6,
    loanAmount: 1820000,
    rate: 0.05875,
    amortization: 30,
    maturity: 10,
    interestOnlyMonths: 0,
    loanFee: 0,
    closingCosts: 58500,
    initialCapex: 65000,
    hold: 5,
    exitCap: 0.0765,
    sellingCosts: 0.025,
    criteria: { minDscr: 1.25 },
  },
  {
    origin: "example",
    name: "West Lake Lofts",
    location: "West Loop, Chicago",
    taxesGrowth: 0.035,
    insuranceGrowth: 0.035,
    inflation: 0.035,
    taxReassessment: false,
    reassessmentRate: 0.02,
    exitCapMode: "manual",
    exitSpread: 0.00625,
    requiredReturn: 0.13,
    minDscr: 1.25,
    minDebtYield: 0.08,
    ioConvention: "after-io",
    accrual: "30/360",
    startDate: "2026-10-01",
    units: 32,
    price: 7250000,
    rent: 2680,
    otherIncome: 2300,
    mode: "manual",
    occupiedMonthlyRent: 0,
    vacancy: 0.05,
    creditLoss: 0,
    concessions: 0,
    rentGrowth: 0.0375,
    otherGrowth: 0.0375,
    expenseGrowth: 0.035,
    expenses: {
      taxes: 134980,
      insurance: 57565,
      repairs: 71460,
      utilities: 47640,
      payroll: 39700,
      administration: 19056,
      marketing: 9925,
      other: 16674,
    },
    managementMode: "percent",
    management: 0,
    reserves: 300,
    annualCapex: 11900,
    loanMode: "ltv",
    ltv: 0.62,
    loanAmount: 1820000,
    rate: 0.0625,
    amortization: 30,
    maturity: 10,
    interestOnlyMonths: 0,
    loanFee: 0,
    closingCosts: 145000,
    initialCapex: 180000,
    hold: 5,
    exitCap: 0.079,
    sellingCosts: 0.025,
    criteria: { minDscr: 1.25 },
  },
];
const title = (a: Assumptions) => a.name || "Untitled property";
const styleIndex = (a: Assumptions) =>
  Math.max(
    0,
    examples.findIndex((e) => e.name === a.name),
  );
function Thumbnail({ index }: { index: number }) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let active = true;
    let url = "";
    raw[index]()
      .then(({ default: svg }) => {
        if (!active) return;
        const still = svg
          .replace("@media (prefers-reduced-motion:no-preference)", "@media all")
          .replaceAll("5.6s linear both", "5.6s linear both paused")
          .replace(
            "</style>",
            "@media (prefers-color-scheme: dark) { * { animation-delay: -5.6s !important } }</style>",
          );
        url = URL.createObjectURL(new Blob([still], { type: "image/svg+xml" }));
        setSrc(url);
      })
      .catch(() => {});
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [index]);
  return <img alt="" src={src} style={{ colorScheme: "inherit" }} />;
}
export function PropertyLabel({ a }: { a: Assumptions }) {
  return (
    <div className="pi-property">
      <Thumbnail index={styleIndex(a)} />
      <strong>{title(a)}</strong>
      <span>{a.location}</span>
    </div>
  );
}
function Illustration({
  index,
  move,
  count,
}: {
  index: number;
  move: (n: number) => void;
  count: number;
}) {
  const frame = useRef<HTMLDivElement>(null),
    range = useRef<HTMLInputElement>(null),
    control = useRef<(to: number, animate: boolean) => void>(() => {});
  const [ready, show] = useState(false);
  useEffect(() => {
    let cancelled = false,
      raf = 0;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const theme = () =>
      document.documentElement.dataset.theme === "dark" ? 1 : 0;
    let target = theme();
    let position = target;
    let animations: Animation[] = [];
    function paint(value: number) {
      position = value;
      for (const animation of animations) animation.currentTime = value * 5600;
      if (range.current) range.current.value = String(value * 1000);
    }
    function seek(to: number, animate: boolean) {
      cancelAnimationFrame(raf);
      const from = position;
      if (!animate || media.matches || from === to) return paint(to);
      const start = performance.now();
      const duration = 2400 * Math.abs(to - from);
      function tick(now: number) {
        if (cancelled) return;
        const fraction = Math.max(0, Math.min(1, (now - start) / duration));
        paint(from + (to - from) * fraction);
        if (fraction < 1) raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
    }
    function sync() {
      if (target === theme()) return;
      target = theme();
      seek(target, true);
    }
    function preference() {
      seek(target, false);
      show(!media.matches && animations.length > 0);
    }
    raw[index % 3]()
      .then(({ default: svg }) => {
        const el = frame.current;
        if (!el || cancelled) return;
        // Use the bundled keyframes as a paused timeline, including for static night mode.
        el.innerHTML = svg.replace(
          "@media (prefers-reduced-motion:no-preference)",
          "@media all",
        );
        animations = el.getAnimations({ subtree: true });
        for (const animation of animations) animation.pause();
        target = theme();
        paint(target);
        control.current = seek;
        show(!media.matches && animations.length > 0);
        media.addEventListener("change", preference);
        window.addEventListener("propertyiq:theme", sync);
      })
      .catch(() => {
        if (!cancelled) show(false);
      });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      media.removeEventListener("change", preference);
      window.removeEventListener("propertyiq:theme", sync);
      control.current = () => {};
    };
  }, [index]);
  const touch = useRef<[number, number]>([0, 0]);
  return (
    <div className="pi-art">
      <div
        className="pi-scene"
        role="img"
        aria-label="Architectural illustration"
        ref={frame}
        onTouchStart={(e) => {
          touch.current = [e.touches[0].clientX, e.touches[0].clientY];
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touch.current[0];
          if (
            Math.abs(dx) > 60 &&
            Math.abs(e.changedTouches[0].clientY - touch.current[1]) < 45
          )
            move(dx < 0 ? 1 : -1);
        }}
      />
      <div className="pi-pager">
        <button aria-label="Previous property" onClick={() => move(-1)}>
          <ArrowLeft />
        </button>
        {String(index + 1).padStart(2, "0")}
        <span>/</span>
        {String(count).padStart(2, "0")}
        <button aria-label="Next property" onClick={() => move(1)}>
          <ArrowRight />
        </button>
      </div>
      <div className="pi-time" hidden={!ready}>
        <button onClick={() => control.current(0, true)} aria-label="Daylight">
          <Sun />
        </button>
        <input
          aria-label="Illustration time of day"
          ref={range}
          type="range"
          min="0"
          max="1000"
          defaultValue="0"
          onInput={(e) =>
            control.current(e.currentTarget.valueAsNumber / 1000, false)
          }
        />
        <button onClick={() => control.current(1, true)} aria-label="Night">
          <Moon />
        </button>
      </div>
    </div>
  );
}
type Analysis = { a: Assumptions; m: Model };
export function Returns({ a, m, full = false }: Analysis & { full?: boolean }) {
  const y = m.years[0],
    values = [
      ["Levered IRR", pct(m.irr)],
      ["Year 1 DSCR", multiple(y.dscr)],
      ["Cash-on-cash", pct(quickActuals(m)?.coc ?? null)],
    ];
  if (full)
    values.push(["Exit cap rate", pct(m.effectiveExitCap ?? a.exitCap)]);
  return (
    <div className="pi-returns">
      {values.map(([k, v]) => (
        <div key={k}>
          <span>{k}</span>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
}
function Curve({ a, m }: Analysis) {
  const [key, set] = useState("cash"),
    [sel, hover] = useState<number | null>(null);
  const series = m.years
    .slice(0, a.hold)
    .map((y) =>
      key === "cash"
        ? y.operatingCash
        : key === "noi"
          ? y.noi
          : y.debt?.balance,
    );
  const n = series.length,
    j = Math.min(sel ?? n - 1, n - 1);
  const vals = series.map((v) => v ?? 0),
    lo = Math.min(...vals),
    hi = Math.max(...vals);
  const X = (i: number) => 16 + (i * 568) / Math.max(n - 1, 1),
    Y = (v: number) => (hi === lo ? 94 : 166 - (133 * (v - lo)) / (hi - lo));
  const points = vals.map((v, i) => X(i) + "," + Y(v)).join(" ");
  return (
    <div className="pi-curve">
      <div className="pi-row">
        <select
          aria-label="Chart measure"
          value={key}
          onChange={(e) => set(e.target.value)}
        >
          <option value="cash">Cash flow to equity</option>
          <option value="noi">Net operating income</option>
          <option value="debt">Loan balance</option>
        </select>
        <span>
          Year {j + 1} <b>{money(series[j])}</b>
        </span>
      </div>
      {series.some((v) => v == null) ? (
        <p>Some years are unavailable. Review loan maturity.</p>
      ) : (
        <>
          <svg
            viewBox="0 0 600 197"
            role="img"
            aria-label={"Year " + (j + 1) + " " + money(series[j])}
            preserveAspectRatio="none"
            onPointerMove={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              hover(
                Math.max(
                  0,
                  Math.min(
                    n - 1,
                    Math.round(
                      ((((e.clientX - b.x) * 600) / b.width - 16) * (n - 1)) /
                        568,
                    ),
                  ),
                ),
              );
            }}
            onPointerLeave={() => hover(null)}
          >
            <defs>
              <pattern
                id="pi-lines"
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M-1 1L1 -1M0 6L6 0M5 7L7 5"
                  stroke="var(--pi-mark)"
                  strokeWidth="1.35"
                  opacity=".42"
                />
              </pattern>
            </defs>
            {[33, 77, 121, 166].map((v) => (
              <path
                key={v}
                d={"M16 " + v + "H584"}
                stroke="var(--border)"
                strokeDasharray="3 4"
              />
            ))}
            <polygon
              points={points + " 584,192 16,192"}
              fill="url(#pi-lines)"
            />
            <polyline
              fill="none"
              points={points}
              stroke="var(--pi-mark)"
              strokeWidth="3.4"
            />
            {vals.map((v, i) => (
              <circle
                key={i}
                cx={X(i)}
                cy={Y(v)}
                r={i === j ? 6 : 4.5}
                strokeWidth="2.6"
                stroke="var(--pi-mark)"
                fill={i === j ? "var(--pi-mark)" : "var(--surface)"}
              />
            ))}
          </svg>
          <div className="pi-years">
            {vals.map((v, i) => (
              <button
                aria-label={"Year " + (i + 1) + " " + money(v)}
                aria-pressed={j === i}
                key={i}
                onClick={() => hover(i)}
              >
                {n > 6 ? "Y" : "Year "}
                {i + 1}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
function Ledger({ a, m }: Analysis) {
  const [index, change] = useState(0),
    y = m.years[Math.min(index, a.hold - 1)],
    cash = y.operatingCash;
  const rows: [string, number | null, string][] = [
    ["Operating costs", y.opex, "var(--pi-cost)"],
    ["Debt service", y.debt?.service ?? null, "#83a4b7"],
    ["Reserves & CapEx", y.reserves + y.capex, "#c9b795"],
    ["Cash to equity", cash, "var(--pi-mark)"],
  ];
  return (
    <div className="pi-ledger">
      <div className="pi-row">
        <h3>Income allocation</h3>
        <select
          value={y.year - 1}
          onChange={(e) => change(+e.target.value)}
          aria-label="Allocation year"
        >
          {m.years.slice(0, a.hold).map((q, i) => (
            <option value={i} key={i}>
              Year {i + 1}
            </option>
          ))}
        </select>
      </div>
      <div className="pi-row">
        Effective income <b>{money(y.egi)}</b>
      </div>
      {cash != null && (
        <div className="pi-stack">
          {rows.map(([k, n, c]) => (
            <i key={k} style={{ flex: Math.max(n ?? 0, 0), background: c }} />
          ))}
        </div>
      )}
      {rows.map(([k, n, c]) => (
        <div
          key={k}
          className={"pi-line " + (n != null && n < 0 ? "negative" : "")}
        >
          <i style={{ background: c }} />
          {n != null && n < 0 ? "Funding gap" : k}
          <b>{money(n)}</b>
        </div>
      ))}
      {cash != null && cash < 0 && (
        <p className="negative">
          Uses exceed income by {money(-cash)} before sale.
        </p>
      )}
    </div>
  );
}
export function Highlights({ a, m }: Analysis) {
  const target = a.requiredReturn ?? 0.1,
    gap = m.irr == null ? null : m.irr - target,
    tests = judge(target, criteriaOf(a.criteria), quickActuals(m)).filter(
      (t) => t.target != null,
    ),
    meets = tests.every((t) => t.state === "meets");
  return (
    <div className="pi-highlights">
      <p className={meets ? "pi-good" : "pi-review"}>
        {gap == null
          ? "Return unavailable. Check the exit and financing terms."
          : (meets ? "Meets your targets. " : "Review the deal. ") +
            (Math.abs(gap) < 0.00005
              ? "IRR matches"
              : "IRR is " +
                Math.abs(gap * 100).toFixed(2) +
                " points " +
                (gap >= 0 ? "above" : "below")) +
            " your " +
            pct(target) +
            " target."}
      </p>
      <Returns a={a} m={m} full />
      <div className="pi-figs">
        <Curve a={a} m={m} />
        <Ledger a={a} m={m} />
      </div>
    </div>
  );
}
function loadBook() {
  let saved: SavedAnalysis[] = [];
  try {
    saved = decodeSaved(localStorage.getItem(STORAGE_KEY));
  } catch {
    /* Original recovery flow remains in LocalAnalyses. */
  }
  const list = [
    ...saved,
    ...examples.map((assumptions, i) => ({
      id: "sample-" + i,
      name: assumptions.name,
      savedAt: "",
      assumptions,
      scenarios: { upside: {}, downside: {} },
    })),
  ];
  return list.map((entry) => ({
    ...entry,
    a: entry.assumptions,
    m: calculate(entry.assumptions),
  }));
}
function watchRoute(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
}
const reviewingDocuments = () =>
  documentAssistant &&
  ["#documents", "#research-lab"].includes(window.location.hash);
export default function DealBook({
  open,
}: {
  open: (item: SavedAnalysis, where: "overview" | "cash" | "edit") => void;
}) {
  const list = useMemo(loadBook, []),
    [index, select] = useState(0),
    [compare, setCompare] = useState(false),
    item = list[index],
    { a, m } = item;
  // Keep the selected deal while the document assistant owns the page.
  if (useSyncExternalStore(watchRoute, reviewingDocuments)) return null;
  return (
    <div className="pi-home">
      <section className="pi-hero" aria-label="Featured property">
        <Illustration
          index={index}
          count={list.length}
          move={(n) => select((index + n + list.length) % list.length)}
        />
        <div className="pi-story">
          <div className="pi-meta">
            Multifamily <i />
            {a.units} units <i />
            {originOf(a) === "example" ? "Sample deal" : "Saved analysis"}
          </div>
          <h2 aria-live="polite" className={title(a).length > 14 ? "long" : ""}>
            <button onClick={() => open(item, "overview")}>{title(a)}</button>
          </h2>
          <p>
            {a.location} · {money(a.price)}
          </p>
          {m.errors.length ? (
            <p role="alert">{m.errors.join(" ")}</p>
          ) : (
            <>
              <Returns a={a} m={m} />
              <Curve key={item.id} a={a} m={m} />
            </>
          )}
          <div className="pi-actions">
            <button className="pi-primary" onClick={() => open(item, "edit")}>
              <SlidersHorizontal />
              Edit assumptions
            </button>
            <button className="pi-outline" onClick={() => open(item, "cash")}>
              <Table2 />
              Cash flows
            </button>
          </div>
        </div>
      </section>
      <section id="deal-book">
        <div className="pi-row">
          <h2>
            {compare ? "Compare deals" : "Deal book"}{" "}
            <sup>{String(list.length).padStart(2, "0")}</sup>
          </h2>
          <button onClick={() => setCompare(!compare)}>
            <Columns2 />
            {compare ? "Back to list" : "Compare"}
          </button>
        </div>
        <div className="table-scroll">
          <table>
            {compare ? (
              <>
                <thead>
                  <tr>
                    <th>Property</th>
                    {list.map((d) => (
                      <th key={d.id}>
                        <button onClick={() => open(d, "overview")}>
                          {d.name} ↗
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      ["Units", ({ a }) => String(a.units)],
                      ["Price", ({ a }) => money(a.price)],
                      ["Equity", ({ m }) => money(m.initialEquity)],
                      ["Year 1 NOI", ({ m }) => money(m.years[0]?.noi)],
                      ["DSCR", ({ m }) => multiple(m.years[0]?.dscr)],
                      ["Levered IRR", ({ m }) => pct(m.irr)],
                      ["Multiple", ({ m }) => multiple(m.multiple)],
                      [
                        "Exit cap",
                        ({ a, m }) => pct(m.effectiveExitCap ?? a.exitCap),
                      ],
                    ] as [string, (d: Analysis) => string][]
                  ).map(([k, fn]) => (
                    <tr key={k}>
                      <th>{k}</th>
                      {list.map((d) => (
                        <td key={d.id}>{fn(d)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </>
            ) : (
              <>
                <thead>
                  <tr>
                    {[
                      "Property",
                      "Purchase price",
                      "Year 1 NOI",
                      "DSCR",
                      "Levered IRR",
                      "",
                    ].map((k) => (
                      <th key={k}>{k}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {list.map((d, i) => (
                    <tr
                      key={d.id}
                      className="pi-item"
                      onClick={() => open(d, "overview")}
                    >
                      <td>
                        <button>
                          <Thumbnail index={i % 3} />
                          <span>
                            {title(d.a)}
                            <small>
                              {d.a.location}
                              {originOf(d.a) === "example" ? " · Sample" : ""}
                            </small>
                          </span>
                        </button>
                      </td>
                      <td>{money(d.a.price)}</td>
                      <td>{money(d.m.years[0]?.noi)}</td>
                      <td>{multiple(d.m.years[0]?.dscr)}</td>
                      <td>{pct(d.m.irr)}</td>
                      <td>
                        <ArrowUpRight />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </>
            )}
          </table>
        </div>
      </section>
    </div>
  );
}
