import { useMemo, useState } from 'react';
import { Slider, Segmented, Toggle, Verdict } from '@/components/ui/Controls';
import { num, pct, rng } from '@/lib/stats';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { Sorter, Tree, type TreeNode } from './Kit';

/* ───────────────────────── Design picker */
const DESIGN: Record<string, TreeNode> = {
  start: {
    q: 'What is the question?',
    options: [
      { label: 'Does an intervention work or cause harm?', next: 'canRandomize' },
      { label: 'What causes a disease (risk factors)?', next: 'rareWhat' },
      { label: 'How common is it right now?', result: { tone: 'info', title: 'Cross-sectional survey', body: 'Measures prevalence at one time. Exposure and outcome are measured together, so it cannot show which came first.', src: ['strobe'] } },
      { label: 'How accurate is a test?', result: { tone: 'info', title: 'Diagnostic accuracy study', body: 'Give the index test and the reference standard to a consecutive series of patients like those who will be tested in practice. Report by STARD 2015.', src: ['stard-2015'] } },
      { label: 'What does all the evidence say?', result: { tone: 'info', title: 'Systematic review, with meta-analysis if studies are similar enough', body: 'Protocol first, comprehensive search, risk-of-bias assessment, GRADE certainty. Report by PRISMA 2020.', src: ['prisma-2020', 'core-grade-1'] } },
    ],
  },
  canRandomize: {
    q: 'Can you ethically and practically randomize?',
    help: 'Equipoise: genuine uncertainty about which arm is better.',
    options: [
      { label: 'Yes', next: 'unit' },
      { label: 'No (harmful exposure, rare late harm, or already standard)', result: { tone: 'warn', title: 'Observational cohort, ideally emulating a target trial', body: 'Define eligibility, treatment strategies and time zero as a trial would, to avoid immortal time and selection bias. Report by TARGET 2025 and STROBE.', src: ['target-2025', 'strobe'] } },
    ],
  },
  unit: {
    q: 'Who receives the intervention?',
    options: [
      { label: 'Individual patients, outcome lasting or one-time', result: { tone: 'ok', title: 'Parallel-group randomized controlled trial', body: 'Conceal allocation, blind where possible, analyze by intention to treat. Report by CONSORT 2025.', src: ['consort-2025'] } },
      { label: 'Individual patients, stable chronic condition, short-acting drug', result: { tone: 'ok', title: 'Crossover trial', body: 'Each patient gets both treatments in random order with a washout between. Needs fewer patients; fails if the disease changes or the effect carries over.', src: ['consort-2025'] } },
      { label: 'Whole clinics, schools or communities', result: { tone: 'ok', title: 'Cluster randomized trial', body: 'Randomize groups to avoid contamination. Outcomes within a cluster are correlated, so the trial needs more participants than individual randomization.', src: ['consort-2025'] } },
    ],
  },
  rareWhat: {
    q: 'What is rare?',
    options: [
      { label: 'The disease (or it takes decades to appear)', result: { tone: 'ok', title: 'Case-control study', body: 'Start from people with and without the disease and compare past exposures. Efficient for rare outcomes; gives the odds ratio only. Watch recall and control-selection bias.', src: ['strobe', 'cdc-ss1978-3'] } },
      { label: 'The exposure', result: { tone: 'ok', title: 'Cohort study', body: 'Start from exposed and unexposed people (for example, one factory’s workers) and follow for outcomes. Gives incidence, RR and several outcomes per exposure.', src: ['strobe', 'cdc-ss1978-3'] } },
      { label: 'Neither; I want incidence over time', result: { tone: 'ok', title: 'Prospective cohort', body: 'Measure exposure first, then follow forward. Temporality is clear; it is slow and costly, and loss to follow-up is the main threat.', src: ['strobe'] } },
      { label: 'Only group-level data exist', result: { tone: 'warn', title: 'Ecological study', body: 'Compares rates between populations. Cheap and quick for hypotheses, but a link between groups may not hold for individuals (ecological fallacy).', src: ['strobe'] } },
    ],
  },
};
export function DesignPicker() {
  return <Tree id="designpicker" title="Pick the design" sub="Answer three questions. The best design follows from the question, not the other way round." start="start" nodes={DESIGN} />;
}

