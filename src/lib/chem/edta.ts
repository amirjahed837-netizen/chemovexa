export const EDTA_PKAS = [2.0, 2.67, 6.16, 10.26];

export const EDTA_LOGK: { id: string; logKf: number; ion: string }[] = [
  { id: "mg", logKf: 8.79, ion: "Mg²⁺" },
  { id: "ca", logKf: 10.65, ion: "Ca²⁺" },
  { id: "al", logKf: 16.3, ion: "Al³⁺" },
  { id: "zn", logKf: 16.5, ion: "Zn²⁺" },
  { id: "pb", logKf: 18.0, ion: "Pb²⁺" },
  { id: "ni", logKf: 18.6, ion: "Ni²⁺" },
  { id: "cu", logKf: 18.8, ion: "Cu²⁺" },
  { id: "fe3", logKf: 25.1, ion: "Fe³⁺" },
];

export function alphaY4(pH: number): number {
  const h = 10 ** -pH;
  const [k1, k2, k3, k4] = EDTA_PKAS.map((p) => 10 ** -p);
  const d = h ** 4 + k1 * h ** 3 + k1 * k2 * h ** 2 + k1 * k2 * k3 * h + k1 * k2 * k3 * k4;
  return (k1 * k2 * k3 * k4) / d;
}

export type EdtaInput = {
  logKf: number;
  cM: number;
  vM: number;
  cY: number;
  pH: number;
};

export function edtaVe(input: EdtaInput): number {
  return (input.vM * input.cM) / input.cY;
}

export function pMAt(input: EdtaInput, vMl: number): number {
  const kfP = 10 ** input.logKf * alphaY4(input.pH);
  const ve = (input.cM * input.vM) / input.cY;
  const vT = input.vM + vMl;
  const cmTot = (input.cM * input.vM) / vT;
  let m: number;
  if (Math.abs(vMl - ve) < ve * 2e-3) {
    m = Math.sqrt(cmTot / kfP);
  } else if (vMl < ve) {
    m = (input.cM * input.vM - input.cY * vMl) / vT;
  } else {
    const yExc = (input.cY * vMl - input.cM * input.vM) / vT;
    m = cmTot / (kfP * yExc);
  }
  return -Math.log10(Math.max(m, 1e-30));
}

export function edtaCurve(input: EdtaInput, maxV: number, n = 320): { vMl: number; pM: number }[] {
  const pts: { vMl: number; pM: number }[] = [];
  for (let i = 0; i <= n; i++) {
    const v = (i / n) * maxV;
    pts.push({ vMl: v, pM: pMAt(input, v) });
  }
  return pts;
}

export const EDTA_INDICATORS: { id: string; lo: number; hi: number }[] = [
  { id: "xylenol", lo: 1, hi: 6 },
  { id: "pan", lo: 2, hi: 10 },
  { id: "ebt", lo: 7, hi: 10 },
  { id: "calmagite", lo: 8, hi: 10 },
  { id: "murexide", lo: 10, hi: 13 },
  { id: "calcon", lo: 12, hi: 14 },
];
