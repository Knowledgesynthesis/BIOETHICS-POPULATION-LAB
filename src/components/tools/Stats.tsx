import { useMemo, useState } from 'react';
import { Slider, Segmented, Verdict } from '@/components/ui/Controls';
import { Button } from '@/components/ui/Button';
import { normCdf, normInv, normPdf, num, odds, pct, prob, rng, gauss } from '@/lib/stats';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';

const C = { tp: 'hsl(152 65% 40%)', fn: 'hsl(35 90% 50%)', fp: 'hsl(350 75% 55%)', tn: 'hsl(215 15% 75%)' };

/* ───────────────────────── Test lab: 1,000 people, 2×2 table, predictive values */
export function TestLab() {
  const [sens, setSens] = useState(90);
  const [spec, setSpec] = useState(95);
  const [prev, setPrev] = useState(10);
  const N = 1000;
  const D = Math.round((prev / 100) * N);
  const TP = Math.round((sens / 100) * D);
  const FN = D - TP;
  const FP = Math.round((1 - spec / 100) * (N - D));
  const TN = N - D - FP;
  // exact values from the probabilities, not the rounded dots
  const s = sens / 100, sp = spec / 100, p = prev / 100;
  const ppv = (s * p) / (s * p + (1 - sp) * (1 - p));
  const npv = (sp * (1 - p)) / (sp * (1 - p) + (1 - s) * p);
  const lrp = s / (1 - sp);
  const lrn = (1 - s) / sp;
  // dots: order TP, FN (diseased), FP, TN
  const cols = 40, rows = 25, r = 5.2, g = 12;
  const kinds = [...Array(TP).fill('tp'), ...Array(FN).fill('fn'), ...Array(FP).fill('fp'), ...Array(TN).fill('tn')] as (keyof typeof C)[];
  return (
    <Frame id="testlab" title="Test lab: 1,000 people" sub="Move the sliders. Each dot is a person; read PPV as green ÷ (green + red)." src={['altman-sens', 'altman-ppv', 'deeks-lr']}>
      <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-3">
          <Slider label="Sensitivity" value={sens} min={50} max={99.9} step={0.1} unit="%" onChange={setSens} accent={C.tp} />
          <Slider label="Specificity" value={spec} min={50} max={99.9} step={0.1} unit="%" onChange={setSpec} accent={C.fp} />
          <Slider label="Prevalence (pre-test probability)" value={prev} min={0.1} max={60} step={0.1} unit="%" onChange={setPrev} />
          <div className="flex flex-wrap gap-1">
            {[[0.1, 'Population screen 0.1%'], [1, 'Low-risk 1%'], [10, 'Clinic 10%'], [40, 'Specialist 40%']].map(([v, l]) => (
              <button key={l} type="button" onClick={() => setPrev(v as number)} className="rounded-full border px-2 py-0.5 text-xs hover:bg-muted">{l}</button>
            ))}
          </div>
          <table className="w-full table-fixed border-separate border-spacing-1 text-center text-sm">
            <thead><tr><th /><th className="font-medium">Disease +</th><th className="font-medium">Disease −</th></tr></thead>
            <tbody>
              <tr><th className="text-left font-medium">Test +</th><td className="rounded-lg py-1.5 font-bold text-white" style={{ background: C.tp }}>TP {TP}</td><td className="rounded-lg py-1.5 font-bold text-white" style={{ background: C.fp }}>FP {FP}</td></tr>
              <tr><th className="text-left font-medium">Test −</th><td className="rounded-lg py-1.5 font-bold text-white" style={{ background: C.fn }}>FN {FN}</td><td className="rounded-lg py-1.5 font-bold" style={{ background: C.tn }}>TN {TN}</td></tr>
            </tbody>
          </table>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="PPV: positive is truly sick" value={pct(ppv)} tone={C.tp} />
            <Stat label="NPV: negative is truly well" value={pct(npv)} />
            <Stat label="LR+" value={num(lrp, 1)} />
            <Stat label="LR−" value={num(lrn, 3)} />
          </div>
        </div>
        <div>
          <svg viewBox={`0 0 ${cols * g} ${rows * g}`} className="w-full" role="img" aria-label={`${TP} true positives, ${FN} false negatives, ${FP} false positives, ${TN} true negatives`}>
            {kinds.map((k, n) => <circle key={n} cx={(n % cols) * g + g / 2} cy={Math.floor(n / cols) * g + g / 2} r={r} fill={C[k]} />)}
          </svg>
          <div className="mt-2 flex flex-wrap gap-3 text-xs">
            {(['tp', 'fn', 'fp', 'tn'] as const).map((k) => <span key={k} className="flex items-center gap-1"><span className="h-3 w-3 rounded-full" style={{ background: C[k] }} />{{ tp: 'True positive', fn: 'False negative', fp: 'False positive', tn: 'True negative' }[k]}</span>)}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Of {TP + FP} positives, {TP} are sick. Drop prevalence and watch the red dots outnumber the green: sensitivity and specificity did not change, PPV did.
          </p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Bayes with likelihood ratios */
export function Bayes() {
  const [pre, setPre] = useState(20);
  const [logLr, setLogLr] = useState(Math.log10(18));
  const lr = 10 ** logLr;
  const post = prob(odds(pre / 100) * lr);
  const presets: [string, number][] = [['LR 0.05', 0.05], ['LR 0.1', 0.1], ['LR 0.5', 0.5], ['LR 1', 1], ['LR 2', 2], ['LR 5', 5], ['LR 10', 10], ['LR 18', 18]];
  return (
    <Frame id="bayes" title="From pre-test to post-test" sub="Post-test odds = pre-test odds × LR. Pick an LR and watch the probability move." src={['deeks-lr']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Slider label="Pre-test probability" value={pre} min={1} max={99} unit="%" onChange={setPre} />
          <label className="block">
            <span className="flex items-baseline justify-between text-sm"><span className="font-medium">Likelihood ratio</span><span className="text-base font-semibold tabular-nums">{Number(lr.toPrecision(2))}</span></span>
            <input type="range" min={-2} max={2} step={0.01} value={logLr} onChange={(e) => setLogLr(Number(e.target.value))} className="mt-1 w-full" aria-label="Likelihood ratio (log scale)" />
            <span className="flex justify-between text-xs text-muted-foreground"><span>0.01</span><span>1</span><span>100</span></span>
          </label>
          <div className="flex flex-wrap gap-1">{presets.map(([l, v]) => <button key={l} type="button" onClick={() => setLogLr(Math.log10(v))} className="rounded-full border px-2 py-0.5 text-xs hover:bg-muted">{l}</button>)}</div>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Pre-test odds" value={num(odds(pre / 100), 2)} />
            <Stat label="× LR" value={num(lr, lr < 1 ? 2 : 1)} />
            <Stat label="Post-test odds" value={num(odds(pre / 100) * lr, 2)} />
          </div>
          <div>
            <div className="relative h-10 rounded-xl bg-muted">
              <div className="absolute inset-y-0 left-0 rounded-xl bg-primary/25" style={{ width: `${pre}%` }} />
              <div className="absolute inset-y-0 left-0 rounded-xl bg-primary transition-all duration-500" style={{ width: `${post * 100}%`, opacity: 0.85 }} />
              <div className="absolute inset-0 flex items-center justify-between px-3 text-sm font-semibold"><span>{pre}% before</span><span className="tabular-nums">{pct(post)} after</span></div>
            </div>
          </div>
          <Verdict tone={lr >= 10 || lr <= 0.1 ? 'ok' : lr >= 2 || lr <= 0.5 ? 'info' : 'warn'} title={lr >= 10 || lr <= 0.1 ? 'Large shift: often decisive' : lr >= 2 || lr <= 0.5 ? 'Moderate shift' : 'Little change: the test barely helps'}>
            Convert to odds before multiplying. Multiplying {pre}% by {num(lr, 1)} directly would give {num((pre * lr), 0)}%, which is wrong{pre * lr > 100 ? ' (and impossible)' : ''}.
          </Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Cutoff and ROC */
export function Cutoff() {
  const [cut, setCut] = useState(55);
  const [sep, setSep] = useState(25);
  const mu0 = 40, sd = 10, mu1 = 40 + sep;
  const sens = 1 - normCdf((cut - mu1) / sd);
  const spec = normCdf((cut - mu0) / sd);
  const auc = normCdf(sep / sd / Math.SQRT2);
  const W = 480, H = 170, xmin = 0, xmax = 110;
  const X = (x: number) => ((x - xmin) / (xmax - xmin)) * W;
  const peak = normPdf(0, 0, sd);
  const Y = (y: number) => H - 10 - (y / peak) * (H - 30);
  const pts = (mu: number, from: number, to: number) => {
    const a: string[] = [];
    for (let x = from; x <= to; x += 0.5) a.push(`${X(x)},${Y(normPdf(x, mu, sd))}`);
    return a;
  };
  const area = (mu: number, from: number, to: number) => `M${X(from)},${Y(0)} L${pts(mu, from, to).join(' L')} L${X(to)},${Y(0)} Z`;
  const roc = useMemo(() => {
    const a: string[] = [];
    for (let c = -20; c <= 140; c += 1) a.push(`${(1 - normCdf((c - mu0) / sd)) * 120},${120 - (1 - normCdf((c - mu1) / sd)) * 120}`);
    return a.join(' ');
  }, [mu1]);
  return (
    <Frame id="cutoff" title="Move the cutoff" sub="Two groups overlap. Wherever you set the line, you trade false negatives for false positives." src={['altman-sens']}>
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Distributions of a marker in healthy and diseased people">
            <path d={area(mu0, xmin, cut)} fill={C.tn} opacity={0.6} />
            <path d={area(mu0, cut, xmax)} fill={C.fp} opacity={0.6} />
            <path d={area(mu1, xmin, cut)} fill={C.fn} opacity={0.55} />
            <path d={area(mu1, cut, xmax)} fill={C.tp} opacity={0.55} />
            <polyline points={pts(mu0, xmin, xmax).join(' ')} fill="none" stroke="currentColor" strokeOpacity={0.5} />
            <polyline points={pts(mu1, xmin, xmax).join(' ')} fill="none" stroke="currentColor" strokeOpacity={0.5} />
            <line x1={X(cut)} x2={X(cut)} y1={8} y2={H - 10} stroke="currentColor" strokeWidth={2} strokeDasharray="4 3" />
            <text x={X(mu0)} y={Y(peak) - 4} textAnchor="middle" fontSize={11} fill="currentColor">Healthy</text>
            <text x={X(mu1)} y={Y(peak) - 4} textAnchor="middle" fontSize={11} fill="currentColor">Diseased</text>
            <text x={X(cut) + 4} y={18} fontSize={11} fill="currentColor">positive →</text>
          </svg>
          <Slider label="Cutoff (marker value)" value={cut} min={20} max={90} onChange={setCut} />
          <Slider label="How well the marker separates groups" value={sep} min={0} max={50} onChange={setSep} hint="0 = useless marker, 50 = almost no overlap" />
        </div>
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Sensitivity" value={pct(sens, 0)} tone={C.tp} />
            <Stat label="Specificity" value={pct(spec, 0)} />
          </div>
          <svg viewBox="-14 -4 140 140" className="mx-auto w-48" role="img" aria-label={`ROC curve, area ${auc.toFixed(2)}`}>
            <rect x={0} y={0} width={120} height={120} fill="none" stroke="currentColor" strokeOpacity={0.3} />
            <line x1={0} y1={120} x2={120} y2={0} stroke="currentColor" strokeOpacity={0.3} strokeDasharray="3 3" />
            <polyline points={roc} fill="none" stroke="hsl(var(--primary))" strokeWidth={2} />
            <circle cx={(1 - spec) * 120} cy={120 - sens * 120} r={4.5} fill={C.fp} />
            <text x={60} y={134} textAnchor="middle" fontSize={8} fill="currentColor">1 − specificity</text>
            <text x={-6} y={60} textAnchor="middle" fontSize={8} fill="currentColor" transform="rotate(-90 -6 60)">sensitivity</text>
          </svg>
          <p className="text-center text-sm">Area under the curve <b className="tabular-nums">{auc.toFixed(2)}</b></p>
          <p className="text-xs text-muted-foreground">The cutoff slides the red dot along the curve. Only a better marker (more separation) moves the curve itself.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── NNT icon arrays */
function People({ n, hit, color, label }: { n: number; hit: number; color: string; label: string }) {
  return (
    <div>
      <div className="mb-1 text-sm font-medium">{label}: <span className="tabular-nums">{hit}</span> of {n}</div>
      <svg viewBox="0 0 200 100" className="w-full" role="img" aria-label={`${label}: ${hit} of ${n} have the event`}>
        {Array.from({ length: n }).map((_, k) => {
          const x = (k % 20) * 10 + 5, y = Math.floor(k / 20) * 20 + 6;
          const on = k < hit;
          return <g key={k} fill={on ? color : 'hsl(215 15% 70% / .55)'}><circle cx={x} cy={y} r={3} /><rect x={x - 3} y={y + 4} width={6} height={8} rx={2} /></g>;
        })}
      </svg>
    </div>
  );
}
export function Nnt() {
  const [cer, setCer] = useState(20);
  const [eer, setEer] = useState(15);
  const c = cer / 100, e = eer / 100;
  const arr = c - e, rr = e / c, rrr = 1 - rr;
  const or = odds(e) / odds(c);
  const nnt = arr > 0 ? Math.ceil(1 / arr - 1e-9) : arr < 0 ? Math.ceil(1 / -arr - 1e-9) : Infinity;
  return (
    <Frame id="nnt" title="Relative vs absolute" sub="Same drug, same trial: four ways to describe it. Out of 100 people in each group." src={['cdc-ss1978-3']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Slider label="Event risk without treatment (control)" value={cer} min={1} max={80} unit="%" onChange={(v) => { setCer(v); if (eer > v + 20) setEer(v); }} accent={C.fp} />
          <Slider label="Event risk with treatment" value={eer} min={0} max={80} unit="%" onChange={setEer} accent={C.tp} />
          <div className="flex flex-wrap gap-1">
            <button type="button" className="rounded-full border px-2 py-0.5 text-xs hover:bg-muted" onClick={() => { setCer(20); setEer(15); }}>Worked example 20% → 15%</button>
            <button type="button" className="rounded-full border px-2 py-0.5 text-xs hover:bg-muted" onClick={() => { setCer(2); setEer(1); }}>Low risk 2% → 1%</button>
            <button type="button" className="rounded-full border px-2 py-0.5 text-xs hover:bg-muted" onClick={() => { setCer(60); setEer(40); }}>Common outcome 60% → 40%</button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Relative risk reduction" value={pct(rrr, 0)} />
            <Stat label="Absolute risk reduction" value={`${(arr * 100).toFixed(1)} pts`} />
            <Stat label={arr >= 0 ? 'Number needed to treat' : 'Number needed to harm'} value={Number.isFinite(nnt) ? nnt : '∞'} tone="hsl(var(--primary))" />
            <Stat label="Risk ratio / odds ratio" value={`${num(rr, 2)} / ${num(or, 2)}`} />
          </div>
        </div>
        <div className="space-y-2">
          <People n={100} hit={Math.round(cer)} color={C.fp} label="Control" />
          <People n={100} hit={Math.round(eer)} color={C.tp} label="Treated" />
          <p className="text-sm text-muted-foreground">
            {arr > 0 ? `Treating 100 people prevents about ${(arr * 100).toFixed(arr * 100 < 1 ? 1 : 0)} events; you treat ${nnt} to prevent one.` : arr < 0 ? `Treatment adds events: one extra event for every ${nnt} treated.` : 'No difference.'}
            {Math.abs(or - rr) / rr > 0.1 && ' The OR now sits well away from the RR because the outcome is common.'}
          </p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Prevalence bathtub */
export function Bathtub() {
  const [inc, setInc] = useState(10);
  const [dur, setDur] = useState(5);
  const id = (inc / 1000) * dur;
  const p = id / (1 + id);
  return (
    <Frame id="bathtub" title="The prevalence bathtub" sub="New cases pour in (incidence). Cure and death drain out. The water level is prevalence." src={['cdc-ss1978-3']}>
      <div className="grid gap-4 md:grid-cols-[1fr_1fr]">
        <div className="space-y-3">
          <Slider label="Incidence (new cases per 1,000 people a year)" value={inc} min={1} max={60} onChange={setInc} />
          <Slider label="Average duration of disease (years)" value={dur} min={0.1} max={30} step={0.1} onChange={setDur} />
          <div className="flex flex-wrap gap-1">
            <button type="button" className="rounded-full border px-2 py-0.5 text-xs hover:bg-muted" onClick={() => setDur(0.5)}>A cure arrives (short duration)</button>
            <button type="button" className="rounded-full border px-2 py-0.5 text-xs hover:bg-muted" onClick={() => setDur(20)}>A drug prolongs life, no cure</button>
          </div>
          <Stat label="Prevalence at steady state" value={pct(p, 1)} tone="hsl(var(--primary))" />
          <p className="text-xs text-muted-foreground">Prevalence odds = incidence × duration; when prevalence is low, P ≈ I × D. A treatment that keeps people alive longer without curing them raises prevalence.</p>
        </div>
        <svg viewBox="0 0 220 200" className="mx-auto w-full max-w-xs" role="img" aria-label={`Prevalence ${pct(p)}`}>
          <defs><clipPath id="tub"><path d="M30 60 L190 60 L180 180 Q110 195 40 180 Z" /></clipPath></defs>
          <path d="M100 10 L120 10 L120 30 L110 30 L110 55" fill="none" stroke="currentColor" strokeOpacity={0.5} strokeWidth={4} />
          <rect x={107} y={30} width={6} height={30 + Math.min(inc, 60) / 3} fill="hsl(200 80% 55%)" opacity={0.8} />
          <text x={128} y={22} fontSize={10} fill="currentColor">incidence</text>
          <g clipPath="url(#tub)">
            <rect x={20} y={180 - Math.min(1, p / 0.6) * 120} width={180} height={200} fill="hsl(200 80% 55%)" opacity={0.55} style={{ transition: 'y 500ms' }} />
          </g>
          <path d="M30 60 L190 60 L180 180 Q110 195 40 180 Z" fill="none" stroke="currentColor" strokeWidth={2} />
          <path d="M150 186 L150 196" stroke="hsl(200 80% 55%)" strokeWidth={4 + 20 / Math.max(dur, 0.5)} />
          <text x={160} y={198} fontSize={10} fill="currentColor">cure + death</text>
          <text x={110} y={130} textAnchor="middle" fontSize={16} fontWeight={700} fill="currentColor">{pct(p, 1)}</text>
        </svg>
      </div>
    </Frame>
  );
}

/* ───────────────────────── 2×2 calculator */
export function TwoByTwo() {
  const [design, setDesign] = useState<'cohort' | 'cc'>('cohort');
  const [a, setA] = useState(60), [b, setB] = useState(140), [c, setC] = useState(30), [d, setD] = useState(270);
  const n = (v: string) => Math.max(0, Math.round(Number(v) || 0));
  const r1 = a / (a + b), r0 = c / (c + d);
  const rr = r1 / r0, rd = r1 - r0, or = (a * d) / (b * c);
  const seRR = Math.sqrt(1 / a - 1 / (a + b) + 1 / c - 1 / (c + d));
  const seOR = Math.sqrt(1 / a + 1 / b + 1 / c + 1 / d);
  const ci = (est: number, se: number) => `${num(est * Math.exp(-1.96 * se), 2)}–${num(est * Math.exp(1.96 * se), 2)}`;
  const pe = (a + b) / (a + b + c + d);
  const arExp = (rr - 1) / rr;
  const paf = (pe * (rr - 1)) / (1 + pe * (rr - 1));
  const pc = a / (a + c);
  const pafCc = (pc * (or - 1)) / or;
  const cell = (v: number, set: (x: number) => void, label: string) => (
    <input type="number" min={0} value={v} onChange={(e) => set(n(e.target.value))} aria-label={label} className="w-full rounded-lg border bg-background px-2 py-1.5 text-center font-semibold tabular-nums" />
  );
  return (
    <Frame id="twobytwo" title="2×2 calculator" sub="Type your counts. The design decides which measures are allowed." src={['cdc-ss1978-3']}>
      <Segmented value={design} onChange={setDesign} options={[{ v: 'cohort', l: 'Cohort or trial' }, { v: 'cc', l: 'Case-control' }]} />
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <table className="w-full table-fixed border-separate border-spacing-1 text-center text-sm">
          <thead><tr><th /><th className="font-medium">Outcome +</th><th className="font-medium">Outcome −</th></tr></thead>
          <tbody>
            <tr><th className="text-left font-medium">Exposed</th><td>{cell(a, setA, 'a: exposed with outcome')}</td><td>{cell(b, setB, 'b: exposed without outcome')}</td></tr>
            <tr><th className="text-left font-medium">Unexposed</th><td>{cell(c, setC, 'c: unexposed with outcome')}</td><td>{cell(d, setD, 'd: unexposed without outcome')}</td></tr>
          </tbody>
        </table>
        {design === 'cohort' ? (
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Risk exposed / unexposed" value={`${pct(r1, 0)} / ${pct(r0, 0)}`} />
            <Stat label="Risk ratio (95% CI)" value={<>{num(rr)} <span className="text-xs font-normal">({ci(rr, seRR)})</span></>} tone="hsl(var(--primary))" />
            <Stat label="Risk difference" value={`${(rd * 100).toFixed(1)} pts`} />
            <Stat label="Odds ratio" value={num(or)} />
            <Stat label="Attributable % in exposed" value={pct(arExp, 0)} />
            <Stat label="Population attributable fraction*" value={pct(paf, 0)} />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Odds ratio (95% CI)" value={<>{num(or)} <span className="text-xs font-normal">({ci(or, seOR)})</span></>} tone="hsl(var(--primary))" />
            <Stat label="Risk ratio" value="Not estimable" />
            <Stat label="Cases exposed" value={pct(pc, 0)} />
            <Stat label="PAF from cases (Miettinen)" value={pct(pafCc, 0)} />
          </div>
        )}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {design === 'cohort' ? '*Levin formula, using the exposed share of this sample as the population exposure; it assumes the RR is unconfounded.' : 'The investigator chose how many cases and controls to enroll, so risks and the RR cannot be computed. The OR estimates the RR when the outcome is rare.'}
      </p>
    </Frame>
  );
}

/* ───────────────────────── CI simulation */
export function CiSim() {
  const [level, setLevel] = useState<'80' | '90' | '95' | '99'>('95');
  const [n, setN] = useState(30);
  const [seed, setSeed] = useState(1);
  const z = normInv(1 - (1 - Number(level) / 100) / 2);
  const mu = 100, sd = 15;
  const sims = useMemo(() => {
    const r = rng(seed * 7919 + n);
    return Array.from({ length: 50 }, () => {
      let s = 0;
      for (let k = 0; k < n; k++) s += mu + sd * gauss(r);
      const m = s / n;
      const half = (z * sd) / Math.sqrt(n);
      return { m, lo: m - half, hi: m + half, miss: m - half > mu || m + half < mu };
    });
  }, [seed, n, z]);
  const misses = sims.filter((x) => x.miss).length;
  const W = 480, H = 260, lo = 85, hi = 115;
  const X = (v: number) => ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * W;
  return (
    <Frame id="cisim" title="What “95% confident” means" sub="Fifty studies sample the same population (true mean 100). Each draws its own interval." src={['asa-p']}>
      <div className="mb-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Segmented label="Confidence level" value={level} onChange={setLevel} options={[{ v: '80', l: '80%' }, { v: '90', l: '90%' }, { v: '95', l: '95%' }, { v: '99', l: '99%' }]} />
        <Slider label="Sample size per study" value={n} min={5} max={200} onChange={setN} />
        <Button onClick={() => setSeed((s) => s + 1)}>Run 50 new studies</Button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${misses} of 50 intervals miss the true mean`}>
        <line x1={X(mu)} x2={X(mu)} y1={0} y2={H} stroke="currentColor" strokeWidth={1.5} strokeDasharray="4 3" />
        {sims.map((s, k) => (
          <g key={k} stroke={s.miss ? C.fp : 'hsl(var(--primary))'} fill={s.miss ? C.fp : 'hsl(var(--primary))'}>
            <line x1={X(s.lo)} x2={X(s.hi)} y1={k * 5 + 4} y2={k * 5 + 4} strokeWidth={s.miss ? 2.2 : 1.4} />
            <circle cx={X(s.m)} cy={k * 5 + 4} r={1.6} />
          </g>
        ))}
      </svg>
      <p className="mt-2 text-sm"><b className="tabular-nums">{misses}</b> of 50 intervals miss the true value (expected about {Math.round(50 * (1 - Number(level) / 100))}). Higher confidence makes intervals wider; larger samples make them narrower.</p>
    </Frame>
  );
}

/* ───────────────────────── Power */
export function Power() {
  const [d, setD] = useState(0.5);
  const [n, setN] = useState(64);
  const [alpha, setAlpha] = useState<'0.01' | '0.05' | '0.10'>('0.05');
  const a = Number(alpha);
  const za = normInv(1 - a / 2);
  const shift = d * Math.sqrt(n / 2);
  const power = 1 - normCdf(za - shift) + normCdf(-za - shift);
  const need = (pw: number) => Math.ceil(2 * ((za + normInv(pw)) / d) ** 2);
  const W = 480, H = 150, xmin = -4, xmax = 9;
  const X = (x: number) => ((x - xmin) / (xmax - xmin)) * W;
  const Y = (y: number) => H - 14 - y * 300;
  const curve = (m: number, from: number, to: number) => { const s: string[] = []; for (let x = from; x <= to + 1e-9; x += 0.05) s.push(`${X(x)},${Y(normPdf(x, m))}`); return s; };
  const fill = (m: number, from: number, to: number) => `M${X(from)},${Y(0)} L${curve(m, from, to).join(' L')} L${X(to)},${Y(0)} Z`;
  return (
    <Frame id="power" title="Power: will the study see a real effect?" sub="Left curve: the test statistic if there is no effect. Right curve: if the effect is real. Power is the green area past the line." src={['asa-p']}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Power ${pct(power, 0)}`}>
        <path d={fill(shift, Math.min(za, xmax), xmax)} fill={C.tp} opacity={0.45} />
        <path d={fill(shift, xmin, Math.min(za, xmax))} fill={C.fn} opacity={0.35} />
        <path d={fill(0, za, xmax)} fill={C.fp} opacity={0.6} />
        <polyline points={curve(0, xmin, xmax).join(' ')} fill="none" stroke="currentColor" strokeOpacity={0.6} />
        <polyline points={curve(shift, xmin, xmax).join(' ')} fill="none" stroke="currentColor" strokeOpacity={0.6} />
        <line x1={X(za)} x2={X(za)} y1={10} y2={H - 14} stroke="currentColor" strokeDasharray="4 3" />
        <text x={X(0)} y={H - 2} textAnchor="middle" fontSize={10} fill="currentColor">no effect</text>
        <text x={Math.min(X(shift), W - 30)} y={H - 2} textAnchor="middle" fontSize={10} fill="currentColor">true effect</text>
      </svg>
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        <div className="space-y-2">
          <Slider label="Effect size (standardized difference d)" value={d} min={0.1} max={1.5} step={0.05} onChange={setD} />
          <Slider label="Patients per group" value={n} min={5} max={500} onChange={setN} />
          <Segmented label="Alpha (two-sided)" value={alpha} onChange={setAlpha} options={[{ v: '0.01', l: '0.01' }, { v: '0.05', l: '0.05' }, { v: '0.10', l: '0.10' }]} />
        </div>
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Power (1 − β)" value={pct(power, 0)} tone={power >= 0.8 ? C.tp : C.fn} />
            <Stat label="Type II error (β)" value={pct(1 - power, 0)} />
            <Stat label="n per group for 80%" value={need(0.8)} />
            <Stat label="n per group for 90%" value={need(0.9)} />
          </div>
          <p className="text-xs text-muted-foreground">Two-sample comparison of means, normal approximation. Red: the α region (false positives if there is no effect). Orange: β, the real effects the study would miss.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Multiple comparisons */
export function Multiplicity() {
  const [k, setK] = useState(20);
  const [seed, setSeed] = useState(0);
  const pAny = 1 - 0.95 ** k;
  const hits = useMemo(() => { const r = rng(seed * 31 + k); return Array.from({ length: k }, () => r() < 0.05); }, [seed, k]);
  const nHits = hits.filter(Boolean).length;
  return (
    <Frame id="multiplicity" title="Test enough things and something will be “significant”" sub="Every outcome below has no true effect. Each is tested at p < 0.05." src={['asa-p']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Slider label="Number of independent tests (outcomes, subgroups)" value={k} min={1} max={60} onChange={setK} />
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Chance of ≥1 false positive" value={pct(pAny, 0)} tone={pAny > 0.5 ? C.fp : undefined} />
            <Stat label="Bonferroni threshold" value={`p < ${(0.05 / k).toPrecision(2)}`} />
          </div>
          <Button onClick={() => setSeed((s) => s + 1)}>Run the study again</Button>
        </div>
        <div>
          <div className="flex flex-wrap gap-1.5">
            {hits.map((h, i) => <span key={i} className={cn('flex h-8 w-8 items-center justify-center rounded-lg text-[10px] font-semibold', h ? 'bg-rose-500 text-white' : 'bg-muted text-muted-foreground')}>{h ? 'p<.05' : i + 1}</span>)}
          </div>
          <p className="mt-2 text-sm">{nHits === 0 ? 'Nothing this time. Run it again.' : `${nHits} “significant” finding${nHits > 1 ? 's' : ''}, all false. Pre-specify the primary outcome and treat the rest as hypotheses.`}</p>
        </div>
      </div>
    </Frame>
  );
}
