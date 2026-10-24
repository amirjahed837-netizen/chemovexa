"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { num, fmt } from "@/lib/chem/format";
import { Field, NumInput, Select, ResultRow, MethodNote } from "@/components/tools/calculator/shared";

const FACTORS: { id: string; value: number; label: "fGeneral" | "fMilk" | "fWheat" | "fGelatin" }[] = [
  { id: "general", value: 6.25, label: "fGeneral" },
  { id: "milk", value: 6.38, label: "fMilk" },
  { id: "wheat", value: 5.7, label: "fWheat" },
  { id: "gelatin", value: 5.55, label: "fGelatin" },
];

export function KjeldahlTab() {
  const { t } = useI18n();
  const p = t.electro.kjel;

  const [mass, setMass] = useState("1.000");
  const [hclV, setHclV] = useState("50.0");
  const [hclC, setHclC] = useState("0.1000");
  const [naohV, setNaohV] = useState("21.5");
  const [naohC, setNaohC] = useState("0.1000");
  const [factor, setFactor] = useState("general");

  const [nAdded, setNAdded] = useState("2.00");
  const [backV, setBackV] = useState("12.0");
  const [backC, setBackC] = useState("0.1000");
  const [stoich, setStoich] = useState("1");

  const mG = num(mass);
  const vh = num(hclV);
  const ch = num(hclC);
  const vb = num(naohV);
  const cb = num(naohC);
  const fac = FACTORS.find((f) => f.id === factor) ?? FACTORS[0];

  const nH = vh !== null && ch !== null ? vh * ch : null;
  const nB = vb !== null && cb !== null ? vb * cb : null;
  const nN = nH !== null && nB !== null ? nH - nB : null;
  const pctN = nN !== null && nN >= 0 && mG !== null && mG > 0 ? (nN * 14.007) / (10 * mG) : null;
  const pctProtein = pctN !== null ? pctN * fac.value : null;

  const nAdd = num(nAdded);
  const bv = num(backV);
  const bc = num(backC);
  const s = num(stoich);
  const nAnalyte = nAdd !== null && nAdd > 0 && bv !== null && bc !== null && s !== null && s > 0 ? nAdd - (bv * bc) / s : null;

  return (
    <div className="space-y-6">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-sm font-semibold text-slate-200">{p.title}</p>
          <div className="grid grid-cols-2 gap-3">
            <Field label={p.sampleMass}>
              <NumInput value={mass} onChange={setMass} />
            </Field>
            <Field label={p.factor}>
              <Select
                value={factor}
                onChange={setFactor}
                options={FACTORS.map((f) => ({ value: f.id, label: p[f.label] }))}
              />
            </Field>
            <Field label={p.hclV}>
              <NumInput value={hclV} onChange={setHclV} />
            </Field>
            <Field label={p.hclC}>
              <NumInput value={hclC} onChange={setHclC} />
            </Field>
            <Field label={p.naohV}>
              <NumInput value={naohV} onChange={setNaohV} />
            </Field>
            <Field label={p.naohC}>
              <NumInput value={naohC} onChange={setNaohC} />
            </Field>
          </div>
          {pctN !== null ? (
            <div className="space-y-1.5">
              <ResultRow label={p.nN} value={fmt(nN ?? 0, 3)} unit="mmol" />
              <ResultRow label={p.pctN} value={`${fmt(pctN, 3)} %`} highlight />
              <ResultRow label={p.protein} value={`${fmt(pctProtein ?? 0, 3)} % · ${p[fac.label]}`} />
            </div>
          ) : (
            <p className="text-xs text-red-300">{t.pages.titration.invalid}</p>
          )}
        </div>
        <div className="space-y-4 rounded-xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-sm font-semibold text-slate-200">{p.backTitle}</p>
          <Field label={p.nAdded}>
            <NumInput value={nAdded} onChange={setNAdded} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={p.backV}>
              <NumInput value={backV} onChange={setBackV} />
            </Field>
            <Field label={p.backC}>
              <NumInput value={backC} onChange={setBackC} />
            </Field>
          </div>
          <Field label={p.stoich}>
            <NumInput value={stoich} onChange={setStoich} />
          </Field>
          {nAnalyte !== null && (
            <ResultRow label={p.analyteMmol} value={fmt(nAnalyte, 4)} unit="mmol" highlight />
          )}
        </div>
      </div>
      <MethodNote>{p.note}</MethodNote>
    </div>
  );
}
