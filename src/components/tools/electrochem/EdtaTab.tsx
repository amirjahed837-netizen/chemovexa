"use client";

import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { num, fmt } from "@/lib/chem/format";
import { Field, NumInput, Select, SubTabs, MethodNote } from "@/components/tools/calculator/shared";
import { CurveChart, DerivativeChart, SpeciesChart } from "@/components/tools/titration/TitrationCharts";
import { EDTA_LOGK, EDTA_PKAS, EDTA_INDICATORS, alphaY4, edtaCurve, edtaVe, pMAt } from "@/lib/chem/edta";
import { derivativeSeries } from "@/lib/chem/titration";

const EDTA_SPECIES = ["H₄Y", "H₃Y⁻", "H₂Y²⁻", "HY³⁻", "Y⁴⁻"];
const IND_COLORS = ["#22d3ee", "#e879f9", "#fbbf24", "#34d399", "#f87171", "#c084fc"];

export function EdtaTab() {
  const { t } = useI18n();
  const p = t.electro.edta;

  const [metal, setMetal] = useState("ca");
  const [logKf, setLogKf] = useState("10.65");
  const [cM, setCM] = useState("0.0050");
  const [vM, setVM] = useState("50.0");
  const [cY, setCY] = useState("0.0100");
  const [pH, setPH] = useState(10);
  const [v, setV] = useState(0);
  const [view, setView] = useState<"curve" | "derivative">("curve");

  const lf = num(logKf);
  const cm = num(cM);
  const vmN = num(vM);
  const cyN = num(cY);

  const valid = lf !== null && lf > 0 && cm !== null && cm > 0 && vmN !== null && vmN > 0 && cyN !== null && cyN > 0;

  const input = useMemo(() => {
    if (!valid || lf === null || cm === null || vmN === null || cyN === null) return null;
    return { logKf: lf, cM: cm, vM: vmN, cY: cyN, pH };
  }, [lf, cm, vmN, cyN, pH, valid]);

  const ve = input ? edtaVe(input) : 0;
  const maxV = Math.max(2 * ve, (vmN ?? 50) + 1);

  const pts = useMemo(
    () => (input ? edtaCurve(input, maxV, 400).map((q) => ({ vMl: q.vMl, y: q.pM })) : []),
    [input, maxV],
  );
  const dPts = useMemo(
    () => (input ? derivativeSeries(edtaCurve(input, maxV, 400), (q) => q.pM) : []),
    [input, maxV],
  );

  const vEff = Math.min(v, maxV);
  const aY4 = alphaY4(pH);
  const kfP = lf !== null ? 10 ** lf * alphaY4(pH) : 0;
  const cur = input ? pMAt(input, vEff) : 0;
  const pmeq = input ? pMAt(input, edtaVe(input)) : 0;
  const yMax = Math.min(20, Math.ceil(pmeq * 1.25) + 2);
  const yStep = yMax > 12 ? 4 : yMax > 6 ? 2 : 1;
  const noJump = kfP < 1e5;

  const views: { id: "curve" | "derivative"; label: string }[] = [
    { id: "curve", label: "pM–V" },
    { id: "derivative", label: "dpM/dV" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <div className="space-y-5">
          <Field label={p.metal}>
            <Select
              value={metal}
              onChange={(id) => {
                const m = EDTA_LOGK.find((x) => x.id === id);
                setMetal(id);
                if (m) setLogKf(String(m.logKf));
                setV(0);
                setView("curve");
              }}
              options={EDTA_LOGK.map((m) => ({ value: m.id, label: `${m.ion} (log Kf = ${m.logKf})` }))}
            />
          </Field>
          <Field label={p.logkf}>
            <NumInput value={logKf} onChange={setLogKf} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={p.cm}>
              <NumInput value={cM} onChange={setCM} />
            </Field>
            <Field label={p.vm}>
              <NumInput value={vM} onChange={setVM} />
            </Field>
          </div>
          <Field label={p.cy}>
            <NumInput value={cY} onChange={setCY} />
          </Field>
          <Field label={p.phLabel}>
            <div className="flex items-center gap-3" dir="ltr">
              <input
                type="range"
                min={0}
                max={14}
                step={0.1}
                value={pH}
                onChange={(e) => setPH(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-cyan-400"
                aria-label={p.phLabel}
              />
              <span className="font-mono text-xs text-cyan-300">{pH.toFixed(1)}</span>
            </div>
          </Field>
          <p className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[11px] text-slate-400" dir="ltr">
            α(Y⁴⁻) = {aY4.toExponential(2)} · Kf′ = {kfP.toExponential(2)}
          </p>
          {noJump && <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[11px] text-amber-200">{p.noJump}</p>}
        </div>
        <div className="space-y-5">
          {valid && pts.length > 0 && (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-6">
              <div className="mb-4">
                <SubTabs tabs={views.map((vw) => ({ id: vw.id, label: vw.label }))} active={view} onChange={(id) => setView(id as "curve" | "derivative")} />
              </div>
              <div dir="ltr">
                {view === "curve" && (
                  <CurveChart points={pts} maxV={maxV} ves={[ve]} halfEq={null} v={vEff} val={cur} yMin={0} yMax={yMax} yStep={yStep} yLabel="pM" showBands={false} onPick={setV} />
                )}
                {view === "derivative" && <DerivativeChart dPts={dPts} maxV={maxV} ves={[ve]} v={vEff} yLabel="dpM/dV" />}
              </div>
              <div className="mt-4" dir="ltr">
                <input
                  type="range"
                  min={0}
                  max={maxV}
                  step={maxV / 400}
                  value={vEff}
                  onChange={(e) => setV(Number(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-cyan-400"
                  aria-label="V"
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4" dir="ltr">
                <Stat label={p.kfCond} value={`10^${fmt(Math.log10(kfP), 2)}`} />
                <Stat label={p.alphaY} value={aY4.toExponential(2)} />
                <Stat label={p.pmeq} value={fmt(pmeq, 2)} />
                <Stat label="pM" value={`${fmt(cur, 2)} @ ${fmt(vEff, 1)} mL`} />
              </div>
              <div className="mt-3">
                <span className="text-[10px] uppercase tracking-wider text-slate-500">{p.indicators.title}</span>
                <div className="mt-1.5 flex flex-wrap gap-1.5" dir="ltr">
                  {EDTA_INDICATORS.map((ind, i) => {
                    const ok = pH >= ind.lo && pH <= ind.hi;
                    return (
                      <span
                        key={ind.id}
                        className={cn(
                          "flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px]",
                          ok ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200" : "border-white/10 bg-white/[0.03] text-slate-500",
                        )}
                      >
                        <span className="size-2 rounded-full" style={{ background: IND_COLORS[i % IND_COLORS.length] }} />
                        {p.indicators[ind.id as keyof typeof p.indicators]} {ind.lo}–{ind.hi}
                        <span className={ok ? "text-emerald-300" : "text-slate-600"}>{ok ? "✓" : "✗"}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-6">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">{p.speciesTitle}</span>
              <div className="flex flex-wrap gap-2" dir="ltr">
                {EDTA_SPECIES.map((s, i) => (
                  <span key={s} className="flex items-center gap-1 font-mono text-[10px] text-slate-400">
                    <span className="size-2 rounded-full" style={{ background: IND_COLORS[i % IND_COLORS.length] }} />
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <SpeciesChart kas={EDTA_PKAS.map((pk) => 10 ** -pk)} labels={EDTA_SPECIES} ph={pH} />
          </div>
        </div>
      </div>
      <MethodNote>{p.note}</MethodNote>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-0.5 font-mono text-sm text-slate-200">{value}</p>
    </div>
  );
}

