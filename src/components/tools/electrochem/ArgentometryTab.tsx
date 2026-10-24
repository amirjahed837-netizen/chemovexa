"use client";

import { useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { num, fmt } from "@/lib/chem/format";
import { Field, NumInput, Select, SubTabs, MethodNote } from "@/components/tools/calculator/shared";
import { CurveChart, DerivativeChart } from "@/components/tools/titration/TitrationCharts";
import { KSP_PRESETS, AG2CRO4_KSP, pAgAt, pXAt, precipCurve, precipVe } from "@/lib/chem/argentometry";
import { derivativeSeries } from "@/lib/chem/titration";

type ViewId = "pag" | "px" | "derivative";

const ANION_FORMULAS: Record<string, string> = {
  agcl: "Cl⁻",
  agbr: "Br⁻",
  agi: "I⁻",
  agscn: "SCN⁻",
};

export function ArgentometryTab() {
  const { t } = useI18n();
  const p = t.electro.arg;

  const [anion, setAnion] = useState("agcl");
  const [anionM, setAnionM] = useState("0.0500");
  const [anionMl, setAnionMl] = useState("50.0");
  const [titrantM, setTitrantM] = useState("0.1000");
  const [cro4, setCro4] = useState("0.0050");
  const [v, setV] = useState(0);
  const [view, setView] = useState<ViewId>("pag");

  const preset = KSP_PRESETS.find((k) => k.id === anion) ?? KSP_PRESETS[0];
  const cX = num(anionM);
  const vX = num(anionMl);
  const cT = num(titrantM);
  const cr = num(cro4);

  const valid = cX !== null && cX > 0 && vX !== null && vX > 0 && cT !== null && cT > 0;
  const input = useMemo(() => {
    if (!valid || cX === null || vX === null || cT === null) return null;
    return { anionM: cX, anionMl: vX, titrantM: cT, ksp: preset.ksp };
  }, [valid, cX, vX, cT, preset.ksp]);

  const ve = input ? precipVe(input) : 0;
  const maxV = Math.max(2 * ve, (vX ?? 50) + 1);

  const pts = useMemo(
    () => (input ? precipCurve(input, maxV, 400).map((q) => ({ vMl: q.vMl, y: q.pAg })) : []),
    [input, maxV],
  );
  const xPts = useMemo(
    () => (input ? precipCurve(input, maxV, 320).map((q) => ({ vMl: q.vMl, y: pXAt(input, q.vMl) })) : []),
    [input, maxV],
  );
  const basePts = useMemo(() => (input ? precipCurve(input, maxV, 320) : []), [input, maxV]);
  const dPts = useMemo(
    () => derivativeSeries(basePts, (q) => q.pAg),
    [basePts],
  );

  const vEff = Math.min(v, maxV);
  const cur = view === "px" && input ? pXAt(input, vEff) : input ? pAgAt(input, vEff) : 0;
  const curLabel = view === "px" ? p.yLabelX : p.yLabel;
  const pAgMax = Math.max(...basePts.map((q) => q.pAg), 10);
  const yMax = Math.ceil(pAgMax) + 1;
  const yStep = pAgMax > 10 ? 2 : 1;

  const views: { id: ViewId; label: string }[] = [
    { id: "pag", label: p.view.pag },
    { id: "px", label: p.view.px },
    { id: "derivative", label: p.view.derivative },
  ];

  const mohrP = cr !== null && cr > 0 ? -Math.log10(Math.sqrt(AG2CRO4_KSP / cr)) : 0;
  const pagVe = input ? pAgAt(input, ve) : 0;
  const mohrOk = Math.abs(mohrP - pagVe) < 0.9;

  const exportCsv = () => {
    if (!pts.length) return;
    const col = view === "px" ? "pX" : "pAg";
    const rows = [`V_mL,${col}`, ...pts.map((q) => `${q.vMl.toFixed(3)},${q.y.toFixed(3)}`)];
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "argentometric-curve.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <div className="space-y-5">
          <Field label={p.anion}>
            <Select
              value={anion}
              onChange={(id) => {
                setAnion(id);
                setV(0);
                setView("pag");
              }}
              options={KSP_PRESETS.map((k) => ({ value: k.id, label: p.presets[k.id as keyof typeof p.presets] }))}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={p.anionM}>
              <NumInput value={anionM} onChange={setAnionM} />
            </Field>
            <Field label={p.anionV}>
              <NumInput value={anionMl} onChange={setAnionMl} />
            </Field>
          </div>
          <Field label={p.titrantM}>
            <NumInput value={titrantM} onChange={setTitrantM} />
          </Field>
          <Field label={p.cro4} hint="Mohr">
            <NumInput value={cro4} onChange={setCro4} />
          </Field>
          <p className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[11px] text-slate-400" dir="ltr">
            {vX} mL {ANION_FORMULAS[anion] ?? "X⁻"} {cX} M + AgNO₃ {cT} M
          </p>
        </div>
        <div className="space-y-5">
          {valid && pts.length > 0 && (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <SubTabs
                  tabs={views.map((vw) => ({ id: vw.id, label: vw.label }))}
                  active={view}
                  onChange={(id) => setView(id as ViewId)}
                />
                <button
                  type="button"
                  onClick={exportCsv}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-200"
                >
                  CSV ↓
                </button>
              </div>
              <div dir="ltr">
                {view === "pag" && (
                  <CurveChart points={pts} maxV={maxV} ves={[ve]} halfEq={null} v={vEff} val={cur} yMin={0} yMax={yMax} yStep={yStep} yLabel={p.yLabel} showBands={false} onPick={setV} />
                )}
                {view === "px" && (
                  <CurveChart points={xPts} maxV={maxV} ves={[ve]} halfEq={null} v={vEff} val={cur} yMin={0} yMax={yMax} yStep={yStep} yLabel={p.yLabelX} showBands={false} onPick={setV} />
                )}
                {view === "derivative" && <DerivativeChart dPts={dPts} maxV={maxV} ves={[ve]} v={vEff} yLabel="d(pAg)/dV" />}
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
                <Stat label={p.veLabel} value={`${fmt(ve, 2)} mL`} />
                <Stat label={p.pagEq} value={fmt(pagVe, 2)} />
                <Stat label={p.pXeq} value={input ? fmt(pXAt(input, ve), 2) : "—"} />
                <Stat label={curLabel} value={`${fmt(cur, 3)} @ ${fmt(vEff, 1)} mL`} />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5" dir="ltr">
                {(["mohr", "volhard", "fajans"] as const).map((id) => (
                  <span key={id} className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-400">
                    {p.indicators[id]}
                  </span>
                ))}
              </div>
              <p className={cn("mt-2 rounded-lg border px-3 py-2 text-[11px]", mohrOk ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200" : "border-amber-400/30 bg-amber-400/10 text-amber-200")}>
                {p.indicators.mohr}: pAg ≈ {fmt(mohrP, 2)} — {mohrOk ? p.mohrFit : p.mohrMiss}
              </p>
            </div>
          )}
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

