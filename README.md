# BioEthics & Population Lab

An interactive site for mastering the population-health and ethics side of medicine: biostatistics, epidemiology, study design, evidence appraisal, screening, outbreaks, patient safety, consent and capacity, privacy, end of life, research ethics and professional law. You learn by moving sliders, sorting, and walking decisions, then prove it with questions and cases. Every fact links to its primary source.

Live: https://bioethics-population-lab.vercel.app

## What is in it

- **14 topics in 4 pillars** (Numbers; Evidence; Populations and systems; Ethics and law). Each has the ideas to keep, hands-on tools, fact cards with sources, the common traps, a quiz and linked cases.
- **40 interactive tools**, including a 2×2 test lab, Bayes nomogram, ROC cutoff explorer, NNT icon arrays, confidence-interval simulator, power and multiple-testing demos, study-design picker, lead- and length-time bias, forest plot with fixed and random effects, Kaplan–Meier curves, GRADE, herd immunity, epidemic curves, Swiss cheese and action hierarchy, just culture, run charts, capacity and surrogate decision tools, minor consent, a HIPAA “may I disclose?” tree, Safe Harbor de-identification, breach notification, an end-of-life spectrum, a map of aid-in-dying states, an IRB router, Subpart D, EMTALA and gifts.
- **Practice**: 84 questions, 18 multi-step cases and 98 flashcards, with mastery tracked on the device.
- **Formulas**: every formula with a worked example, plus calculators.
- **Sources**: about 120 primary sources, with a list of what could not be confirmed in full text.

## Currency

Checked against eCFR, the Federal Register, court opinions, CDC, USPSTF, Cochrane, reporting-guideline papers, the AMA Code and state-law trackers as of December 2026. Law is US federal unless marked; rules that differ by state are labeled.

## Develop

```bash
npm install
npm run dev      # local server
npm run check    # content integrity: source ids resolve, answers in range, one correct choice per case step, math spot checks
npm run build    # type check, content check, production build
```

Content lives in `src/content`, tools in `src/components/tools`. Stack: Vite, React 18, TypeScript, Tailwind, zustand, installable as a PWA. Deployed on Vercel from `main`.
