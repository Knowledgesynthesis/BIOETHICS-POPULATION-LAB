import { useMemo, useState } from 'react';
import { Slider, Segmented, Toggle, Verdict } from '@/components/ui/Controls';
import { Button } from '@/components/ui/Button';
import { gauss, num, pct, rng } from '@/lib/stats';
import { cn } from '@/lib/utils';
import { Frame, Stat } from './Frame';
import { Order, Sorter } from './Kit';

/* ───────────────────────── Levels of prevention */
export function PreventionSort() {
  return (
    <Sorter
      id="prevention" title="Which level of prevention?" src={['prevention-levels']}
      buckets={[
        { id: 'pd', label: 'Primordial', hue: 260, hint: 'stop risk factors forming' },
        { id: 'p1', label: 'Primary', hue: 160, hint: 'stop disease starting' },
        { id: 'p2', label: 'Secondary', hue: 200, hint: 'find it early' },
        { id: 'p3', label: 'Tertiary', hue: 35, hint: 'limit damage' },
        { id: 'p4', label: 'Quaternary', hue: 340, hint: 'protect from overmedicalization' },
      ]}
      items={[
        { text: 'A city taxes sugary drinks and builds protected bike lanes.', bucket: 'pd', why: 'It changes the environment so risk factors such as obesity are less likely to develop.' },
        { text: 'HPV vaccination at age 11.', bucket: 'p1', why: 'Prevents infection and the cancers that follow, before any disease exists.' },
        { text: 'Low-dose CT for a 62-year-old with 30 pack-years.', bucket: 'p2', why: 'Screening finds preclinical cancer in someone without symptoms.' },
        { text: 'Cardiac rehabilitation after a heart attack.', bucket: 'p3', why: 'The disease has happened; rehab limits disability and recurrence. Clinicians sometimes call this “secondary prevention,” but in the epidemiologic scheme it is tertiary.' },
        { text: 'Deciding not to order a routine PSA for a frail 88-year-old.', bucket: 'p4', why: 'Protects a patient from tests and treatment likely to harm more than help.' },
        { text: 'Daily foot checks for a patient with diabetes.', bucket: 'p3', why: 'Limits complications of an existing disease.' },
        { text: 'Newborn screening for phenylketonuria.', bucket: 'p2', why: 'Detects the disease before symptoms so treatment can start early.' },
        { text: 'Helmet laws for motorcyclists.', bucket: 'p1', why: 'Prevents a specific injury in people exposed to the risk. (Some texts call broad legal measures primordial; the helmet targets a known hazard, so most classify it as primary.)' },
      ]}
    />
  );
}

