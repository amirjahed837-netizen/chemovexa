"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/pages/PageHeader";
import { Container } from "@/components/ui/Container";
import { GlassCard } from "@/components/ui/GlassCard";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  QUANTUM_ELEMENTS,
  type CategoryId,
  type QuantumElement,
} from "@/lib/chem/quantum-elements";
import { ELEMENT_PROPS, type ElementProps } from "@/lib/chem/element-props";

/* ------------------------------------------------------------------ data */

type El = QuantumElement & ElementProps;

const PROPS_BY_Z = new Map(ELEMENT_PROPS.map((p) => [p.z, p]));
const ELEMENTS: El[] = QUANTUM_ELEMENTS.map((q) => ({ ...q, ...PROPS_BY_Z.get(q.z)! }));
const BY_Z = new Map(ELEMENTS.map((e) => [e.z, e]));

type Mode =
  | "category"
  | "block"
  | "state"
  | "en"
  | "radius"
  | "ie"
  | "ea"
  | "density"
  | "mp"
  | "bp"
  | "year";

type Numeric = Exclude<Mode, "category" | "block" | "state">;

const NUMERIC: Record<Numeric, { get: (e: El) => number | null; unit: string; log?: boolean; digits: number }> = {
  en: { get: (e) => e.en, unit: "", digits: 2 },
  radius: { get: (e) => e.radius, unit: "pm", digits: 0 },
  ie: { get: (e) => e.ie, unit: "eV", digits: 2 },
  ea: { get: (e) => e.ea, unit: "eV", digits: 2 },
  density: { get: (e) => e.density, unit: "g/cm³", log: true, digits: 3 },
  mp: { get: (e) => e.mp, unit: "K", digits: 0 },
  bp: { get: (e) => e.bp, unit: "K", digits: 0 },
  year: { get: (e) => (e.year && e.year > 0 ? e.year : null), unit: "", digits: 0 },
};

const BLOCK_HEX: Record<string, string> = { s: "#f43f5e", p: "#facc15", d: "#38bdf8", f: "#c084fc" };
const STATE_HEX = { solid: "#94a3b8", liquid: "#38bdf8", gas: "#f472b6", unknown: "#475569" } as const;

/* ------------------------------------------------------------------ i18n */

const STR = {
  en: {
    eyebrow: "Chemistry — Interactive Tool",
    title: "Interactive Periodic Table",
    description:
      "All 118 elements with real data: colour the table by any property, slide the temperature to watch phases change, and open a full card for every element.",
    search: "Search: Fe, iron, آهن, 26…",
    colourBy: "Colour by",
    temperature: "Temperature",
    open3d: "Open 3D quantum lab",
    open3dEl: "See orbitals in 3D",
    noData: "no data",
    modes: {
      category: "Category",
      block: "Block (s/p/d/f)",
      state: "Phase at temperature",
      en: "Electronegativity",
      radius: "Atomic radius",
      ie: "Ionization energy",
      ea: "Electron affinity",
      density: "Density",
      mp: "Melting point",
      bp: "Boiling point",
      year: "Discovery year",
    } as Record<Mode, string>,
    states: { solid: "Solid", liquid: "Liquid", gas: "Gas", unknown: "Unknown" },
    f: {
      mass: "Atomic mass",
      config: "Electron configuration",
      shells: "Electrons per shell",
      particles: "Protons · Neutrons · Electrons",
      group: "Group / Period",
      block: "Block",
      phase: "Phase at",
      mp: "Melting point",
      bp: "Boiling point",
      density: "Density",
      en: "Electronegativity (Pauling)",
      radius: "Atomic radius",
      ie: "1st ionization energy",
      ea: "Electron affinity",
      ox: "Oxidation states",
      year: "Discovered",
      ancient: "Known since antiquity",
      uses: "Uses",
      predicted: "predicted",
    },
    source: "Data: PubChem Periodic Table (NCBI). Radii are van der Waals radii; values for superheavy elements are predicted or unknown.",
  },
  fa: {
    eyebrow: "شیمی — ابزار تعاملی",
    title: "جدول تناوبی تعاملی",
    description:
      "همهٔ ۱۱۸ عنصر با داده‌های واقعی: جدول را بر اساس هر خاصیتی رنگ کن، دما را تغییر بده تا تغییر فاز را ببینی، و کارت کامل هر عنصر را باز کن.",
    search: "جستجو: Fe، آهن، iron، ۲۶…",
    colourBy: "رنگ‌بندی بر اساس",
    temperature: "دما",
    open3d: "آزمایشگاه کوانتومی سه‌بعدی",
    open3dEl: "دیدن اوربیتال‌ها به‌صورت سه‌بعدی",
    noData: "بدون داده",
    modes: {
      category: "دسته",
      block: "بلوک (s/p/d/f)",
      state: "فاز در دمای انتخابی",
      en: "الکترونگاتیوی",
      radius: "شعاع اتمی",
      ie: "انرژی یونش",
      ea: "الکترون‌خواهی",
      density: "چگالی",
      mp: "نقطهٔ ذوب",
      bp: "نقطهٔ جوش",
      year: "سال کشف",
    } as Record<Mode, string>,
    states: { solid: "جامد", liquid: "مایع", gas: "گاز", unknown: "نامشخص" },
    f: {
      mass: "جرم اتمی",
      config: "آرایش الکترونی",
      shells: "الکترون در هر لایه",
      particles: "پروتون · نوترون · الکترون",
      group: "گروه / دوره",
      block: "بلوک",
      phase: "فاز در",
      mp: "نقطهٔ ذوب",
      bp: "نقطهٔ جوش",
      density: "چگالی",
      en: "الکترونگاتیوی (پاولینگ)",
      radius: "شعاع اتمی",
      ie: "انرژی نخستین یونش",
      ea: "الکترون‌خواهی",
      ox: "اعداد اکسایش",
      year: "سال کشف",
      ancient: "شناخته‌شده از دوران باستان",
      uses: "کاربردها",
      predicted: "پیش‌بینی‌شده",
    },
    source: "داده‌ها: جدول تناوبی PubChem (NCBI). شعاع‌ها شعاع واندروالسی‌اند؛ مقادیر عناصر فوق‌سنگین پیش‌بینی‌شده یا نامعلوم‌اند.",
  },
};

