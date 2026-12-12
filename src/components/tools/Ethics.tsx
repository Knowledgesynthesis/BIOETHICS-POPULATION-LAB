import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { Slider, Segmented, Toggle, Verdict } from '@/components/ui/Controls';
import { Button } from '@/components/ui/Button';
import { Cite } from '@/components/ui/Cite';
import { cn } from '@/lib/utils';
import { Frame } from './Frame';
import { Sorter, Tree, type TreeNode } from './Kit';

const Varies = () => <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-300"><MapPin className="h-3 w-3" /> Varies by state</span>;

/* ───────────────────────── Capacity */
const ABILITIES = [
  ['choice', 'Communicates a choice', 'States a decision and holds it long enough to act on.'],
  ['understand', 'Understands', 'Can paraphrase the condition, the options, their risks and benefits.'],
  ['appreciate', 'Appreciates', 'Accepts that the facts apply to them (“yes, I have an infection and could die”).'],
  ['reason', 'Reasons', 'Compares options and explains the choice in terms of their own values.'],
] as const;
export function Capacity() {
  const [ok, setOk] = useState<Record<string, boolean>>({ choice: true, understand: true, appreciate: false, reason: true });
  const [stakes, setStakes] = useState<'low' | 'high'>('high');
  const [refuses, setRefuses] = useState(true);
  const all = ABILITIES.every(([k]) => ok[k]);
  return (
    <Frame id="capacity" title="Does this patient have capacity for this decision?" sub="A 68-year-old with a gangrenous foot declines amputation. Mark what you found on examination." src={['appelbaum-2007']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          {ABILITIES.map(([k, l, h]) => <Toggle key={k} label={l} hint={h} on={!!ok[k]} onChange={(v) => setOk({ ...ok, [k]: v })} />)}
        </div>
        <div className="space-y-3">
          <Segmented label="Stakes of the choice" value={stakes} onChange={setStakes} options={[{ v: 'low', l: 'Low risk' }, { v: 'high', l: 'Life or limb' }]} />
          <Toggle label="Patient refuses what you recommend" on={refuses} onChange={setRefuses} />
          <Verdict tone={all ? 'ok' : 'stop'} title={all ? 'Has capacity for this decision' : 'Lacks capacity for this decision, as assessed now'}>
            {all
              ? `Respect the choice${refuses ? ', even though it is a refusal' : ''}. Document the four abilities, the information given and the patient’s reasons.`
              : `Missing: ${ABILITIES.filter(([k]) => !ok[k]).map(([, l]) => l.toLowerCase()).join(', ')}. Treat reversible causes (delirium, pain, hypoxia) and reassess; meanwhile a surrogate decides using the patient’s known wishes.`}
            {stakes === 'high' && ' High stakes call for a more careful assessment and clearer evidence of each ability, not a different set of abilities.'}
          </Verdict>
          <p className="text-xs text-muted-foreground">Capacity is decision-specific and can change hour to hour. A diagnosis (dementia, schizophrenia) does not remove it, and disagreement with the doctor is not evidence of incapacity. Competence is a legal finding by a court.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Surrogate */
export function Surrogate() {
  const [capable, setCapable] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [agent, setAgent] = useState(false);
  const [guardian, setGuardian] = useState(false);
  const [spouse, setSpouse] = useState(true);
  const [kids, setKids] = useState(true);
  const [parents, setParents] = useState(false);
  const [siblings, setSiblings] = useState(false);
  const [wishes, setWishes] = useState(true);
  let who = '', how = '', tone: 'ok' | 'warn' | 'info' = 'ok';
  if (capable) { who = 'The patient'; how = 'A capable adult decides, even if family disagrees.'; }
  else if (emergency) { who = 'Treat under the emergency exception'; how = 'Give needed treatment unless you know of a valid refusal; involve a surrogate as soon as possible.'; tone = 'info'; }
  else if (agent) { who = 'The health care agent named in a power of attorney'; how = 'The patient chose this person; most states rank the agent first.'; }
  else if (guardian) { who = 'The court-appointed guardian, within the powers the court gave'; how = 'How a guardian ranks against an agent depends on state law and the court order.'; tone = 'warn'; }
  else if (spouse) { who = 'Spouse (or domestic partner where the statute lists one)'; how = 'Typical first rung of the state default list.'; }
  else if (kids) { who = 'Adult children'; how = 'If several, states differ: some take majority, some need consensus.'; tone = 'warn'; }
  else if (parents) { who = 'Parents'; how = 'Typical next rung.'; }
  else if (siblings) { who = 'Adult siblings'; how = 'Typical next rung; some states then allow a close friend.'; }
  else { who = 'No one on the list'; how = 'Follow your state’s process: some let a physician with an ethics committee decide, others require a court-appointed guardian.'; tone = 'warn'; }
  const standard = capable ? '' : wishes ? 'Substituted judgment: decide as the patient would have, from their stated wishes and values.' : 'Best interests: no reliable knowledge of wishes, so weigh benefits and burdens for this patient.';
  return (
    <Frame id="surrogate" title="Who decides when the patient can’t?" sub="Turn people on and off. The order below is a typical state list; your state’s statute governs." src={['demartino-2017', 'ama-212']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-2">
          <Toggle label="Patient has capacity" on={capable} onChange={setCapable} />
          <Toggle label="True emergency" on={emergency} onChange={setEmergency} />
          <Toggle label="Named agent (POA)" on={agent} onChange={setAgent} />
          <Toggle label="Court guardian" on={guardian} onChange={setGuardian} />
          <Toggle label="Spouse" on={spouse} onChange={setSpouse} />
          <Toggle label="Adult children" on={kids} onChange={setKids} />
          <Toggle label="Parents" on={parents} onChange={setParents} />
          <Toggle label="Adult siblings" on={siblings} onChange={setSiblings} />
          <div className="col-span-2"><Toggle label="Patient’s wishes are known" on={wishes} onChange={setWishes} /></div>
        </div>
        <div className="space-y-2">
          <Verdict tone={tone} title={who}>{how}</Verdict>
          {standard && <Verdict tone="info" title="How they decide">{standard}</Verdict>}
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><Varies /> In a 2017 survey 41 of 51 jurisdictions had a default-surrogate statute; their lists and tie-break rules differ.</div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── Minors */
const MINORS: Record<string, TreeNode> = {
  start: {
    q: 'Is this an emergency where delay would harm the minor?',
    options: [
      { label: 'Yes', result: { tone: 'ok', title: 'Treat', body: 'Emergency care does not wait for a parent. Contact the parent as soon as practical.', src: ['canterbury'] } },
      { label: 'No', next: 'eman' },
    ],
  },
  eman: {
    q: 'Is the minor emancipated (married, military, court order, or as state law defines)?',
    options: [
      { label: 'Yes', result: { tone: 'ok', title: 'The minor consents as an adult', body: 'Emancipation criteria are set by each state.', src: ['guttmacher-minors'] } },
      { label: 'No', next: 'svc' },
    ],
  },
  svc: {
    q: 'What care is it?',
    options: [
      { label: 'STI testing or treatment', result: { tone: 'ok', title: 'Minor may consent in every state and DC', body: 'Some states set a minimum age. In some states the physician may, but need not, tell the parents.', src: ['guttmacher-minors'] } },
      { label: 'Contraception', result: { tone: 'warn', title: 'Usually yes, but it varies', body: 'Many states explicitly allow all minors (or those above an age) to consent; others allow only certain groups; none requires parental consent. Title X clinics have their own rules.', src: ['guttmacher-minors'] } },
      { label: 'Prenatal care', result: { tone: 'warn', title: 'Usually yes, but it varies', body: 'Most states let minors consent; a few limit it to mature minors and some have no policy.', src: ['guttmacher-minors'] } },
      { label: 'Abortion', result: { tone: 'stop', title: 'Depends heavily on the state', body: 'Many states require parental consent or notice with a judicial bypass, and many now ban abortion regardless of age. Check current state law.', src: ['guttmacher-minors'] } },
      { label: 'Outpatient mental health or substance use', result: { tone: 'warn', title: 'Often yes, with state age limits', body: 'Many states allow minors to consent above a set age. Federal Part 2 rules add confidentiality for substance use programs.', src: ['guttmacher-minors', 'part2-2024'] } },
      { label: 'Elective surgery or routine care', result: { tone: 'info', title: 'Parent or guardian consents; get the minor’s assent', body: 'Some states recognize mature minors for some decisions. Involve the adolescent in proportion to maturity.', src: ['aap-religion'] } },
    ],
  },
};
export function Minors() {
  return (
    <div className="space-y-2">
      <Tree id="minors" title="Can this minor consent alone?" sub="When the minor can lawfully consent, HIPAA usually treats them as the one who controls the record; state law decides what parents may see." src={['hipaa-502']} start="start" nodes={MINORS} />
      <div className="flex items-center gap-2 text-xs text-muted-foreground"><Varies /> Counts come from Guttmacher’s state overview and change often.</div>
    </div>
  );
}

/* ───────────────────────── May I disclose? */
const DISCLOSE: Record<string, TreeNode> = {
  start: {
    q: 'Who is asking for the information?',
    options: [
      { label: 'Another clinician treating the patient', result: { tone: 'ok', title: 'Yes, for treatment', body: 'No authorization needed. Minimum necessary does not apply to disclosures to a provider for treatment.', src: ['hipaa-502'] } },
      { label: 'Family or a friend', next: 'family' },
      { label: 'The patient', result: { tone: 'ok', title: 'Yes: right of access', body: 'Act within 30 days now (one 30-day extension). From July 19, 2027: 15 days, one 30-day extension, free inspection. Psychotherapy notes are excluded.', src: ['hipaa-524', 'hipaa-2026'] } },
      { label: 'Health department', result: { tone: 'ok', title: 'Yes: public health', body: 'Reporting notifiable diseases, births, deaths, adverse events and similar is permitted without authorization, and state law often requires it.', src: ['hipaa-512'] } },
      { label: 'Police', next: 'police' },
      { label: 'A lawyer with a subpoena', result: { tone: 'warn', title: 'Only with assurances', body: 'A subpoena without a court order needs satisfactory assurance that the patient was notified or that a qualified protective order was sought. A court order allows exactly what it orders.', src: ['hipaa-512'] } },
      { label: 'Employer or school', result: { tone: 'stop', title: 'No, not without authorization', body: 'Except narrow cases (workers’ compensation, required immunization records to a school with agreement).', src: ['hipaa-508', 'hipaa-512'] } },
      { label: 'Someone the patient threatened', result: { tone: 'warn', title: 'Permitted if the threat is serious and imminent', body: 'HIPAA allows a good-faith disclosure to someone able to prevent or lessen the threat, including the target. Whether you must warn or protect is state law.', src: ['hipaa-512', 'tarasoff', 'ncsl-duty'] } },
      { label: 'A researcher', result: { tone: 'warn', title: 'Authorization, a waiver, or de-identified data', body: 'An IRB or privacy board can waive authorization; a limited data set needs a data use agreement; de-identified data are not PHI.', src: ['hipaa-512', 'hipaa-514'] } },
    ],
  },
  family: {
    q: 'Is the patient present and able to decide?',
    options: [
      { label: 'Yes', result: { tone: 'ok', title: 'Ask, or let them object', body: 'Share what is relevant to the person’s involvement if the patient agrees, does not object when given the chance, or you reasonably infer no objection (they brought the person into the room).', src: ['hipaa-510'] } },
      { label: 'No: absent, unconscious or an emergency', result: { tone: 'ok', title: 'Use professional judgment', body: 'Share what is in the patient’s best interest and relevant to the person’s involvement. No written authorization is needed.', src: ['hipaa-510'] } },
      { label: 'Present but says “don’t tell them”', result: { tone: 'stop', title: 'Respect the objection', body: 'A capable patient’s objection controls, unless another permission applies (for example, a serious and imminent threat).', src: ['hipaa-510'] } },
    ],
  },
  police: {
    q: 'What do they want?',
    options: [
      { label: 'Records, with a court order or warrant', result: { tone: 'ok', title: 'Yes, as the order specifies', body: 'Disclose what the order covers.', src: ['hipaa-512'] } },
      { label: 'Help identifying a suspect or missing person', result: { tone: 'warn', title: 'Limited information only', body: 'Name, address, birth date, blood type, injury type, treatment date and similar descriptors; not DNA or dental records.', src: ['hipaa-512'] } },
      { label: 'A report required by state law (gunshot wounds, abuse)', result: { tone: 'ok', title: 'Yes: required by law', body: 'Disclose what the law requires.', src: ['hipaa-512'] } },
      { label: 'Casual questions about a patient', result: { tone: 'stop', title: 'No', body: 'Without a legal process, a legal requirement or another exception, decline.', src: ['hipaa-512'] } },
    ],
  },
};
export function Disclose() {
  return <Tree id="disclose" title="May I disclose this?" sub="HIPAA Privacy Rule. State law may be stricter, especially for mental health, HIV and substance use." src={['hipaa-510', 'hipaa-512']} start="start" nodes={DISCLOSE} />;
}

/* ───────────────────────── Safe Harbor de-identification */
const FIELDS: { label: string; value: string; remove: boolean; why: string }[] = [
  { label: 'Name', value: 'Maria Lopez', remove: true, why: 'Names are identifier 1.' },
  { label: 'Age', value: '47', remove: false, why: 'Ages are allowed up to 89.' },
  { label: 'Age (second patient)', value: '93', remove: true, why: 'Ages over 89 must be grouped as 90 or older.' },
  { label: 'Admission date', value: '2026-03-14', remove: true, why: 'All date elements except the year must go.' },
  { label: 'Admission year', value: '2026', remove: false, why: 'The year alone may stay.' },
  { label: 'State', value: 'Ohio', remove: false, why: 'Geography at the state level may stay.' },
  { label: 'City', value: 'Dayton', remove: true, why: 'Any subdivision smaller than a state must go.' },
  { label: 'First 3 ZIP digits', value: '454', remove: false, why: 'Allowed if the 3-digit area has more than 20,000 people; otherwise use 000.' },
  { label: 'Diagnosis', value: 'Type 2 diabetes', remove: false, why: 'Clinical content is what researchers need; it is not one of the 18.' },
  { label: 'HbA1c', value: '8.1%', remove: false, why: 'Lab values are not identifiers.' },
  { label: 'Medical record number', value: 'MRN 0049213', remove: true, why: 'Record numbers are identifiers.' },
  { label: 'Email', value: 'mlopez@…', remove: true, why: 'Email addresses are identifiers.' },
  { label: 'Pacemaker serial number', value: 'SN 77A-2210', remove: true, why: 'Device identifiers and serial numbers are on the list.' },
  { label: 'Full-face photo', value: 'wound_photo_face.jpg', remove: true, why: 'Full-face photos and comparable images must go.' },
  { label: 'Sex', value: 'Female', remove: false, why: 'Not on the list.' },
  { label: 'IP address of patient portal login', value: '73.12.x.x', remove: true, why: 'IP addresses and URLs are identifiers.' },
];
export function Deid() {
  const [marks, setMarks] = useState<Record<number, boolean>>({});
  const [checked, setChecked] = useState(false);
  const right = FIELDS.filter((f, i) => !!marks[i] === f.remove).length;
  return (
    <Frame id="deid" title="De-identify this record (Safe Harbor)" sub="Tap every field that must be removed, then check. You also need no actual knowledge that what remains could identify the person." src={['hipaa-514']}>
      <div className="grid gap-2 sm:grid-cols-2">
        {FIELDS.map((f, i) => {
          const on = !!marks[i];
          const ok = checked && on === f.remove;
          const bad = checked && on !== f.remove;
          return (
            <button key={f.label} type="button" onClick={() => { setMarks({ ...marks, [i]: !on }); setChecked(false); }} aria-pressed={on}
              className={cn('rounded-xl border p-2 text-left text-sm transition', on && 'bg-rose-500/10 line-through decoration-rose-500', ok && 'ring-2 ring-emerald-500', bad && 'ring-2 ring-rose-500')}>
              <span className="text-xs text-muted-foreground">{f.label}</span>
              <span className="block font-medium">{f.value}</span>
              {checked && <span className="block text-xs text-muted-foreground no-underline">{f.why}</span>}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button onClick={() => setChecked(true)}>Check</Button>
        <Button variant="outline" onClick={() => { setMarks({}); setChecked(false); }}>Reset</Button>
        {checked && <span className="text-sm font-semibold">{right} / {FIELDS.length} right</span>}
      </div>
    </Frame>
  );
}

/* ───────────────────────── Breach notification */
export function Breach() {
  const [n, setN] = useState(1200);
  const [maxState, setMaxState] = useState(800);
  const [encrypted, setEncrypted] = useState(false);
  const [lowProb, setLowProb] = useState(false);
  const inState = Math.min(maxState, n);
  const isBreach = !encrypted && !lowProb;
  return (
    <Frame id="breach" title="A laptop with patient data is stolen" sub="What notices are due?" src={['hipaa-breach']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Slider label="People affected" value={n} min={1} max={5000} onChange={(v) => { setN(v); if (maxState > v) setMaxState(v); }} />
          <Slider label="Largest number living in one state" value={inState} min={1} max={n} onChange={setMaxState} />
          <Toggle label="Disk encrypted to HHS guidance" hint="Secured PHI is outside the breach rule" on={encrypted} onChange={setEncrypted} />
          <Toggle label="4-factor risk assessment shows low probability of compromise" on={lowProb} onChange={setLowProb} />
        </div>
        <div className="space-y-2">
          {!isBreach ? (
            <Verdict tone="ok" title="No notification required">{encrypted ? 'Encrypted data are not “unsecured PHI”.' : 'Document the assessment of the four factors: what data, who got it, whether it was viewed, how far the risk was mitigated.'}</Verdict>
          ) : (
            <>
              <Verdict tone="warn" title="Individuals: within 60 days">Without unreasonable delay and no later than 60 calendar days after discovery.</Verdict>
              <Verdict tone={inState > 500 ? 'warn' : 'info'} title={inState > 500 ? 'Media: yes' : 'Media: not required'}>{inState > 500 ? `${inState} residents of one state exceeds 500.` : 'Required only when more than 500 residents of a state or jurisdiction are affected.'}</Verdict>
              <Verdict tone="warn" title={n >= 500 ? 'HHS: at the same time as individuals' : 'HHS: annual log'}>{n >= 500 ? '500 or more affected.' : 'Fewer than 500: report within 60 days after the end of the calendar year.'}</Verdict>
            </>
          )}
          <p className="text-xs text-muted-foreground">An impermissible use or disclosure is presumed to be a breach unless the risk assessment shows a low probability that the data were compromised.</p>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── End-of-life spectrum */
const EOL: { name: string; legal: 'yes' | 'some' | 'no'; who: string; intent: string; detail: string; src: string[] }[] = [
  { name: 'Refusing treatment', legal: 'yes', who: 'Patient', intent: 'Avoid a burdensome treatment', detail: 'A capable adult may refuse any treatment, including dialysis, ventilation and artificial nutrition (Cruzan assumed this right).', src: ['cruzan', 'schloendorff'] },
  { name: 'Withholding or withdrawing life support', legal: 'yes', who: 'Clinician, at patient or surrogate request', intent: 'Stop a treatment that no longer serves the patient', detail: 'Ethically equivalent (AMA 5.3). Death follows from the disease. Surrogates may decide using the patient’s wishes; some states demand clear evidence.', src: ['ama-53', 'quinlan', 'cruzan'] },
  { name: 'Symptom relief that may shorten life', legal: 'yes', who: 'Clinician', intent: 'Relieve suffering', detail: 'Opioids for pain or breathlessness, titrated to effect. The principle of double effect separates foreseen from intended death.', src: ['vacco'] },
  { name: 'Palliative sedation', legal: 'yes', who: 'Clinician', intent: 'Relieve refractory symptoms near death', detail: 'Sedation to unconsciousness is a last resort for symptoms nothing else controls; never to cause death (AMA 5.6).', src: ['ama-56'] },
  { name: 'Medical aid in dying', legal: 'some', who: 'Patient self-administers a prescribed drug', intent: 'End life', detail: 'Legal in 13 states and DC. Terminal illness with ≤6 months, capable adult, voluntary request, self-administration. AMA 5.7 opposes; no constitutional right (Glucksberg).', src: ['maid-states', 'ama-57', 'glucksberg'] },
  { name: 'Euthanasia', legal: 'no', who: 'Clinician administers', intent: 'End life', detail: 'Illegal in every US state. Legal in some other countries (for example Canada, the Netherlands, Belgium).', src: ['glucksberg'] },
];
export function EolSpectrum() {
  const [i, setI] = useState(1);
  const e = EOL[i];
  const col = { yes: 'hsl(152 55% 42%)', some: 'hsl(40 90% 50%)', no: 'hsl(350 70% 55%)' };
  return (
    <Frame id="eolspectrum" title="The end-of-life spectrum" sub="Tap each step. Who acts and what is intended is what changes the ethics and the law.">
      <div className="flex gap-1">
        {EOL.map((x, k) => (
          <button key={x.name} type="button" onClick={() => setI(k)} aria-pressed={i === k} className={cn('flex-1 rounded-lg px-1 py-2 text-[11px] font-semibold leading-tight text-white transition sm:text-xs', i === k ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background' : 'opacity-80 hover:opacity-100')} style={{ background: col[x.legal] }}>{x.name}</button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-muted-foreground"><span>Letting die</span><span>Making die</span></div>
      <div className="fade-in mt-3 rounded-xl border p-3" key={i}>
        <div className="flex flex-wrap items-center gap-2"><span className="font-semibold">{e.name}</span><span className="rounded-full px-2 py-0.5 text-[11px] font-semibold text-white" style={{ background: col[e.legal] }}>{e.legal === 'yes' ? 'Legal in all states' : e.legal === 'some' ? 'Legal in some states' : 'Illegal in all states'}</span></div>
        <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2"><div><span className="text-muted-foreground">Who acts:</span> {e.who}</div><div><span className="text-muted-foreground">Intent:</span> {e.intent}</div></div>
        <p className="mt-2 text-sm">{e.detail}</p>
        <Cite ids={e.src} className="mt-2" />
      </div>
    </Frame>
  );
}

/* ───────────────────────── MAID tile map */
const TILES: [string, number, number][] = [
  ['AK', 0, 0], ['ME', 11, 0], ['VT', 10, 1], ['NH', 11, 1], ['WA', 1, 2], ['ID', 2, 2], ['MT', 3, 2], ['ND', 4, 2], ['MN', 5, 2], ['IL', 6, 2], ['WI', 7, 2], ['MI', 8, 2], ['NY', 9, 2], ['RI', 10, 2], ['MA', 11, 2],
  ['OR', 1, 3], ['NV', 2, 3], ['WY', 3, 3], ['SD', 4, 3], ['IA', 5, 3], ['IN', 6, 3], ['OH', 7, 3], ['PA', 8, 3], ['NJ', 9, 3], ['CT', 10, 3],
  ['CA', 1, 4], ['UT', 2, 4], ['CO', 3, 4], ['NE', 4, 4], ['MO', 5, 4], ['KY', 6, 4], ['WV', 7, 4], ['VA', 8, 4], ['MD', 9, 4], ['DE', 10, 4],
  ['AZ', 2, 5], ['NM', 3, 5], ['KS', 4, 5], ['AR', 5, 5], ['TN', 6, 5], ['NC', 7, 5], ['SC', 8, 5], ['DC', 9, 5],
  ['OK', 4, 6], ['LA', 5, 6], ['MS', 6, 6], ['AL', 7, 6], ['GA', 8, 6], ['HI', 0, 7], ['TX', 4, 7], ['FL', 9, 7],
];
const MAID: Record<string, string> = {
  OR: 'Oregon: 1997 (voted 1994)', WA: 'Washington: 2009 (voted 2008)', MT: 'Montana: 2009 court ruling (Baxter), no statute', VT: 'Vermont: 2013', CA: 'California: 2016', CO: 'Colorado: 2016',
  DC: 'District of Columbia: 2017', HI: 'Hawaii: 2019', NJ: 'New Jersey: 2019', ME: 'Maine: 2019', NM: 'New Mexico: 2021', DE: 'Delaware: in effect Jan 1, 2026', NY: 'New York: in effect Aug 5, 2026', IL: 'Illinois: in effect Sept 12, 2026',
};
export function Maid() {
  const [sel, setSel] = useState('NY');
  return (
    <Frame id="maid" title="Where medical aid in dying is legal (December 2026)" sub="13 states and DC. Tap a state." src={['maid-states']}>
      <svg viewBox="0 0 480 330" className="w-full max-w-xl" role="img" aria-label="US tile map of medical aid in dying laws">
        {TILES.map(([s, x, y]) => {
          const on = !!MAID[s];
          const recent = ['DE', 'NY', 'IL'].includes(s);
          return (
            <g key={s} onClick={() => setSel(s)} className="cursor-pointer" role="button" aria-label={`${s}${on ? ', legal' : ''}`}>
              <rect x={x * 40 + 2} y={y * 40 + 2} width={36} height={36} rx={6} fill={on ? (recent ? 'hsl(265 60% 55%)' : 'hsl(200 70% 45%)') : 'hsl(var(--muted))'} stroke={sel === s ? 'currentColor' : 'none'} strokeWidth={2} />
              <text x={x * 40 + 20} y={y * 40 + 25} textAnchor="middle" fontSize={12} fontWeight={600} fill={on ? 'white' : 'currentColor'} opacity={on ? 1 : 0.6}>{s}</text>
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex flex-wrap gap-3 text-xs"><span className="flex items-center gap-1"><span className="h-3 w-3 rounded" style={{ background: 'hsl(200 70% 45%)' }} />Legal before 2026</span><span className="flex items-center gap-1"><span className="h-3 w-3 rounded" style={{ background: 'hsl(265 60% 55%)' }} />New in 2026</span></div>
      <p className="mt-2 text-sm font-medium">{MAID[sel] ?? `${sel}: not legal`}</p>
      <p className="text-xs text-muted-foreground">Usual safeguards: adult, terminal illness expected to cause death within 6 months, decision-making capacity, voluntary repeated request, self-administration. Residency rules and waiting periods differ by state.</p>
    </Frame>
  );
}

/* ───────────────────────── Research ethics timeline */
const EVENTS: { year: string; name: string; text: string; lesson: string; src: string[] }[] = [
  { year: '1932–72', name: 'Tuskegee syphilis study', text: '600 Black men, 399 with syphilis, followed without consent; penicillin was standard by 1943 but withheld.', lesson: 'Justice and informed consent; led to the National Research Act and Belmont.', src: ['cdc-tuskegee'] },
  { year: '1947', name: 'Nuremberg Code', text: 'Written after the trials of Nazi physicians. “The voluntary consent of the human subject is absolutely essential.”', lesson: 'Consent and the right to stop.', src: ['nuremberg'] },
  { year: '1955–early 1970s', name: 'Willowbrook hepatitis studies', text: 'Children with intellectual disability were deliberately infected with hepatitis; admission pressure shaped parental “consent”.', lesson: 'Extra protection for children and coercion in consent.', src: ['willowbrook'] },
  { year: '1964', name: 'Declaration of Helsinki', text: 'The World Medical Association’s code for physician-researchers; revised many times, most recently October 2024.', lesson: 'Independent ethics review; placebo limits; post-trial access.', src: ['helsinki-2024'] },
  { year: '1979', name: 'Belmont Report', text: 'Respect for persons, beneficence, justice, applied as consent, risk-benefit assessment and fair selection.', lesson: 'The ethical base of US regulations.', src: ['belmont'] },
  { year: '1991', name: 'Common Rule', text: 'Federal agencies adopt one set of human-subjects regulations (45 CFR 46 Subpart A).', lesson: 'IRBs and consent elements become law for federally funded research.', src: ['common-rule'] },
  { year: '1999', name: 'Jesse Gelsinger', text: 'An 18-year-old died in a gene-therapy trial. Problems included eligibility, incomplete consent, unreported adverse events and investigator financial conflicts.', lesson: 'Conflict-of-interest disclosure and adverse-event reporting.', src: ['gelsinger'] },
  { year: '2019', name: 'Revised Common Rule', text: 'Key information first in consent, broad consent, new exemptions, less continuing review; single IRB from 2020.', lesson: 'Consent that people can actually read.', src: ['common-rule', 'ohrp-2018'] },
  { year: '2025', name: 'ICH E6(R3)', text: 'Updated Good Clinical Practice, risk-based and proportionate; FDA final guidance September 2025.', lesson: 'Quality built into trial design.', src: ['ich-e6r3'] },
];
export function ResearchTimeline() {
  const [i, setI] = useState(0);
  const e = EVENTS[i];
  return (
    <Frame id="timeline" title="Why the rules exist" sub="Each rule answers a failure. Tap an event.">
      <div className="relative flex gap-1 overflow-x-auto pb-2">
        {EVENTS.map((x, k) => (
          <button key={x.name} type="button" onClick={() => setI(k)} aria-pressed={i === k} className={cn('min-w-[6.5rem] shrink-0 rounded-xl border p-2 text-left text-xs transition', i === k ? 'border-primary bg-primary/10' : 'hover:bg-muted')}>
            <span className="block font-bold tabular-nums">{x.year}</span>
            <span className="block leading-tight">{x.name}</span>
          </button>
        ))}
      </div>
      <div key={i} className="fade-in mt-2 rounded-xl border p-3">
        <div className="font-semibold">{e.name} <span className="font-normal text-muted-foreground">({e.year})</span></div>
        <p className="mt-1 text-sm">{e.text}</p>
        <p className="mt-1 text-sm"><span className="font-semibold">What it changed:</span> {e.lesson}</p>
        <Cite ids={e.src} className="mt-2" />
      </div>
    </Frame>
  );
}

/* ───────────────────────── IRB router */
const IRB: Record<string, TreeNode> = {
  start: {
    q: 'Is it research: a systematic investigation designed to develop or contribute to generalizable knowledge?',
    options: [
      { label: 'Yes', next: 'human' },
      { label: 'No: local quality improvement only', result: { tone: 'info', title: 'Not research under the Common Rule', body: 'Institutions usually still review QI projects (often with a QI or IRB determination). If you later plan to publish generalizable findings, ask early.', src: ['common-rule'] } },
    ],
  },
  human: {
    q: 'Does it involve human subjects: a living person you interact or intervene with, or whose identifiable private information or biospecimens you use?',
    options: [
      { label: 'Yes', next: 'risk' },
      { label: 'No: de-identified or publicly available data only', result: { tone: 'info', title: 'Not human subjects research', body: 'The institution, not the investigator, usually makes this determination.', src: ['common-rule'] } },
    ],
  },
  risk: {
    q: 'Is the risk no more than minimal (no greater than daily life or routine exams)?',
    options: [
      { label: 'Yes', next: 'exempt' },
      { label: 'No', result: { tone: 'warn', title: 'Full board review', body: 'Convened IRB with a quorum including a nonscientist; continuing review at least yearly unless the IRB decides otherwise. Children, prisoners and pregnant people bring extra subparts.', src: ['common-rule'] } },
    ],
  },
  exempt: {
    q: 'Does it fit an exempt category?',
    help: 'For example: educational practices; surveys or interviews with adults where answers are not identifiable or not damaging; benign behavioral interventions with adults; secondary use of identifiable data under listed conditions; broad-consent secondary research.',
    options: [
      { label: 'Yes', result: { tone: 'ok', title: 'Exempt (institution confirms)', body: 'Still needs ethical conduct and, for some categories, limited IRB review of privacy protections. Prisoners are excluded from most exemptions; surveys and interviews with children are not exempt.', src: ['common-rule'] } },
      { label: 'No', result: { tone: 'ok', title: 'Expedited review', body: 'Minimal risk and on the federal expedited list: a chair or designee reviews. No continuing review required unless the IRB decides otherwise.', src: ['common-rule'] } },
    ],
  },
};
export function IrbRouter() {
  return <Tree id="irb" title="Which kind of IRB review?" sub="45 CFR 46, as revised in 2018." start="start" nodes={IRB} src={['common-rule']} />;
}

/* ───────────────────────── Research with children */
export function PedsRisk() {
  const [risk, setRisk] = useState<'min' | 'minor' | 'more'>('min');
  const [benefit, setBenefit] = useState(false);
  let cat = '', body = '', parents = 'One parent’s permission may suffice', tone: 'ok' | 'warn' | 'stop' = 'ok';
  if (risk === 'min') { cat = '46.404: minimal risk'; body = 'Approvable with assent and permission.'; }
  else if (benefit) { cat = '46.405: greater than minimal risk, prospect of direct benefit'; body = 'Risk justified by the anticipated benefit; the balance is at least as favorable as alternatives.'; }
  else if (risk === 'minor') { cat = '46.406: minor increase over minimal risk, no direct benefit'; body = 'Only if the experience is commensurate with the child’s situation and the study may yield knowledge of vital importance about the child’s disorder or condition.'; parents = 'Both parents, unless one is deceased, unknown, incompetent, not reasonably available, or only one has legal custody'; tone = 'warn'; }
  else { cat = '46.407: not otherwise approvable'; body = 'Only the HHS Secretary can approve, after expert panel review and public comment.'; parents = 'Both parents (same exceptions)'; tone = 'stop'; }
  return (
    <Frame id="pedsrisk" title="Research with children (Subpart D)" sub="Two questions place a study in one of four categories." src={['common-rule']}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <Segmented label="Risk" value={risk} onChange={setRisk} options={[{ v: 'min', l: 'Minimal' }, { v: 'minor', l: 'Minor increase' }, { v: 'more', l: 'More than that' }]} />
          <Toggle label="Prospect of direct benefit to the child" on={benefit} onChange={setBenefit} />
        </div>
        <div className="space-y-2">
          <Verdict tone={tone} title={cat}>{body}</Verdict>
          <Verdict tone="info" title="Permission">{parents}. Assent from children able to give it must be affirmative: failure to object is not assent.</Verdict>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────────────────── EMTALA */
const EMT: Record<string, TreeNode> = {
  start: {
    q: 'A man with chest pain walks into the parking lot of a Medicare hospital with an ED and asks for help. He has no insurance.',
    options: [
      { label: 'Ask for insurance first', result: { tone: 'stop', title: 'Violation', body: 'The medical screening exam may not be delayed to ask about payment or insurance.', src: ['emtala-489'] } },
      { label: 'Tell him to go to the county hospital', result: { tone: 'stop', title: 'Violation', body: 'Anyone who comes to the ED, or asks for care elsewhere on campus (within 250 yards of the main buildings), must get a screening exam whether or not they can pay.', src: ['emtala-statute', 'emtala-413'] } },
      { label: 'Bring him in for a medical screening exam', next: 'emc' },
    ],
  },
  emc: {
    q: 'The exam shows an acute STEMI. Does the hospital have a cath lab available?',
    options: [
      { label: 'Yes', result: { tone: 'ok', title: 'Stabilize here', body: 'Treat within the hospital’s capability. Admission ends the EMTALA duty for that patient (other rules then apply).', src: ['emtala-statute', 'emtala-489'] } },
      { label: 'No', next: 'transfer' },
    ],
  },
  transfer: {
    q: 'You arrange transfer. Which is required?',
    options: [
      { label: 'All of the following', result: { tone: 'ok', title: 'An appropriate transfer', body: 'Physician certifies that benefits outweigh risks (or the informed patient requests it in writing); treat to minimize risk first; the receiving hospital has space and staff and agrees; send records; use qualified staff and equipment. A hospital with specialized capability must accept if it has capacity.', src: ['emtala-statute', 'emtala-489'] } },
      { label: 'Only that the receiving hospital accepts', result: { tone: 'warn', title: 'Not enough', body: 'Acceptance is one of several conditions; certification, stabilizing treatment, records and appropriate transport are also required.', src: ['emtala-statute'] } },
      { label: 'Nothing: he is uninsured', result: { tone: 'stop', title: 'Violation', body: 'Payment status is irrelevant. Penalties reach $136,886 per violation for larger hospitals and for physicians, plus possible exclusion from Medicare.', src: ['emtala-statute', 'hipaa-penalty-2026'] } },
    ],
  },
};
export function Emtala() {
  return <Tree id="emtala" title="EMTALA: walk the case" sub="Screen, stabilize, or transfer appropriately. In labor, “stable” means after the placenta is delivered." start="start" nodes={EMT} src={['emtala-statute']} />;
}

/* ───────────────────────── Gifts */
export function Gifts() {
  return (
    <Sorter
      id="gifts" title="Accept or decline?" sub="AMA Op. 9.6.2: decline cash and anything with strings; accept only in-kind items of minimal value that benefit patients." src={['ama-962']}
      buckets={[{ id: 'y', label: 'Accept', hue: 152 }, { id: 'n', label: 'Decline', hue: 350 }]}
      items={[
        { text: 'A $100 gift card from a device company “for your time.”', bucket: 'n', why: 'Cash or cash equivalent.' },
        { text: 'An anatomical model of the knee for explaining surgery to patients.', bucket: 'y', why: 'In-kind, modest value, and it benefits patients.' },
        { text: 'A paid weekend at a resort, contingent on attending a product talk.', bucket: 'n', why: 'Strings attached and not of minimal value.' },
        { text: 'Patient education leaflets on inhaler technique.', bucket: 'y', why: 'Minimal value and for patients.' },
        { text: 'A branded pen and notepad.', bucket: 'n', why: 'Minimal value, but it benefits you, not patients; the AMA standard is both.' },
        { text: 'A rep offers to pay for a dinner if you keep prescribing the brand.', bucket: 'n', why: 'An explicit string attached.' },
      ]}
    />
  );
}