/* ───────────────────────── Who gets screened (USPSTF statements in force Dec 2026) */
export function ScreenTable() {
  const [age, setAge] = useState(52);
  const [cervix, setCervix] = useState(true);
  const [breast, setBreast] = useState(true);
  const [smoke, setSmoke] = useState<'never' | 'current' | 'former'>('former');
  const [py, setPy] = useState(25);
  const [quit, setQuit] = useState(8);
  const rows: { name: string; grade: string; text: string; src: string; tone: string }[] = [];
  if (breast) {
    if (age >= 40 && age <= 74) rows.push({ name: 'Breast', grade: 'B', text: 'Mammography every 2 years.', src: 'uspstf-breast', tone: 'ok' });
    else if (age >= 75) rows.push({ name: 'Breast', grade: 'I', text: 'Evidence insufficient at 75 and older; decide with the patient.', src: 'uspstf-breast', tone: 'info' });
  }
  if (cervix) {
    if (age < 21) rows.push({ name: 'Cervical', grade: 'D', text: 'Do not screen before 21.', src: 'uspstf-cervical', tone: 'stop' });
    else if (age <= 29) rows.push({ name: 'Cervical', grade: 'A', text: 'Cytology every 3 years.', src: 'uspstf-cervical', tone: 'ok' });
    else if (age <= 65) rows.push({ name: 'Cervical', grade: 'A', text: 'Cytology every 3 years, hrHPV alone every 5, or co-testing every 5. (2024 draft would add self-collected HPV; not final.)', src: 'uspstf-cervical', tone: 'ok' });
    else rows.push({ name: 'Cervical', grade: 'D', text: 'Stop after 65 if prior screening was adequate and the person is not at high risk.', src: 'uspstf-cervical', tone: 'stop' });
  }
  if (age >= 45 && age <= 49) rows.push({ name: 'Colorectal', grade: 'B', text: 'Screen: FIT yearly, stool DNA-FIT every 1–3 years, CT colonography or sigmoidoscopy every 5, or colonoscopy every 10.', src: 'uspstf-crc', tone: 'ok' });
  else if (age >= 50 && age <= 75) rows.push({ name: 'Colorectal', grade: 'A', text: 'Screen with any of the listed tests.', src: 'uspstf-crc', tone: 'ok' });
  else if (age >= 76 && age <= 85) rows.push({ name: 'Colorectal', grade: 'C', text: 'Selective: weigh health, life expectancy and prior screening.', src: 'uspstf-crc', tone: 'info' });
  const lungEligible = age >= 50 && age <= 80 && py >= 20 && (smoke === 'current' || (smoke === 'former' && quit <= 15));
  if (lungEligible) rows.push({ name: 'Lung', grade: 'B', text: 'Low-dose CT every year.', src: 'uspstf-lung', tone: 'ok' });
  const toneCls: Record<string, string> = { ok: 'bg-emerald-600', info: 'bg-sky-600', stop: 'bg-rose-600' };
  return (
    <Frame id="screentable" title="Who gets screened for cancer?" sub="Average-risk adults, USPSTF statements in force in December 2026." src={['uspstf-breast', 'uspstf-cervical', 'uspstf-crc', 'uspstf-lung']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Slider label="Age" value={age} min={18} max={90} onChange={setAge} />
          <div className="grid grid-cols-2 gap-2">
            <Toggle label="Has a cervix" on={cervix} onChange={setCervix} />
            <Toggle label="Female sex at birth" on={breast} onChange={setBreast} />
          </div>
          <Segmented label="Smoking" value={smoke} onChange={setSmoke} options={[{ v: 'never', l: 'Never' }, { v: 'current', l: 'Current' }, { v: 'former', l: 'Former' }]} />
          {smoke !== 'never' && <Slider label="Pack-years" value={py} min={0} max={80} onChange={setPy} />}
          {smoke === 'former' && <Slider label="Years since quitting" value={quit} min={0} max={40} onChange={setQuit} />}
        </div>
        <div className="space-y-2">
          {rows.length === 0 && <p className="text-sm text-muted-foreground">No USPSTF cancer screening applies at this age and history.</p>}
          {rows.map((r) => (
            <div key={r.name} className="fade-in flex gap-3 rounded-xl border p-3 text-sm">
              <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-bold text-white', toneCls[r.tone])}>{r.grade}</span>
              <span><b>{r.name}.</b> {r.text}</span>
            </div>
          ))}
          {smoke === 'former' && quit > 15 && age >= 50 && age <= 80 && py >= 20 && <p className="text-xs text-muted-foreground">Lung screening stops once someone has not smoked for 15 years.</p>}
          <p className="text-xs text-muted-foreground">High-risk groups (BRCA, prior CIN2+, immunosuppression, family history) follow different guidance.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Herd immunity */
export function Herd() {
  const [r0, setR0] = useState(15);
  const [ve, setVe] = useState(97);
  const [cov, setCov] = useState(90);
  const hit = 1 - 1 / r0;
  const vc = hit / (ve / 100);
  const immune = (cov / 100) * (ve / 100);
  const re = r0 * (1 - immune);
  const gens = Array.from({ length: 6 }, (_, g) => re ** g);
  const maxG = Math.max(...gens, 1);
  const dots = useMemo(() => { const r = rng(3); return Array.from({ length: 300 }, () => r()); }, []);
  return (
    <Frame id="herd" title="Herd immunity" sub="Set the infection, the vaccine and the coverage. One case enters the community." src={['fine-herd', 'guerra-measles', 'biggerstaff-flu', 'alimohamadi-covid']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Slider label="R0 (basic reproduction number)" value={r0} min={1.1} max={20} step={0.1} onChange={setR0} />
          <div className="flex flex-wrap gap-1">
            {[['Influenza ~1.3', 1.3], ['SARS-CoV-2 (2020) ~3.2', 3.2], ['Measles 12–18', 15]].map(([l, v]) => <button key={l} type="button" onClick={() => setR0(v as number)} className="rounded-full border px-2 py-0.5 text-xs hover:bg-muted">{l}</button>)}
          </div>
          <Slider label="Vaccine effectiveness" value={ve} min={30} max={100} unit="%" onChange={setVe} />
          <Slider label="Vaccination coverage" value={cov} min={0} max={100} unit="%" onChange={setCov} />
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Herd immunity threshold" value={pct(hit, 0)} />
            <Stat label="Coverage needed" value={vc > 1 ? 'Over 100%' : pct(vc, 0)} tone={vc > 1 ? 'hsl(350 70% 50%)' : undefined} />
            <Stat label="Effective R" value={num(re, 2)} tone={re < 1 ? 'hsl(152 60% 38%)' : 'hsl(350 70% 50%)'} />
            <Stat label="Immune share" value={pct(immune, 0)} />
          </div>
        </div>
        <div className="space-y-3">
          <svg viewBox="0 0 300 100" className="w-full" role="img" aria-label={`${pct(immune, 0)} of people immune`}>
            {dots.map((u, k) => <circle key={k} cx={(k % 30) * 10 + 5} cy={Math.floor(k / 30) * 10 + 5} r={3.6} fill={u < immune ? 'hsl(152 55% 45%)' : 'hsl(350 70% 60% / .55)'} />)}
          </svg>
          <div>
            <div className="mb-1 text-sm font-medium">Cases per generation</div>
            <div className="flex h-28 items-end gap-2">
              {gens.map((v, g) => (
                <div key={g} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[10px] tabular-nums">{v < 10 ? v.toFixed(1) : Math.round(v).toLocaleString()}</span>
                  <div className="w-full rounded-t transition-all duration-500" style={{ height: `${Math.max(2, (Math.log1p(v) / Math.log1p(maxG)) * 80)}px`, background: re < 1 ? 'hsl(152 55% 45%)' : 'hsl(350 70% 55%)' }} />
                  <span className="text-[10px] text-muted-foreground">g{g}</span>
                </div>
              ))}
            </div>
          </div>
          <Verdict tone={re < 1 ? 'ok' : 'stop'} title={re < 1 ? 'Chains fizzle out' : 'Outbreak grows'}>
            {vc > 1 ? 'With this vaccine, even 100% coverage cannot reach the threshold.' : re < 1 ? 'Each case infects fewer than one person on average.' : `Coverage must reach ${pct(vc, 0)} with this vaccine.`} Assumes random mixing; real communities cluster, so pockets of low coverage spread disease above the average.
          </Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Epidemic curves */
type Curve = 'point' | 'continuous' | 'propagated';
const CURVE_DATA: Record<Curve, number[]> = {
  point: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 6, 14, 9, 4, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  continuous: [0, 0, 0, 0, 0, 0, 1, 3, 5, 6, 5, 6, 7, 5, 6, 6, 5, 7, 6, 5, 3, 1, 0, 0, 0, 0, 0, 0],
  propagated: [0, 0, 1, 1, 0, 0, 0, 2, 4, 3, 1, 0, 1, 4, 8, 7, 3, 1, 2, 7, 12, 10, 5, 2, 1, 0, 0, 0],
};
const CURVE_TEXT: Record<Curve, string> = {
  point: 'One sharp peak, all cases within about one incubation period: everyone was exposed at one time (a wedding meal). Exposure ≈ peak minus the average incubation period, and first case minus the minimum.',
  continuous: 'A plateau that starts abruptly and ends when the source is removed: ongoing exposure to the same source (a contaminated well).',
  propagated: 'Successive, growing waves about one incubation period apart: person-to-person spread (measles in an unvaccinated school).',
};
export function EpiCurve() {
  const [quiz, setQuiz] = useState(false);
  const [shown, setShown] = useState<Curve>('point');
  const [guess, setGuess] = useState<Curve | null>(null);
  const [seed, setSeed] = useState(1);
  const target: Curve = quiz ? (['point', 'continuous', 'propagated'] as Curve[])[seed % 3] : shown;
  const data = CURVE_DATA[target];
  const max = Math.max(...data);
  return (
    <Frame id="epicurve" title="Read the epidemic curve" sub="Cases by day of onset. Incubation in this example: 2–6 days, average 4." src={['cdc-ss1978-1']}>
      <div className="flex flex-wrap items-center gap-2">
        <Segmented value={quiz ? 'quiz' : 'learn'} onChange={(v) => { setQuiz(v === 'quiz'); setGuess(null); }} options={[{ v: 'learn', l: 'Learn the shapes' }, { v: 'quiz', l: 'Quiz me' }]} />
      </div>
      {!quiz && <div className="mt-2"><Segmented value={shown} onChange={setShown} options={[{ v: 'point', l: 'Point source' }, { v: 'continuous', l: 'Continuous source' }, { v: 'propagated', l: 'Propagated' }]} /></div>}
      <svg viewBox="0 0 480 160" className="mt-3 w-full" role="img" aria-label="Epidemic curve">
        {data.map((v, d) => Array.from({ length: v }).map((_, k) => <rect key={`${d}-${k}`} x={d * 17 + 2} y={140 - (k + 1) * (120 / Math.max(max, 8))} width={15} height={120 / Math.max(max, 8) - 1} fill="hsl(200 70% 50%)" rx={1} />))}
        <line x1={0} x2={480} y1={140} y2={140} stroke="currentColor" strokeOpacity={0.4} />
        {data.map((_, d) => d % 4 === 0 && <text key={d} x={d * 17 + 9} y={154} fontSize={9} textAnchor="middle" fill="currentColor">day {d}</text>)}
        {!quiz && target === 'point' && (<>
          <line x1={8 * 17 + 9} x2={8 * 17 + 9} y1={10} y2={140} stroke="hsl(350 70% 55%)" strokeDasharray="4 3" />
          <text x={8 * 17 + 12} y={20} fontSize={10} fill="hsl(350 70% 50%)">likely exposure (day 8)</text>
        </>)}
      </svg>
      {quiz ? (
        <div className="mt-2">
          <div className="grid grid-cols-3 gap-2">
            {(['point', 'continuous', 'propagated'] as Curve[]).map((c) => (
              <button key={c} type="button" disabled={!!guess} onClick={() => setGuess(c)} className={cn('rounded-xl border p-2 text-sm', guess && c === target && 'border-emerald-500 bg-emerald-500/10', guess === c && c !== target && 'border-rose-500 bg-rose-500/10')}>{{ point: 'Point source', continuous: 'Continuous', propagated: 'Propagated' }[c]}</button>
            ))}
          </div>
          {guess && <div className="fade-in mt-2 text-sm"><b>{guess === target ? 'Right. ' : 'Not quite. '}</b>{CURVE_TEXT[target]} <Button variant="outline" className="ml-2 mt-2" onClick={() => { setSeed(seed + 1 + Math.floor(Math.random() * 2)); setGuess(null); }}>Another</Button></div>}
        </div>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">{CURVE_TEXT[target]}</p>
      )}
    </Frame>
  );
}

/* ───────────────────────── Outbreak steps (CDC Field Epidemiology Manual) */
export function OutbreakSteps() {
  return (
    <Order
      id="steps" title="Investigate an outbreak, in order" sub="CDC Field Epidemiology Manual, 10 steps. In real life several run at once." src={['cdc-fem']}
      steps={[
        { label: 'Prepare for fieldwork', detail: 'Team, supplies, contacts, approvals.' },
        { label: 'Confirm the diagnosis', detail: 'Review records, talk to clinicians, check the lab.' },
        { label: 'Determine an outbreak exists', detail: 'Compare with expected numbers; rule out reporting changes.' },
        { label: 'Identify and count cases', detail: 'Write a case definition (person, place, time, clinical criteria) and search for cases.' },
        { label: 'Tabulate by time, place, person', detail: 'Epi curve, spot map, attack rates by group.' },
        { label: 'Consider control measures now', detail: 'Act as soon as the source or route is plausible; do not wait for proof.' },
        { label: 'Develop and test hypotheses', detail: 'Cohort or case-control study, attack rates, odds ratios.' },
        { label: 'Plan more systematic studies', detail: 'Lab and environmental studies, refined case definitions.' },
        { label: 'Implement and evaluate control', detail: 'Remove the source, interrupt spread, protect the susceptible; check that cases fall.' },
        { label: 'Communicate findings', detail: 'Report to the community, health departments and clinicians.' },
      ]}
    />
  );
}

/* ───────────────────────── Swiss cheese */
const LAYERS = ['Prescriber order entry', 'Pharmacist verification', 'Smart pump library', 'Bedside barcode scan'];
export function Swiss() {
  const [fail, setFail] = useState([30, 20, 40, 25]);
  const N = 1000;
  const through: number[] = [];
  let left = N;
  fail.forEach((f) => { left = left * (f / 100); through.push(left); });
  const set = (i: number, v: number) => setFail(fail.map((x, k) => (k === i ? v : x)));
  return (
    <Frame id="swiss" title="Swiss cheese: line up the holes" sub="1,000 dosing errors enter the system. Each layer catches some. Bigger holes let more through." src={['psnet-systems', 'ihi-rca2']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          {LAYERS.map((l, i) => <Slider key={l} label={`${l}: misses`} value={fail[i]} min={0} max={100} unit="%" onChange={(v) => set(i, v)} />)}
          <div className="flex flex-wrap gap-1">
            <button type="button" className="rounded-full border px-2 py-0.5 text-xs hover:bg-muted" onClick={() => set(2, 2)}>Hard limit in pump (forcing function)</button>
            <button type="button" className="rounded-full border px-2 py-0.5 text-xs hover:bg-muted" onClick={() => set(3, 90)}>Scanners down at night</button>
            <button type="button" className="rounded-full border px-2 py-0.5 text-xs hover:bg-muted" onClick={() => setFail([30, 20, 40, 25])}>Reset</button>
          </div>
        </div>
        <div>
          <svg viewBox="0 0 300 140" className="w-full" role="img" aria-label={`${Math.round(through[3])} of 1000 errors reach the patient`}>
            {LAYERS.map((_, i) => {
              const x = 30 + i * 65;
              return (
                <g key={i}>
                  <path d={`M${x} 20 L${x + 22} 10 L${x + 22} 120 L${x} 130 Z`} fill="hsl(45 90% 60%)" stroke="hsl(40 80% 40%)" />
                  <ellipse cx={x + 11} cy={70} rx={3 + fail[i] / 14} ry={6 + fail[i] / 3.5} fill="hsl(var(--background))" stroke="hsl(40 80% 40%)" />
                </g>
              );
            })}
            <line x1={4} x2={296} y1={70} y2={70} stroke="hsl(350 75% 55%)" strokeWidth={2} strokeDasharray="5 4" opacity={through[3] >= 1 ? 1 : 0.15} />
            <text x={4} y={60} fontSize={9} fill="currentColor">hazard</text>
            <text x={296} y={60} fontSize={9} textAnchor="end" fill="currentColor">patient</text>
          </svg>
          <div className="mt-2 space-y-1">
            {through.map((v, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <span className="w-36 truncate">after {LAYERS[i].toLowerCase()}</span>
                <span className="h-3 flex-1 rounded bg-muted"><span className="block h-full rounded bg-rose-500 transition-all" style={{ width: `${(v / N) * 100}%` }} /></span>
                <span className="w-10 text-right tabular-nums">{v < 1 ? v.toFixed(1) : Math.round(v)}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-sm"><b className="tabular-nums">{through[3] < 1 ? through[3].toFixed(2) : Math.round(through[3])}</b> of 1,000 errors reach the patient. Layers multiply: one strong layer beats several weak ones, and layers that fail together (night shift, one busy nurse) are not independent.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Action hierarchy */
export function Hierarchy() {
  return (
    <Sorter
      id="hierarchy" title="How strong is this fix?" sub="RCA² action hierarchy. Stronger actions change the system; weaker ones rely on people remembering." src={['ihi-rca2']}
      buckets={[
        { id: 's', label: 'Stronger', hue: 152 },
        { id: 'i', label: 'Intermediate', hue: 45 },
        { id: 'w', label: 'Weaker', hue: 350 },
      ]}
      items={[
        { text: 'Oral syringes that cannot connect to IV lines.', bucket: 's', why: 'A forcing function makes the error physically impossible.' },
        { text: 'Annual in-service training on high-alert drugs.', bucket: 'w', why: 'Training alone depends on memory and fades.' },
        { text: 'An independent double check before insulin infusions.', bucket: 'w', why: 'Double checks are on the weaker list in RCA²: people tend to trust the first checker.' },
        { text: 'A checklist for central line insertion.', bucket: 'i', why: 'Checklists and cognitive aids are intermediate.' },
        { text: 'Removing concentrated potassium chloride from ward stock.', bucket: 's', why: 'Simplifying and standardizing the process removes the hazard.' },
        { text: 'A new policy memo reminding staff to verify allergies.', bucket: 'w', why: 'New policies and warnings are weaker actions.' },
        { text: 'Standard SBAR handoff tool across all units.', bucket: 'i', why: 'Standardized communication tools are intermediate.' },
        { text: 'Leadership funds and visibly tracks the fix each month.', bucket: 's', why: 'Tangible leadership involvement is on the stronger list.' },
        { text: 'Separating look-alike vials on different shelves.', bucket: 'i', why: 'Eliminating look-alikes and sound-alikes is intermediate.' },
      ]}
    />
  );
}

/* ───────────────────────── Just culture */
export function JustCulture() {
  return (
    <Sorter
      id="justculture" title="Console, coach or discipline?" sub="Judge the behavior, not the outcome." src={['ismp-just']}
      buckets={[
        { id: 'e', label: 'Human error → console', hue: 200, hint: 'slip, lapse, mistake' },
        { id: 'r', label: 'At-risk → coach', hue: 45, hint: 'drift; risk not seen' },
        { id: 'k', label: 'Reckless → discipline', hue: 350, hint: 'conscious disregard' },
      ]}
      items={[
        { text: 'A nurse picks up the wrong of two identical-looking vials stored side by side. The patient is unharmed.', bucket: 'e', why: 'An inadvertent slip. Console the person and fix the storage.' },
        { text: 'A resident skips the barcode scan because the scanner is slow and “everyone does it.”', bucket: 'r', why: 'Drift: a shortcut has become normal and the risk is no longer seen. Coach, and fix the slow scanner.' },
        { text: 'A surgeon refuses the time-out, saying it wastes time. The operation goes well.', bucket: 'k', why: 'Conscious disregard of a substantial, unjustifiable risk. Discipline is warranted even without harm.' },
        { text: 'A tired pharmacist misreads a decimal on a handwritten order; the patient is harmed.', bucket: 'e', why: 'A serious outcome does not change the behavior: it was an error. Console, and remove handwritten orders.' },
        { text: 'A nurse skips asking for a second identifier because they have cared for this patient all week.', bucket: 'r', why: 'At-risk behavior: familiarity makes the step feel unnecessary. Coach, and make the check easy to do.' },
        { text: 'A clinician comes to work intoxicated.', bucket: 'k', why: 'Conscious disregard of obvious risk.' },
      ]}
    />
  );
}

/* ───────────────────────── Run chart rules */
function analyze(data: number[]) {
  const sorted = [...data].sort((a, b) => a - b);
  const med = sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
  const shift = new Set<number>();
  let run: number[] = [], side = 0;
  data.forEach((v, i) => {
    if (v === med) { if (run.length) run.push(i); return; }
    const s = v > med ? 1 : -1;
    if (s !== side) { if (run.filter((k) => data[k] !== med).length >= 6) run.forEach((k) => shift.add(k)); run = [i]; side = s; } else run.push(i);
  });
  if (run.filter((k) => data[k] !== med).length >= 6) run.forEach((k) => shift.add(k));
  const trend = new Set<number>();
  let tr: number[] = [0], dir = 0;
  for (let i = 1; i < data.length; i++) {
    const d = Math.sign(data[i] - data[i - 1]);
    if (d === 0) continue; // repeated values neither add nor break
    if (d === dir) tr.push(i);
    else { if (tr.length >= 5) tr.forEach((k) => trend.add(k)); tr = [i - 1, i]; dir = d; }
  }
  if (tr.length >= 5) tr.forEach((k) => trend.add(k));
  return { med, shift, trend };
}
export function RunChart() {
  const [scenario, setScenario] = useState<'noise' | 'shift' | 'trend'>('shift');
  const [seed, setSeed] = useState(2);
  const data = useMemo(() => {
    const r = rng(seed * 101 + scenario.length);
    return Array.from({ length: 24 }, (_, i) => {
      const base = 62 + 6 * gauss(r);
      if (scenario === 'shift') return Math.round(i >= 12 ? base + 14 : base);
      if (scenario === 'trend') return Math.round(i >= 14 && i <= 19 ? 58 + (i - 14) * 6 + r() : base);
      return Math.round(base);
    });
  }, [scenario, seed]);
  const { med, shift, trend } = analyze(data);
  const W = 480, H = 170, lo = 40, hi = 100;
  const X = (i: number) => 20 + i * ((W - 30) / 23);
  const Y = (v: number) => H - 20 - ((v - lo) / (hi - lo)) * (H - 30);
  return (
    <Frame id="runchart" title="Is it real improvement or noise?" sub="Sepsis antibiotics within 1 hour, % of patients per week. Change made at week 12." src={['ihi-run']}>
      <div className="flex flex-wrap items-center gap-2">
        <Segmented value={scenario} onChange={setScenario} options={[{ v: 'noise', l: 'No real change' }, { v: 'shift', l: 'Real shift' }, { v: 'trend', l: 'Trend' }]} />
        <Button variant="outline" onClick={() => setSeed(seed + 1)}>New data</Button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label="Run chart">
        <line x1={X(12) - 6} x2={X(12) - 6} y1={6} y2={H - 20} stroke="currentColor" strokeOpacity={0.25} strokeDasharray="2 3" />
        <text x={X(12) - 2} y={14} fontSize={9} fill="currentColor" opacity={0.6}>change</text>
        <line x1={X(0)} x2={X(23)} y1={Y(med)} y2={Y(med)} stroke="hsl(35 90% 50%)" strokeDasharray="5 3" />
        <text x={X(23)} y={Y(med) - 4} fontSize={9} textAnchor="end" fill="hsl(35 90% 45%)">median {num(med, 1)}</text>
        <polyline points={data.map((v, i) => `${X(i)},${Y(v)}`).join(' ')} fill="none" stroke="currentColor" strokeOpacity={0.5} />
        {data.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r={shift.has(i) || trend.has(i) ? 5 : 3.5} fill={shift.has(i) ? 'hsl(152 60% 40%)' : trend.has(i) ? 'hsl(270 60% 55%)' : 'hsl(215 20% 55%)'} />)}
      </svg>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Verdict tone={shift.size ? 'ok' : 'info'} title={shift.size ? 'Shift found (green)' : 'No shift'}>Six or more consecutive points on one side of the median. Points on the median are skipped.</Verdict>
        <Verdict tone={trend.size ? 'ok' : 'info'} title={trend.size ? 'Trend found (purple)' : 'No trend'}>Five or more consecutive points all going up or all going down. Repeated values are skipped.</Verdict>
      </div>
    </Frame>
  );
}