const CAT_FA: Record<CategoryId, string> = {
  alkali: "فلزات قلیایی",
  alkaline: "قلیایی خاکی",
  transition: "فلزات واسطه",
  "post-transition": "پس‌واسطه",
  metalloid: "شبه‌فلزها",
  nonmetal: "نافلزها",
  halogen: "هالوژن‌ها",
  noble: "گازهای نجیب",
  lanthanide: "لانتانیدها",
  actinide: "اکتینیدها",
};
const CAT_EN: Record<CategoryId, string> = {
  alkali: "Alkali metals",
  alkaline: "Alkaline earth",
  transition: "Transition metals",
  "post-transition": "Post-transition",
  metalloid: "Metalloids",
  nonmetal: "Nonmetals",
  halogen: "Halogens",
  noble: "Noble gases",
  lanthanide: "Lanthanides",
  actinide: "Actinides",
};

/* --------------------------------------------------------------- helpers */

const toFaDigits = (s: string) => s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
const fromFaDigits = (s: string) =>
  s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

// cyan → indigo → pink → amber, perceptually readable on the dark theme
const RAMP = [
  [34, 211, 238],
  [99, 102, 241],
  [236, 72, 153],
  [251, 191, 36],
];
function ramp(t: number): string {
  const x = Math.min(1, Math.max(0, t)) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(x));
  const f = x - i;
  const c = RAMP[i].map((v, k) => Math.round(v + (RAMP[i + 1][k] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function stateAt(e: El, T: number): keyof typeof STATE_HEX {
  if (e.mp == null && e.bp == null) return e.state ?? "unknown";
  if (e.mp != null && T < e.mp) return "solid";
  if (e.bp != null && T < e.bp) return "liquid";
  if (e.bp == null) return e.state === "gas" ? "gas" : "unknown";
  return "gas";
}

function fmt(n: number | null, digits: number) {
  if (n == null) return null;
  return n.toLocaleString("en-US", { maximumFractionDigits: digits });
}

/** dataset rows: 1–7 main table, 9–10 f-block (row 8 is the spacer) */
function gridPos(e: El): { gridRow: number; gridColumn: number } {
  return { gridRow: e.row, gridColumn: e.col };
}

/* ------------------------------------------------------------- component */

export function PeriodicTableApp() {
  const { locale } = useI18n();
  const fa = locale === "fa";
  const s = fa ? STR.fa : STR.en;
  const num = (v: string) => (fa ? toFaDigits(v) : v);

  const [mode, setMode] = useState<Mode>("category");
  const [temp, setTemp] = useState(298);
  const [selected, setSelected] = useState(26);
  const [hover, setHover] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CategoryId | null>(null);

  // deep link: ?z=26
  useEffect(() => {
    const z = Number(new URLSearchParams(window.location.search).get("z"));
    if (!(z >= 1 && z <= 118)) return;
    const id = requestAnimationFrame(() => setSelected(z));
    return () => cancelAnimationFrame(id);
  }, []);

  const matches = useMemo(() => {
    const q = fromFaDigits(query.trim()).toLowerCase();
    if (!q) return null;
    return new Set(
      ELEMENTS.filter(
        (e) =>
          e.sym.toLowerCase() === q ||
          e.name.toLowerCase().includes(q) ||
          e.fa.includes(query.trim()) ||
          String(e.z) === q,
      ).map((e) => e.z),
    );
  }, [query]);

  // a search that narrows to one element focuses its card
  const focusZ = matches && matches.size === 1 ? [...matches][0] : selected;

  const range = useMemo(() => {
    if (!(mode in NUMERIC)) return null;
    const spec = NUMERIC[mode as Numeric];
    const vals = ELEMENTS.map(spec.get).filter((v): v is number => v != null && (!spec.log || v > 0));
    const tf = (v: number) => (spec.log ? Math.log10(v) : v);
    return { min: Math.min(...vals), max: Math.max(...vals), tf, spec };
  }, [mode]);

  function colourOf(e: El): string | null {
    switch (mode) {
      case "category":
        return CATEGORY_META[e.cat as CategoryId]?.hex ?? "#64748b";
      case "block":
        return BLOCK_HEX[e.block];
      case "state":
        return STATE_HEX[stateAt(e, temp)];
      default: {
        const v = range!.spec.get(e);
        if (v == null || (range!.spec.log && v <= 0)) return null;
        const t = (range!.tf(v) - range!.tf(range!.min)) / (range!.tf(range!.max) - range!.tf(range!.min) || 1);
        return ramp(t);
      }
    }
  }

  function cellValue(e: El): string | null {
    if (mode === "category" || mode === "block") return null;
    if (mode === "state") return null;
    const spec = NUMERIC[mode as Numeric];
    return fmt(spec.get(e), mode === "density" ? 2 : spec.digits);
  }

  const el = BY_Z.get(hover ?? focusZ)!;
  const elMeta = CATEGORY_META[el.cat as CategoryId] ?? CATEGORY_META.nonmetal;
  const neutrons = Math.max(0, Math.round(el.mass) - el.z);

  return (
    <div className="relative">
      <PageHeader eyebrow={s.eyebrow} title={s.title} description={s.description}>
        <Link
          href="/chemistry/periodic-table/3d"
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-4 py-1.5 text-sm text-cyan-200 transition hover:bg-cyan-400/20"
        >
          {s.open3d} →
        </Link>
      </PageHeader>

      <Container className="pb-24 pt-8">
        {/* toolbar */}
        <GlassCard className="flex flex-wrap items-end gap-4 p-4">
          <label className="block min-w-[12rem] flex-1">
            <span className="mb-1 block text-[11px] text-slate-400">{s.colourBy}</span>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as Mode)}
              className="w-full rounded-lg border border-white/10 bg-ink-850 px-2.5 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400/50"
            >
              {(Object.keys(s.modes) as Mode[]).map((m) => (
                <option key={m} value={m}>
                  {s.modes[m]}
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-[12rem] flex-1">
            <span className="mb-1 block text-[11px] text-slate-400">&nbsp;</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={s.search}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-2.5 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-cyan-400/50"
            />
          </label>
          {mode === "state" && (
            <label className="block w-full sm:min-w-[16rem] sm:flex-1">
              <span className="mb-1 flex justify-between text-[11px] text-slate-400">
                <span>{s.temperature}</span>
                <span className="font-mono text-cyan-200" dir="ltr">
                  {temp} K · {Math.round(temp - 273.15)} °C
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={6000}
                step={1}
                value={temp}
                onChange={(e) => setTemp(Number(e.target.value))}
                className="w-full accent-cyan-400"
                dir="ltr"
              />
            </label>
          )}
        </GlassCard>

        {/* legend */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs">
          {mode === "category" &&
            CATEGORY_ORDER.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(cat === c ? null : c)}
                className={cn(
                  "rounded-full border px-2.5 py-1 transition",
                  cat === c ? "text-white" : "border-white/10 text-slate-300 hover:border-white/25",
                )}
                style={cat === c ? { borderColor: CATEGORY_META[c].border, background: CATEGORY_META[c].bg } : undefined}
              >
                <span className="me-1.5 inline-block size-2 rounded-full" style={{ background: CATEGORY_META[c].hex }} />
                {fa ? CAT_FA[c] : CAT_EN[c]}
              </button>
            ))}
          {mode === "block" &&
            Object.entries(BLOCK_HEX).map(([b, hex]) => (
              <span key={b} className="rounded-full border border-white/10 px-2.5 py-1 text-slate-300">
                <span className="me-1.5 inline-block size-2 rounded-full" style={{ background: hex }} />
                {b}-block
              </span>
            ))}
          {mode === "state" &&
            (Object.keys(STATE_HEX) as (keyof typeof STATE_HEX)[]).map((k) => (
              <span key={k} className="rounded-full border border-white/10 px-2.5 py-1 text-slate-300">
                <span className="me-1.5 inline-block size-2 rounded-full" style={{ background: STATE_HEX[k] }} />
                {s.states[k]}
              </span>
            ))}
          {range && (
            <div className="flex w-full max-w-md items-center gap-2 font-mono text-[11px] text-slate-400" dir="ltr">
              <span>{fmt(range.min, range.spec.digits)}</span>
              <span
                className="h-2 flex-1 rounded-full"
                style={{ background: `linear-gradient(to right, ${[0, 0.33, 0.66, 1].map(ramp).join(",")})` }}
              />
              <span>
                {fmt(range.max, range.spec.digits)} {range.spec.unit}
              </span>
              {range.spec.log && <span className="text-slate-500">(log)</span>}
            </div>
          )}
        </div>

        <div className="mt-4 grid gap-5 xl:grid-cols-[1fr_22rem]">
          {/* table */}
          <GlassCard className="overflow-x-auto p-3 sm:p-4">
            <div
              dir="ltr"
              className="grid min-w-[840px] gap-[3px]"
              style={{ gridTemplateColumns: "repeat(18, minmax(0, 1fr))", gridTemplateRows: "repeat(7, auto) 10px repeat(2, auto)" }}
            >
              {ELEMENTS.map((e) => {
                const colour = colourOf(e);
                const dim =
                  (matches && !matches.has(e.z)) || (cat && e.cat !== cat && mode === "category");
                const active = e.z === focusZ;
                const value = cellValue(e);
                return (
                  <button
                    key={e.z}
                    type="button"
                    onClick={() => {
                      setSelected(e.z);
                      if (matches?.size === 1) setQuery("");
                    }}
                    onMouseEnter={() => setHover(e.z)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(e.z)}
                    onBlur={() => setHover(null)}
                    aria-label={`${e.z} ${e.name}`}
                    aria-pressed={active}
                    style={{
                      ...gridPos(e),
                      borderColor: colour ? `${colour}${active ? "" : "80"}` : "rgba(255,255,255,0.08)",
                      background: colour ? `color-mix(in srgb, ${colour} ${active ? 38 : 16}%, transparent)` : "rgba(255,255,255,0.02)",
                    }}
                    className={cn(
                      "relative aspect-[4/5] rounded-md border px-0.5 pt-0.5 text-center transition duration-150",
                      "hover:z-10 hover:scale-[1.12] focus-visible:z-10 focus-visible:scale-[1.12] focus-visible:outline-none",
                      active && "z-10 ring-2 ring-white/70",
                      dim && "opacity-20",
                    )}
                  >
                    <span className="absolute left-1 top-0.5 font-mono text-[8px] text-slate-400 sm:text-[9px]">{e.z}</span>
                    <span className="mt-2.5 block font-mono text-sm font-bold leading-none text-white sm:text-base">{e.sym}</span>
                    <span className="mt-0.5 block truncate text-[7px] leading-tight text-slate-300 sm:text-[8px]">
                      {value ?? (fa ? e.fa : e.name)}
                    </span>
                  </button>
                );
              })}
            </div>
          </GlassCard>

          {/* detail card */}
          <GlassCard className="h-fit p-5 xl:sticky xl:top-24">
            <div className="flex items-start gap-4">
              <div
                className="flex size-20 shrink-0 flex-col items-center justify-center rounded-xl border"
                style={{ borderColor: elMeta.border, background: elMeta.bg }}
                dir="ltr"
              >
                <span className="font-mono text-[10px] text-slate-300">{el.z}</span>
                <span className="font-mono text-3xl font-bold" style={{ color: elMeta.hex }}>
                  {el.sym}
                </span>
                <span className="font-mono text-[10px] text-slate-400">{el.mass}</span>
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-xl font-bold text-white">{fa ? el.fa : el.name}</h2>
                <p className="text-sm text-slate-400">{fa ? el.name : el.fa}</p>
                <span
                  className="mt-2 inline-block rounded-full border px-2 py-0.5 text-[11px]"
                  style={{ borderColor: elMeta.border, color: elMeta.hex }}
                >
                  {fa ? CAT_FA[el.cat as CategoryId] : CAT_EN[el.cat as CategoryId]}
                </span>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <Field label={s.f.config} wide>
                <span dir="ltr" className="font-mono">{el.config}</span>
              </Field>
              <Field label={s.f.shells}>
                <span dir="ltr" className="font-mono">{el.shells.join(", ")}</span>
              </Field>
              <Field label={s.f.particles}>
                <span dir="ltr" className="font-mono">
                  {el.z} · {neutrons} · {el.z}
                </span>
              </Field>
              <Field label={s.f.group}>
                {num(`${el.group || "—"} / ${el.period}`)}
              </Field>
              <Field label={s.f.block}>
                <span className="font-mono">{el.block}</span>
              </Field>
              <Field label={`${s.f.phase} ${num(String(temp))} K`}>
                {s.states[stateAt(el, temp)]}
                {el.predicted && <span className="text-slate-500"> ({s.f.predicted})</span>}
              </Field>
              <Field label={s.f.density}>{unitVal(el.density, "g/cm³", 4, s.noData)}</Field>
              <Field label={s.f.mp}>{tempVal(el.mp, s.noData)}</Field>
              <Field label={s.f.bp}>{tempVal(el.bp, s.noData)}</Field>
              <Field label={s.f.en}>{unitVal(el.en, "", 2, s.noData)}</Field>
              <Field label={s.f.radius}>{unitVal(el.radius, "pm", 0, s.noData)}</Field>
              <Field label={s.f.ie}>{ieVal(el.ie, s.noData)}</Field>
              <Field label={s.f.ea}>{unitVal(el.ea, "eV", 3, s.noData)}</Field>
              <Field label={s.f.year}>
                {el.year === 0 ? s.f.ancient : el.year ? num(String(el.year)) : s.noData}
              </Field>
            </dl>

            {el.ox && (
              <div className="mt-4">
                <p className="text-[11px] text-slate-400">{s.f.ox}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5" dir="ltr">
                  {el.ox.split(",").map((o) => (
                    <span key={o} className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-xs text-slate-200">
                      {o}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {el.uses.length > 0 && (
              <div className="mt-4">
                <p className="text-[11px] text-slate-400">{s.f.uses}</p>
                <ul className="mt-1.5 space-y-1 text-[13px] leading-relaxed text-slate-300" dir="ltr">
                  {el.uses.map((u) => (
                    <li key={u}>• {u}</li>
                  ))}
                </ul>
              </div>
            )}

            <Link
              href={`/chemistry/periodic-table/3d?z=${el.z}`}
              className="mt-5 block rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3 py-2 text-center text-sm text-cyan-200 transition hover:bg-cyan-400/20"
            >
              {s.open3dEl} →
            </Link>
          </GlassCard>
        </div>

        <p className="mt-4 text-center text-[11px] text-slate-500">{s.source}</p>
      </Container>
    </div>
  );
}

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={cn("min-w-0", wide && "col-span-2")}>
      <dt className="text-[11px] text-slate-400">{label}</dt>
      <dd className="mt-0.5 text-slate-100">{children}</dd>
    </div>
  );
}

function unitVal(v: number | null, unit: string, digits: number, none: string) {
  if (v == null) return <span className="text-slate-500">{none}</span>;
  return (
    <span dir="ltr" className="font-mono">
      {fmt(v, digits)} {unit}
    </span>
  );
}

function tempVal(k: number | null, none: string) {
  if (k == null) return <span className="text-slate-500">{none}</span>;
  return (
    <span dir="ltr" className="font-mono">
      {fmt(k, 1)} K <span className="text-slate-500">({fmt(k - 273.15, 1)} °C)</span>
    </span>
  );
}

function ieVal(ev: number | null, none: string) {
  if (ev == null) return <span className="text-slate-500">{none}</span>;
  return (
    <span dir="ltr" className="font-mono">
      {fmt(ev, 3)} eV <span className="text-slate-500">({fmt(ev * 96.485, 0)} kJ/mol)</span>
    </span>
  );
}