/* ───────────────────────── Timelines */
type Design = 'rct' | 'pcohort' | 'rcohort' | 'cc' | 'xs';
const TL: Record<Design, { name: string; measure: string; note: string }> = {
  rct: { name: 'Randomized trial', measure: 'RR, risk difference, NNT, HR', note: 'Chance decides exposure, so known and unknown confounders balance on average.' },
  pcohort: { name: 'Prospective cohort', measure: 'Incidence, RR, HR', note: 'Exposure measured now; outcomes happen later. Temporality is clear.' },
  rcohort: { name: 'Retrospective cohort', measure: 'Incidence, RR, HR', note: 'Still exposure → outcome, but both are already in old records. Fast; limited to what was recorded.' },
  cc: { name: 'Case-control', measure: 'Odds ratio only', note: 'Starts from the outcome and looks back for exposure. Recall bias and control selection are the risks.' },
  xs: { name: 'Cross-sectional', measure: 'Prevalence, prevalence ratio or OR', note: 'One snapshot. Cannot tell which came first.' },
};
export function Timelines() {
  const [d, setD] = useState<Design>('pcohort');
  const nowX = d === 'pcohort' || d === 'rct' ? 120 : d === 'xs' ? 240 : 380;
  const arrow = (x1: number, x2: number, y: number, label: string, color: string) => (
    <g>
      <line x1={x1} x2={x2} y1={y} y2={y} stroke={color} strokeWidth={3} markerEnd={x2 > x1 ? 'url(#ah)' : 'url(#ahl)'} />
      <text x={(x1 + x2) / 2} y={y - 8} textAnchor="middle" fontSize={11} fill="currentColor">{label}</text>
    </g>
  );
  return (
    <Frame id="timelines" title="Where “now” sits" sub="Each design on one time axis. The dashed line is when the investigator starts." src={['strobe', 'consort-2025']}>
      <Segmented value={d} onChange={setD} options={(Object.keys(TL) as Design[]).map((k) => ({ v: k, l: TL[k].name }))} />
      <svg viewBox="0 0 480 150" className="mt-3 w-full" role="img" aria-label={`${TL[d].name} timeline`}>
        <defs>
          <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="currentColor" /></marker>
          <marker id="ahl" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M10,0 L0,5 L10,10 z" fill="currentColor" /></marker>
        </defs>
        <line x1={20} x2={460} y1={130} y2={130} stroke="currentColor" strokeOpacity={0.3} />
        <text x={20} y={145} fontSize={10} fill="currentColor" opacity={0.6}>past</text>
        <text x={460} y={145} fontSize={10} fill="currentColor" opacity={0.6} textAnchor="end">future</text>
        <line x1={nowX} x2={nowX} y1={20} y2={132} stroke="currentColor" strokeDasharray="4 3" />
        <text x={nowX} y={14} textAnchor="middle" fontSize={11} fontWeight={700} fill="currentColor">study starts</text>
        {d === 'rct' && (<>
          <text x={nowX - 6} y={62} textAnchor="end" fontSize={11} fill="currentColor">eligible</text>
          <text x={nowX + 6} y={62} fontSize={11} fill="hsl(var(--primary))">randomize →</text>
          {arrow(nowX + 80, 440, 45, 'treatment → outcomes', 'hsl(152 65% 40%)')}
          {arrow(nowX + 80, 440, 90, 'control → outcomes', 'hsl(215 20% 55%)')}
        </>)}
        {d === 'pcohort' && (<>
          <text x={nowX - 6} y={62} textAnchor="end" fontSize={11} fill="currentColor">measure exposure</text>
          {arrow(nowX + 10, 440, 45, 'exposed → follow for outcome', 'hsl(350 70% 55%)')}
          {arrow(nowX + 10, 440, 90, 'unexposed → follow for outcome', 'hsl(215 20% 55%)')}
        </>)}
        {d === 'rcohort' && (<>
          {arrow(60, nowX - 10, 45, 'exposed (in records) → outcome', 'hsl(350 70% 55%)')}
          {arrow(60, nowX - 10, 90, 'unexposed (in records) → outcome', 'hsl(215 20% 55%)')}
          <text x={nowX + 8} y={70} fontSize={11} fill="currentColor">analyze</text>
        </>)}
        {d === 'cc' && (<>
          {arrow(nowX - 10, 60, 45, 'cases ← look back for exposure', 'hsl(35 85% 50%)')}
          {arrow(nowX - 10, 60, 90, 'controls ← look back for exposure', 'hsl(215 20% 55%)')}
          <text x={nowX + 8} y={70} fontSize={11} fill="currentColor">select by outcome</text>
        </>)}
        {d === 'xs' && (<>
          <circle cx={nowX} cy={70} r={30} fill="hsl(var(--primary))" opacity={0.15} />
          <text x={nowX} y={66} textAnchor="middle" fontSize={11} fill="currentColor">exposure +</text>
          <text x={nowX} y={80} textAnchor="middle" fontSize={11} fill="currentColor">outcome together</text>
        </>)}
      </svg>
      <div className="mt-1 grid gap-2 sm:grid-cols-2">
        <Stat label="What you can report" value={<span className="text-base">{TL[d].measure}</span>} />
        <p className="self-center text-sm text-muted-foreground">{TL[d].note}</p>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Non-inferiority */
const NI_PRESETS: { l: string; est: number; half: number }[] = [
  { l: 'A', est: -3, half: 2 },
  { l: 'B', est: 1, half: 2.5 },
  { l: 'C', est: 2, half: 4.5 },
  { l: 'D', est: 9, half: 2.5 },
  { l: 'E', est: 2.2, half: 1.5 },
];
export function NonInferiority() {
  const [est, setEst] = useState(1);
  const [half, setHalf] = useState(2.5);
  const [m, setM] = useState(5);
  const lo = est - half, hi = est + half;
  let tone: 'ok' | 'warn' | 'stop' | 'info' = 'warn', title = 'Inconclusive', body = 'The interval crosses the margin: the new treatment might be worse by more than you accept.';
  if (hi < 0) { tone = 'ok'; title = 'Superior (and therefore non-inferior)'; body = 'The whole interval sits on the “better” side of zero.'; }
  else if (hi < m && lo > 0) { tone = 'info'; title = 'Non-inferior, yet statistically worse'; body = 'The whole interval is inside the margin, but it excludes zero on the worse side. Both statements are true; judge whether that loss is acceptable.'; }
  else if (hi < m) { tone = 'ok'; title = 'Non-inferior'; body = 'The upper limit of “how much worse” stays inside the pre-set margin.'; }
  else if (lo > m) { tone = 'stop'; title = 'Inferior'; body = 'Even the most favorable end of the interval is worse than the margin.'; }
  const W = 480, X = (v: number) => ((v + 10) / 25) * W;
  return (
    <Frame id="noninferiority" title="Non-inferiority: read the interval against the margin" sub="Difference in failure rate, new minus standard (percentage points). Right of zero means the new drug is worse." src={['consort-2025']}>
      <svg viewBox={`0 0 ${W} 90`} className="w-full" role="img" aria-label={`Interval ${lo.toFixed(1)} to ${hi.toFixed(1)}, margin ${m}`}>
        <rect x={X(m)} y={10} width={W - X(m)} height={50} fill="hsl(350 75% 55% / .12)" />
        <rect x={0} y={10} width={X(0)} height={50} fill="hsl(152 65% 40% / .10)" />
        <line x1={X(0)} x2={X(0)} y1={6} y2={64} stroke="currentColor" />
        <line x1={X(m)} x2={X(m)} y1={6} y2={64} stroke="hsl(350 75% 55%)" strokeWidth={2} strokeDasharray="5 3" />
        <line x1={X(lo)} x2={X(hi)} y1={35} y2={35} stroke="hsl(var(--primary))" strokeWidth={3} />
        <line x1={X(lo)} x2={X(lo)} y1={28} y2={42} stroke="hsl(var(--primary))" strokeWidth={3} />
        <line x1={X(hi)} x2={X(hi)} y1={28} y2={42} stroke="hsl(var(--primary))" strokeWidth={3} />
        <rect x={X(est) - 5} y={30} width={10} height={10} fill="hsl(var(--primary))" />
        <text x={X(0)} y={80} textAnchor="middle" fontSize={11} fill="currentColor">0</text>
        <text x={X(m)} y={80} textAnchor="middle" fontSize={11} fill="hsl(350 75% 50%)">margin {m}</text>
        <text x={8} y={80} fontSize={10} fill="currentColor" opacity={0.7}>new better</text>
        <text x={W - 8} y={80} fontSize={10} textAnchor="end" fill="currentColor" opacity={0.7}>new worse</text>
      </svg>
      <div className="mt-2 flex flex-wrap gap-1">{NI_PRESETS.map((p) => <button key={p.l} type="button" onClick={() => { setEst(p.est); setHalf(p.half); }} className="rounded-full border px-2.5 py-0.5 text-xs hover:bg-muted">Trial {p.l}</button>)}</div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="space-y-2">
          <Slider label="Point estimate" value={est} min={-8} max={12} step={0.1} onChange={setEst} />
          <Slider label="Half-width of 95% CI" value={half} min={0.5} max={6} step={0.1} onChange={setHalf} />
          <Slider label="Non-inferiority margin (set before the trial)" value={m} min={1} max={10} step={0.5} onChange={setM} />
        </div>
        <Verdict tone={tone} title={title}>{body} Interval: {lo.toFixed(1)} to {hi.toFixed(1)}.</Verdict>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Confounding: stratify */
export function Confounding() {
  const [p1, setP1] = useState(60);
  const [p0, setP0] = useState(20);
  const [modifier, setModifier] = useState(false);
  // smoking risk 10% vs 1% baseline; coffee RR 1 in both strata (confounding) or 2 in smokers only (effect modification)
  const rS = 0.1, rN = 0.01;
  const rrS = modifier ? 2 : 1, rrN = 1;
  const risk1 = (p1 / 100) * rS * rrS + (1 - p1 / 100) * rN * rrN;
  const risk0 = (p0 / 100) * rS + (1 - p0 / 100) * rN;
  const crude = risk1 / risk0;
  const bar = (v: number, label: string, tone: string) => (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-28 shrink-0">{label}</span>
      <span className="relative h-6 flex-1 rounded-lg bg-muted">
        <span className="absolute inset-y-0 left-1/2 w-px bg-foreground/40" />
        <span className="absolute inset-y-1 rounded" style={{ left: v >= 1 ? '50%' : `${50 - Math.min(50, (1 - v) * 50)}%`, width: `${Math.min(50, Math.abs(Math.log2(v)) * 25)}%`, background: tone }} />
      </span>
      <span className="w-12 text-right font-semibold tabular-nums">{num(v, 2)}</span>
    </div>
  );
  return (
    <Frame id="confounding" title="Does coffee cause lung cancer?" sub="Smoking causes lung cancer and coffee drinkers smoke more. Stratify by smoking and see what is left." src={['strobe', 'cdc-ss1978-3']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Slider label="Smokers among coffee drinkers" value={p1} min={0} max={100} unit="%" onChange={setP1} />
          <Slider label="Smokers among non-drinkers" value={p0} min={0} max={100} unit="%" onChange={setP0} />
          <Toggle label="Make coffee harmful only in smokers" hint="Switches from confounding to effect modification" on={modifier} onChange={setModifier} />
        </div>
        <div className="space-y-2">
          {bar(crude, 'Crude RR', 'hsl(350 70% 55%)')}
          {bar(rrS, 'Smokers', 'hsl(215 50% 55%)')}
          {bar(rrN, 'Non-smokers', 'hsl(215 50% 55%)')}
          <Verdict tone={modifier ? 'info' : Math.abs(crude - 1) > 0.1 ? 'warn' : 'ok'} title={modifier ? 'Effect modification: report each stratum' : Math.abs(crude - 1) > 0.1 ? 'Confounding: the crude RR is wrong' : 'No confounding when smoking is balanced'}>
            {modifier ? 'The strata differ from each other (2.0 vs 1.0). Averaging them hides a real difference.' : 'Both strata show RR 1.0, so coffee does nothing; the crude association came from smoking. Set both sliders equal and it disappears.'}
          </Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Lead time and length bias */
export function LeadTime() {
  const [mode, setMode] = useState<'lead' | 'length'>('lead');
  const [screen, setScreen] = useState(true);
  const W = 480;
  const onset = 40, detect = 130, clin = 270, death = 400;
  const dx = screen ? detect : clin;
  const yrs = (a: number, b: number) => ((b - a) / 40).toFixed(1);
  const tumors = useMemo(() => {
    const r = rng(11);
    return Array.from({ length: 12 }, (_, k) => { const slow = k % 2 === 0; const start = 20 + r() * 240; const len = slow ? 160 + r() * 60 : 35 + r() * 25; return { start, len, slow }; });
  }, []);
  const screenX = 240;
  return (
    <Frame id="leadtime" title="Why survival from diagnosis lies" sub="Earlier diagnosis can look like longer life without changing the date of death." src={['wilson-jungner']}>
      <Segmented value={mode} onChange={setMode} options={[{ v: 'lead', l: 'Lead-time bias' }, { v: 'length', l: 'Length-time bias' }]} />
      {mode === 'lead' ? (
        <>
          <svg viewBox={`0 0 ${W} 120`} className="mt-3 w-full" role="img" aria-label="Disease timeline">
            <line x1={onset} x2={death} y1={60} y2={60} stroke="currentColor" strokeOpacity={0.3} strokeWidth={8} strokeLinecap="round" />
            <line x1={dx} x2={death} y1={60} y2={60} stroke="hsl(var(--primary))" strokeWidth={8} strokeLinecap="round" />
            {screen && <line x1={detect} x2={clin} y1={60} y2={60} stroke="hsl(35 90% 50%)" strokeWidth={8} />}
            {[[onset, 'biological onset'], [detect, 'detectable by screen'], [clin, 'symptoms'], [death, 'death']].map(([x, l]) => (
              <g key={l as string}><line x1={x as number} x2={x as number} y1={45} y2={75} stroke="currentColor" /><text x={x as number} y={92} textAnchor="middle" fontSize={10} fill="currentColor">{l}</text></g>
            ))}
            {screen && <text x={(detect + clin) / 2} y={40} textAnchor="middle" fontSize={11} fill="hsl(35 90% 45%)">lead time {yrs(detect, clin)} y</text>}
            <text x={(dx + death) / 2} y={22} textAnchor="middle" fontSize={11} fontWeight={700} fill="hsl(var(--primary))">survival from diagnosis {yrs(dx, death)} y</text>
          </svg>
          <div className="mt-2 grid gap-3 sm:grid-cols-[auto_1fr] sm:items-center">
            <Toggle label="Screen this patient" on={screen} onChange={setScreen} />
            <p className="text-sm text-muted-foreground">Death comes at the same moment either way. Screening only moved the start of the clock. That is why trials of screening count deaths per population, not survival from diagnosis.</p>
          </div>
        </>
      ) : (
        <>
          <svg viewBox={`0 0 ${W} 200`} className="mt-3 w-full" role="img" aria-label="Tumors of different growth speeds">
            <line x1={screenX} x2={screenX} y1={4} y2={196} stroke="currentColor" strokeDasharray="4 3" />
            <text x={screenX + 4} y={12} fontSize={10} fill="currentColor">screening day</text>
            {tumors.map((t, k) => {
              const caught = t.start <= screenX && t.start + t.len >= screenX;
              return <rect key={k} x={t.start} y={20 + k * 14} width={t.len} height={9} rx={4} fill={t.slow ? 'hsl(152 55% 45%)' : 'hsl(350 70% 55%)'} opacity={caught ? 1 : 0.3} stroke={caught ? 'currentColor' : 'none'} />;
            })}
          </svg>
          <p className="mt-2 text-sm text-muted-foreground"><span className="font-semibold text-emerald-600">Green</span>: slow-growing, long preclinical phase. <span className="font-semibold text-rose-500">Red</span>: fast. Bars crossing the line are found by screening; most are slow ones, which have a good prognosis anyway. Taken to its extreme, a tumor that would never cause harm is overdiagnosis.</p>
        </>
      )}
    </Frame>
  );
}

/* ───────────────────────── Bias sorter */
export function BiasMatch() {
  return (
    <Sorter
      id="biasmatch" title="Name that bias" sub="Selection, information, confounding or a time trap?" src={['strobe', 'target-2025']}
      buckets={[
        { id: 'sel', label: 'Selection', hue: 210, hint: 'who gets in or stays' },
        { id: 'info', label: 'Information', hue: 35, hint: 'how it is measured' },
        { id: 'conf', label: 'Confounding', hue: 290, hint: 'a third factor' },
        { id: 'time', label: 'Time-related', hue: 160, hint: 'when the clock starts' },
      ]}
      items={[
        { text: 'Mothers of children with birth defects recall medication use in pregnancy more thoroughly than mothers of healthy children.', bucket: 'info', why: 'Recall bias: differential accuracy of exposure reporting between cases and controls.' },
        { text: 'Controls for a smoking study are recruited from a respiratory ward.', bucket: 'sel', why: 'Berkson-type bias: hospital controls are more likely to be exposed than the population that produced the cases.' },
        { text: 'Statin users have lower mortality from accidents than non-users.', bucket: 'conf', why: 'Healthy-user effect: people who take preventive drugs differ in health behaviors that also lower risk. This is confounding by health-seeking behavior.' },
        { text: 'Patients are counted as “treated” from cohort entry, but they had to survive 6 months to fill the first prescription.', bucket: 'time', why: 'Immortal time bias: the treated group gets event-free time that could not, by design, include an event.' },
        { text: 'Sicker patients in the ICU receive the new drug more often, and it looks harmful.', bucket: 'conf', why: 'Confounding by indication: the reason for treatment also predicts the outcome.' },
        { text: 'In a 5-year trial, 30% of the treatment arm and 8% of the control arm drop out because of side effects.', bucket: 'sel', why: 'Differential loss to follow-up (attrition) changes who is analyzed in each arm.' },
        { text: 'Unblinded assessors grade wound healing as better in the arm they know got the new dressing.', bucket: 'info', why: 'Observer (detection) bias. Blinding outcome assessors prevents it.' },
        { text: 'Five-year survival after diagnosis rises after a screening program begins, but deaths per 100,000 do not change.', bucket: 'time', why: 'Lead-time bias (plus length time and overdiagnosis). Mortality, not survival from diagnosis, shows benefit.' },
        { text: 'A study links a drug to fewer deaths, but only among people admitted to hospital, a group selected by both the drug and illness severity.', bucket: 'sel', why: 'Collider bias from conditioning on hospitalization, a common effect of exposure and outcome. It is a selection mechanism.' },
        { text: 'A scale reads 2 kg low for everyone in both groups, whatever their exposure.', bucket: 'info', why: 'Non-differential measurement error. For a binary exposure it tends to bias toward the null on average; a constant offset like this does not distort a difference between groups.' },
      ]}
    />
  );
}

/* ───────────────────────── Forest plot with live pooling */
const STUDIES = [
  { name: 'Adams 2014', rr: 0.72, lo: 0.55, hi: 0.94 },
  { name: 'Baker 2016', rr: 0.85, lo: 0.66, hi: 1.09 },
  { name: 'Chen 2018', rr: 0.64, lo: 0.42, hi: 0.98 },
  { name: 'Diaz 2019', rr: 1.05, lo: 0.8, hi: 1.38 },
  { name: 'Evans 2021', rr: 0.79, lo: 0.7, hi: 0.89 },
  { name: 'Fofana 2023', rr: 1.6, lo: 1.1, hi: 2.33 },
];
export function Forest() {
  const [on, setOn] = useState(STUDIES.map(() => true));
  const [model, setModel] = useState<'fixed' | 'random'>('random');
  const res = useMemo(() => {
    const s = STUDIES.map((x, i) => {
      const y = Math.log(x.rr);
      const se = (Math.log(x.hi) - Math.log(x.lo)) / (2 * 1.96);
      return { ...x, y, v: se * se, on: on[i] };
    });
    const act = s.filter((x) => x.on);
    if (act.length === 0) return null;
    const w = act.map((x) => 1 / x.v);
    const sw = w.reduce((a, b) => a + b, 0);
    const yF = act.reduce((a, x, i) => a + w[i] * x.y, 0) / sw;
    const Q = act.reduce((a, x, i) => a + w[i] * (x.y - yF) ** 2, 0);
    const df = act.length - 1;
    const c = sw - w.reduce((a, b) => a + b * b, 0) / sw;
    const tau2 = df > 0 ? Math.max(0, (Q - df) / c) : 0;
    const I2 = df > 0 && Q > 0 ? Math.max(0, (Q - df) / Q) : 0;
    const wr = act.map((x) => 1 / (x.v + (model === 'random' ? tau2 : 0)));
    const swr = wr.reduce((a, b) => a + b, 0);
    const y = act.reduce((a, x, i) => a + wr[i] * x.y, 0) / swr;
    const se = Math.sqrt(1 / swr);
    const weights = s.map((x) => (x.on ? (1 / (x.v + (model === 'random' ? tau2 : 0))) / swr : 0));
    return { y, se, Q, I2, tau2, weights, k: act.length };
  }, [on, model]);
  const W = 480, left = 120, right = 470;
  const X = (rr: number) => left + ((Math.log(rr) - Math.log(0.3)) / (Math.log(3) - Math.log(0.3))) * (right - left);
  const rowH = 26;
  const H = (STUDIES.length + 2) * rowH + 20;
  return (
    <Frame id="forest" title="Build a forest plot" sub="Tap a study to drop it. Watch the diamond, the weights and I² respond." src={['cochrane-10', 'higgins-i2']}>
      <Segmented value={model} onChange={setModel} options={[{ v: 'fixed', l: 'Fixed (common) effect' }, { v: 'random', l: 'Random effects' }]} />
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label="Forest plot">
        <line x1={X(1)} x2={X(1)} y1={4} y2={H - 18} stroke="currentColor" strokeOpacity={0.6} />
        {[0.5, 2].map((t) => <g key={t}><line x1={X(t)} x2={X(t)} y1={4} y2={H - 18} stroke="currentColor" strokeOpacity={0.12} /><text x={X(t)} y={H - 4} textAnchor="middle" fontSize={10} fill="currentColor">{t}</text></g>)}
        <text x={X(1)} y={H - 4} textAnchor="middle" fontSize={10} fill="currentColor">1</text>
        <text x={left + 4} y={H - 4} fontSize={9} fill="currentColor" opacity={0.7}>favors treatment</text>
        <text x={right} y={H - 4} fontSize={9} fill="currentColor" textAnchor="end" opacity={0.7}>favors control</text>
        {STUDIES.map((s, i) => {
          const y = i * rowH + 18;
          const wgt = res?.weights[i] ?? 0;
          const size = 4 + Math.sqrt(wgt) * 22;
          return (
            <g key={s.name} onClick={() => setOn(on.map((v, k) => (k === i ? !v : v)))} className="cursor-pointer" opacity={on[i] ? 1 : 0.25} role="button" aria-pressed={on[i]} aria-label={`${s.name}, toggle`}>
              <rect x={0} y={y - 11} width={W} height={22} fill="transparent" />
              <text x={4} y={y + 4} fontSize={11} fill="currentColor">{s.name}</text>
              <text x={left - 6} y={y + 4} fontSize={9} textAnchor="end" fill="currentColor" opacity={0.7}>{on[i] ? `${(wgt * 100).toFixed(0)}%` : 'off'}</text>
              <line x1={X(s.lo)} x2={X(s.hi)} y1={y} y2={y} stroke="currentColor" />
              <rect x={X(s.rr) - size / 2} y={y - size / 2} width={size} height={size} fill="hsl(var(--primary))" />
            </g>
          );
        })}
        {res && (() => {
          const y = STUDIES.length * rowH + 24;
          const est = Math.exp(res.y), lo = Math.exp(res.y - 1.96 * res.se), hi = Math.exp(res.y + 1.96 * res.se);
          return <g><text x={4} y={y + 4} fontSize={11} fontWeight={700} fill="currentColor">Pooled</text><polygon points={`${X(lo)},${y} ${X(est)},${y - 8} ${X(hi)},${y} ${X(est)},${y + 8}`} fill="hsl(35 90% 50%)" /></g>;
        })()}
      </svg>
      {res && (
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Pooled RR (95% CI)" value={<span className="text-base">{num(Math.exp(res.y))} ({num(Math.exp(res.y - 1.96 * res.se))}–{num(Math.exp(res.y + 1.96 * res.se))})</span>} />
          <Stat label="I²" value={pct(res.I2, 0)} />
          <Stat label="Cochran Q (df)" value={<span className="text-base">{num(res.Q, 1)} ({res.k - 1})</span>} />
          <Stat label="τ²" value={<span className="text-base">{num(res.tau2, 3)}</span>} />
        </div>
      )}
      <p className="mt-2 text-xs text-muted-foreground">Fictional studies. Drop Fofana 2023 and I² collapses. Random effects spread weight toward small studies and widen the diamond when studies disagree. Inverse-variance pooling of log RR, DerSimonian–Laird τ².</p>
    </Frame>
  );
}

/* ───────────────────────── Kaplan–Meier */
function kmCurve(times: { t: number; event: boolean }[]) {
  const s = [...times].sort((a, b) => a.t - b.t);
  let atRisk = s.length, surv = 1;
  const steps: { t: number; s: number; n: number; censor?: boolean }[] = [{ t: 0, s: 1, n: atRisk }];
  for (const x of s) {
    if (x.event) { surv *= (atRisk - 1) / atRisk; steps.push({ t: x.t, s: surv, n: atRisk - 1 }); }
    else steps.push({ t: x.t, s: surv, n: atRisk - 1, censor: true });
    atRisk--;
  }
  return steps;
}
export function Km() {
  const [scenario, setScenario] = useState<'ph' | 'cross'>('ph');
  const [t, setT] = useState(12);
  const arms = useMemo(() => {
    const r = rng(scenario === 'ph' ? 5 : 9);
    const make = (lam: (u: number) => number) => Array.from({ length: 40 }, () => {
      const ev = lam(r()); const cens = 6 + r() * 30;
      return ev < cens ? { t: ev, event: true } : { t: cens, event: false };
    });
    if (scenario === 'ph') return { a: kmCurve(make((u) => -Math.log(1 - u) / 0.08)), b: kmCurve(make((u) => -Math.log(1 - u) / 0.04)) };
    // surgery: early deaths, then better; medical: steady
    return { a: kmCurve(make((u) => -Math.log(1 - u) / 0.035)), b: kmCurve(make((u) => (u < 0.25 ? u * 6 : 1.5 - Math.log(1 - (u - 0.25) / 0.75) / 0.02))) };
  }, [scenario]);
  const at = (c: typeof arms.a, x: number) => { let last = c[0]; for (const p of c) { if (p.t <= x) last = p; else break; } return last; };
  const W = 480, H = 200, tMax = 36;
  const X = (v: number) => 30 + (v / tMax) * (W - 40);
  const Y = (s: number) => 10 + (1 - s) * (H - 40);
  const path = (c: typeof arms.a) => { let d = `M${X(0)},${Y(1)}`; for (const p of c) { if (p.t > tMax) break; d += ` H${X(p.t)} V${Y(p.s)}`; } return d; };
  const med = (c: typeof arms.a) => c.find((p) => p.s <= 0.5)?.t;
  const ma = med(arms.a), mb = med(arms.b);
  return (
    <Frame id="km" title="Read a Kaplan–Meier curve" sub="Steps are deaths, ticks are censored patients. Slide the time line and read survival and the number still at risk." src={['cochrane-10']}>
      <Segmented value={scenario} onChange={setScenario} options={[{ v: 'ph', l: 'Proportional hazards' }, { v: 'cross', l: 'Curves cross (surgery vs medicine)' }]} />
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label="Kaplan-Meier survival curves">
        <line x1={X(0)} x2={X(tMax)} y1={Y(0)} y2={Y(0)} stroke="currentColor" strokeOpacity={0.3} />
        <line x1={X(0)} x2={X(0)} y1={Y(1)} y2={Y(0)} stroke="currentColor" strokeOpacity={0.3} />
        <line x1={X(0)} x2={X(tMax)} y1={Y(0.5)} y2={Y(0.5)} stroke="currentColor" strokeOpacity={0.15} strokeDasharray="3 3" />
        {[0, 12, 24, 36].map((v) => <text key={v} x={X(v)} y={H - 14} fontSize={10} textAnchor="middle" fill="currentColor">{v} mo</text>)}
        <text x={X(0) - 4} y={Y(0.5) + 3} fontSize={9} textAnchor="end" fill="currentColor">50%</text>
        <path d={path(arms.a)} fill="none" stroke="hsl(350 70% 55%)" strokeWidth={2} />
        <path d={path(arms.b)} fill="none" stroke="hsl(210 75% 50%)" strokeWidth={2} />
        {arms.a.filter((p) => p.censor && p.t <= tMax).map((p, k) => <line key={`a${k}`} x1={X(p.t)} x2={X(p.t)} y1={Y(p.s) - 4} y2={Y(p.s) + 4} stroke="hsl(350 70% 55%)" />)}
        {arms.b.filter((p) => p.censor && p.t <= tMax).map((p, k) => <line key={`b${k}`} x1={X(p.t)} x2={X(p.t)} y1={Y(p.s) - 4} y2={Y(p.s) + 4} stroke="hsl(210 75% 50%)" />)}
        <line x1={X(t)} x2={X(t)} y1={Y(1)} y2={Y(0)} stroke="currentColor" strokeDasharray="4 3" />
      </svg>
      <Slider label="Time" value={t} min={0} max={36} unit=" months" onChange={setT} />
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Stat label={scenario === 'ph' ? 'Control: survival / at risk' : 'Medical: survival / at risk'} value={<span className="text-base">{pct(at(arms.a, t).s, 0)} / {at(arms.a, t).n}</span>} tone="hsl(350 70% 50%)" />
        <Stat label={scenario === 'ph' ? 'Treatment: survival / at risk' : 'Surgical: survival / at risk'} value={<span className="text-base">{pct(at(arms.b, t).s, 0)} / {at(arms.b, t).n}</span>} tone="hsl(210 75% 45%)" />
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        Median survival: {ma ? `${ma.toFixed(0)} mo` : 'not reached'} vs {mb ? `${mb.toFixed(0)} mo` : 'not reached'}. {scenario === 'ph' ? 'The gap widens steadily; one hazard ratio summarizes it fairly.' : 'Early harm, later benefit: a single hazard ratio would average two opposite effects. Report survival at fixed times or restricted mean survival instead.'} Few patients remain at the right edge, so the tail is unreliable. Fictional data.
      </p>
    </Frame>
  );
}

/* ───────────────────────── GRADE ladder */
const LEVELS = ['Very low', 'Low', 'Moderate', 'High'];
const MEANING = [
  'Very little confidence: the true effect is likely to be substantially different from the estimate.',
  'Limited confidence: the true effect may be substantially different from the estimate.',
  'Moderate confidence: the true effect is likely close to the estimate, but could be substantially different.',
  'High confidence: the true effect lies close to the estimate.',
];
const DOWN = [
  ['rob', 'Risk of bias'], ['inc', 'Inconsistency'], ['ind', 'Indirectness'], ['imp', 'Imprecision'], ['pub', 'Publication bias'],
] as const;
export function Grade() {
  const [start, setStart] = useState<'rct' | 'obs'>('rct');
  const [down, setDown] = useState<Record<string, number>>({});
  const [up, setUp] = useState(0);
  const base = start === 'rct' ? 3 : 1;
  const totalDown = Object.values(down).reduce((a, b) => a + b, 0);
  const level = Math.max(0, Math.min(3, base - totalDown + up));
  return (
    <Frame id="grade" title="Rate the certainty of evidence" sub="Start by design, then rate down for problems and (rarely) up." src={['core-grade-1', 'core-grade-2', 'core-grade-4']}>
      <div className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-3">
          <Segmented label="Body of evidence" value={start} onChange={(v) => { setStart(v); setUp(0); }} options={[{ v: 'rct', l: 'Randomized trials (start high)' }, { v: 'obs', l: 'Non-randomized (start low)' }]} />
          <div className="space-y-1.5">
            {DOWN.map(([k, l]) => (
              <div key={k} className="flex items-center justify-between gap-2 text-sm">
                <span>{l}</span>
                <span className="flex gap-1">
                  {[0, 1, 2].map((v) => (
                    <button key={v} type="button" aria-pressed={(down[k] ?? 0) === v} onClick={() => setDown({ ...down, [k]: v })} className={cn('rounded-lg border px-2 py-0.5 text-xs', (down[k] ?? 0) === v ? 'border-primary bg-primary/10 font-semibold' : 'hover:bg-muted')}>{v === 0 ? 'none' : `−${v}`}</button>
                  ))}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between gap-2 text-sm">
              <span>Rate up (large effect, dose-response)</span>
              <span className="flex gap-1">{[0, 1, 2].map((v) => <button key={v} type="button" disabled={start === 'rct' && v > 0} aria-pressed={up === v} onClick={() => setUp(v)} className={cn('rounded-lg border px-2 py-0.5 text-xs disabled:opacity-40', up === v ? 'border-primary bg-primary/10 font-semibold' : 'hover:bg-muted')}>{v === 0 ? 'none' : `+${v}`}</button>)}</span>
            </div>
          </div>
        </div>
        <div>
          <div className="flex h-44 items-end gap-2">
            {LEVELS.map((l, i) => (
              <div key={l} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t-lg transition-all duration-500" style={{ height: `${(i + 1) * 25}%`, background: i <= level ? `hsl(${[0, 35, 190, 152][level]} 65% 48%)` : 'hsl(var(--muted))' }} />
                <span className={cn('text-xs', i === level && 'font-bold')}>{l}</span>
              </div>
            ))}
          </div>
          <Verdict tone={level >= 2 ? 'ok' : level === 1 ? 'warn' : 'stop'} title={`${LEVELS[level]} certainty`}>{MEANING[level]}</Verdict>
        </div>
      </div>
    </Frame>
  );
}
