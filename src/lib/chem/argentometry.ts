export type PrecipInput = {
  anionM: number;
  anionMl: number;
  titrantM: number;
  ksp: number;
};

export const KSP_PRESETS: { id: string; ksp: number; logKsp: number; formula: string }[] = [
  { id: "agcl", ksp: 1.8e-10, logKsp: -9.74, formula: "AgCl" },
  { id: "agscn", ksp: 1.1e-12, logKsp: -11.97, formula: "AgSCN" },
  { id: "agbr", ksp: 5.0e-13, logKsp: -12.3, formula: "AgBr" },
  { id: "agi", ksp: 8.3e-17, logKsp: -16.08, formula: "AgI" },
];

export const AG2CRO4_KSP = 1.1e-12;

export function precipVe(input: PrecipInput): number {
  return (input.anionM * input.anionMl) / input.titrantM;
}

export function pAgAt(input: PrecipInput, vMl: number): number {
  const ve = precipVe(input);
  const vTotal = input.anionMl + vMl;
  const nX = input.anionM * input.anionMl;
  const nAg = input.titrantM * vMl;
  let ag: number;
  if (Math.abs(vMl - ve) < ve * 2e-3) {
    ag = Math.sqrt(input.ksp);
  } else if (vMl < ve) {
    const x = nX - nAg;
    ag = x > 0 ? input.ksp * vTotal / x : Math.sqrt(input.ksp);
  } else {
    ag = (nAg - nX) / vTotal;
  }
  return -Math.log10(Math.max(ag, 1e-30));
}

export function pXAt(input: PrecipInput, vMl: number): number {
  const ve = precipVe(input);
  const vTotal = input.anionMl + vMl;
  const nX = input.anionM * input.anionMl;
  const nAg = input.titrantM * vMl;
  let x: number;
  if (Math.abs(vMl - ve) < ve * 2e-3) {
    x = Math.sqrt(input.ksp);
  } else if (vMl < ve) {
    x = (nX - nAg) / vTotal;
  } else {
    const ag = (nAg - nX) / vTotal;
    x = ag > 0 ? input.ksp * vTotal / ag : Math.sqrt(input.ksp);
  }
  return -Math.log10(Math.max(x, 1e-17));
}

export type PrecipPoint = { vMl: number; pAg: number };

export function precipCurve(input: PrecipInput, maxV: number, n = 320): { vMl: number; pAg: number }[] {
  const pts: { vMl: number; pAg: number }[] = [];
  for (let i = 0; i <= n; i++) {
    const v = (i / n) * maxV;
    pts.push({ vMl: v, pAg: pAgAt(input, v) });
  }
  return pts;
}
