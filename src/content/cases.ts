import type { CaseFile } from './types';

// Branching cases. Synthetic patients only. Arithmetic checked with python3 on 2026-12-12.
// Facts come from the verified notes for this app (biostat, law, ethics, safety/public health).

export const CASES: CaseFile[] = [
  // ─────────────────────────────────────────── tests
  {
    id: 'case-tests',
    topic: 'tests',
    title: 'The positive screen at the health fair',
    setting: 'Community health fair follow-up, family medicine clinic, Tuesday morning',
    steps: [
      {
        prompt:
          "A 38-year-old with no symptoms screened positive on a rapid immunoassay for a chronic viral infection at a health fair. In this population the infection has a prevalence of about 1%. Using natural frequencies for 10,000 people, what is the chance this positive is a true positive?",
        data: [
          { label: 'Sensitivity', value: '90%' },
          { label: 'Specificity', value: '95%' },
          { label: 'Prevalence', value: '1%', flag: 'low' },
          { label: 'Of 10,000 people', value: '100 infected, 9,900 not' },
        ],
        choices: [
          {
            text: 'About 95%, the specificity of the test',
            feedback:
              'Specificity is the chance a person without the infection tests negative. It says nothing directly about what a positive result means for this person.',
          },
          {
            text: 'About 90%, the sensitivity of the test',
            feedback:
              'Sensitivity is the share of infected people who test positive. Confusing it with PPV is the classic base-rate error.',
          },
          {
            text: 'About 15%: 90 true positives among 585 positives',
            correct: true,
            feedback:
              '90 of the 100 infected test positive, and 5% of 9,900 (495) uninfected also test positive. PPV = 90 / 585 = 15.4%, so most positives at 1% prevalence are false.',
          },
          {
            text: 'About 50%, since a positive test is a coin flip until confirmed',
            feedback:
              'PPV is not a default 50%. It is calculated from sensitivity, specificity and prevalence, and here it is far lower.',
          },
        ],
      },
      {
        prompt:
          'The same test is used in an infectious disease clinic, where you estimate the pretest probability for a symptomatic patient at 10%. The patient tests positive. Use the likelihood ratio to update.',
        data: [
          { label: 'LR+ = sens / (1 − spec)', value: '0.90 / 0.05 = 18' },
          { label: 'Pretest probability', value: '10% (odds 1:9)' },
        ],
        choices: [
          {
            text: 'About 67%: post-test odds = 0.111 × 18 = 2, which is 2 / 3',
            correct: true,
            feedback:
              'Convert probability to odds (0.10 / 0.90 = 0.111), multiply by LR+ (18) to get odds of 2, then convert back: 2 / (1 + 2) = 66.7%.',
          },
          {
            text: '15%, the same as at the health fair, because the test has not changed',
            feedback:
              'The test characteristics are the same, but predictive values depend on pretest probability. A higher prior gives a higher post-test probability.',
          },
          {
            text: '100%, because 10% × 18 is more than 1',
            feedback:
              'Likelihood ratios multiply odds, not probabilities. Multiplying a probability by an LR can give impossible values above 100%.',
          },
          {
            text: '28%, by adding 18 percentage points to the pretest probability',
            feedback:
              'An LR is a multiplier on the odds, not a number of percentage points to add.',
          },
        ],
      },
      {
        prompt:
          'Another symptomatic patient in the same clinic (pretest 10%) tests negative. How far does the negative result lower the probability?',
        data: [
          { label: 'LR− = (1 − sens) / spec', value: '0.10 / 0.95 = 0.105' },
          { label: 'Pretest odds', value: '0.111' },
        ],
        choices: [
          {
            text: 'To 0%, because a negative test rules the infection out',
            feedback:
              'No test with sensitivity below 100% rules a disease out completely. Some infected people (here 10%) test negative.',
          },
          {
            text: 'To 5%, because the false-positive rate is 5%',
            feedback:
              'The false-positive rate (1 − specificity) applies to positive results in uninfected people. It does not give the post-test probability after a negative result.',
          },
          {
            text: 'It stays 10%; only positive results change probability',
            feedback:
              'Negative results carry information too. LR− below 1 lowers the odds.',
          },
          {
            text: 'To about 1.2%: odds 0.111 × 0.105 = 0.0117',
            correct: true,
            feedback:
              'Post-test odds 0.0117 convert to a probability of about 1.2%. An LR− near 0.1 gives a large drop, which is what you want from a test used to rule out.',
          },
        ],
      },
      {
        prompt:
          'Back to the health-fair patient with a positive screen (PPV about 15%). What is the best next step?',
        choices: [
          {
            text: 'Start treatment now, since a positive screen means infection is likely',
            feedback:
              'At 1% prevalence about 85% of positives are false. Treating on a screen alone exposes most of these patients to needless drugs and labels.',
          },
          {
            text: 'Confirm with a different, highly specific test before diagnosing or treating',
            correct: true,
            feedback:
              'A highly specific confirmatory test rarely calls an uninfected person positive, so a positive confirmatory result raises the probability sharply. Two-step testing is how low-prevalence screening programs control false positives.',
          },
          {
            text: 'Tell the patient there is a 95% chance of infection and recheck in a year',
            feedback:
              'This repeats the specificity-for-PPV error and delays the answer the patient needs.',
          },
          {
            text: 'Reassure the patient that the result is almost certainly false and do nothing',
            feedback:
              'About 15% of positives here are true infections. The right response is confirmation, not dismissal.',
          },
        ],
      },
    ],
    takeaway:
      'PPV falls with prevalence: draw the 2x2 in natural frequencies, or multiply pretest odds by the LR. In low-prevalence screening, confirm positives with a highly specific test before acting.',
    src: ['altman-ppv', 'deeks-lr'],
  },

  // ─────────────────────────────────────────── measures
  {
    id: 'case-measures',
    topic: 'measures',
    title: '"Cuts strokes by 25%"',
    setting: 'Internal medicine clinic, Thursday afternoon',
    steps: [
      {
        prompt:
          'A 66-year-old brings a magazine ad: the new anticoagulant "cuts strokes by 25%." The trial behind it reports 5-year stroke risk of 4% on placebo and 3% on the drug. What does the 25% describe?',
        data: [
          { label: 'Stroke, placebo (5 y)', value: '4.0%' },
          { label: 'Stroke, drug (5 y)', value: '3.0%' },
        ],
        choices: [
          {
            text: 'The absolute risk reduction',
            feedback:
              'The absolute difference is 4% − 3% = 1 percentage point, not 25.',
          },
          {
            text: 'The relative risk reduction: (4 − 3) / 4 = 25%',
            correct: true,
            feedback:
              'RRR divides the absolute difference by the control risk. It sounds large and hides how small the baseline risk is.',
          },
          {
            text: 'The share of patients who avoid a stroke because of the drug',
            feedback:
              'Only about 1 in 100 treated patients avoids a stroke over 5 years. The other 99 would have had the same outcome either way.',
          },
          {
            text: 'The risk ratio',
            feedback:
              'The risk ratio is 3 / 4 = 0.75. The 25% is 1 − RR, the relative reduction.',
          },
        ],
      },
      {
        prompt: 'What are the absolute risk reduction and the number needed to treat over 5 years?',
        choices: [
          {
            text: 'ARR 1 percentage point, NNT 100',
            correct: true,
            feedback:
              'ARR = 4% − 3% = 1%; NNT = 1 / 0.01 = 100. About 100 people take the drug for 5 years to prevent one stroke.',
          },
          {
            text: 'ARR 25%, NNT 4',
            feedback:
              'This treats the relative reduction as absolute. NNT is 1 / ARR, and ARR must be the absolute difference.',
          },
          {
            text: 'ARR 3%, NNT 33',
            feedback:
              'Three percent is the treated-group risk, not the difference between groups.',
          },
          {
            text: 'ARR 0.75, NNT 1.3',
            feedback:
              '0.75 is the risk ratio. It is not a difference and cannot be inverted to give an NNT.',
          },
        ],
      },
      {
        prompt:
          'Major bleeding over 5 years was 1.0% on placebo and 1.5% on the drug. What is the number needed to harm, and how does it compare with the NNT?',
        data: [
          { label: 'Major bleed, placebo', value: '1.0%' },
          { label: 'Major bleed, drug', value: '1.5%', flag: 'high' },
        ],
        choices: [
          {
            text: 'NNH 200: for every 200 treated, one extra major bleed, against one stroke prevented per 100',
            correct: true,
            feedback:
              'Absolute risk increase = 1.5% − 1.0% = 0.5%; NNH = 1 / 0.005 = 200. Per 200 people treated, about 2 strokes are prevented and 1 extra major bleed occurs.',
          },
          {
            text: 'NNH 67, because 1 / 0.015 = 67',
            feedback:
              'NNH uses the absolute increase over placebo, not the total risk on the drug.',
          },
          {
            text: 'Bleeding rose by 50%, so harms outweigh the 25% benefit',
            feedback:
              'Comparing two relative changes hides the baselines. Compare absolute numbers: 1 stroke prevented per 100 versus 1 extra bleed per 200.',
          },
          {
            text: 'NNH cannot be calculated from a trial that reported NNT',
            feedback:
              'NNH comes from the absolute risk increase of any harm, exactly as NNT comes from the ARR of the benefit.',
          },
        ],
      },
      {
        prompt:
          'Her neighbor has atrial fibrillation and prior stroke, with a 5-year stroke risk of 20% without treatment. Assume the same 25% relative reduction. What is the neighbor’s NNT?',
        data: [
          { label: 'Baseline 5-y risk', value: '20%', flag: 'high' },
          { label: 'Relative risk reduction', value: '25%' },
        ],
        choices: [
          {
            text: '100, the same as in the trial',
            feedback:
              'NNT depends on baseline risk. The same relative effect gives a larger absolute benefit when baseline risk is higher.',
          },
          {
            text: '4, because 1 / 0.25 = 4',
            feedback: 'This inverts the RRR. NNT is the inverse of the absolute risk reduction.',
          },
          {
            text: '80, because the neighbor is older',
            feedback: 'Age matters only through the baseline risk you already have. Compute from the numbers.',
          },
          {
            text: '20: treated risk 15%, ARR 5 points, NNT 1 / 0.05',
            correct: true,
            feedback:
              '20% × 0.75 = 15%, so ARR is 5 percentage points and NNT is 20. Higher-risk patients usually get more absolute benefit from the same relative effect.',
          },
        ],
      },
    ],
    takeaway:
      'Translate every relative claim into absolute numbers: ARR = control risk − treated risk, NNT = 1 / ARR (round up), NNH = 1 / absolute risk increase. The same RRR means very different NNTs at different baseline risks.',
    src: ['cdc-ss1978-3'],
  },

  // ─────────────────────────────────────────── inference
  {
    id: 'case-inference',
    topic: 'inference',
    title: 'p = 0.06 at journal club',
    setting: 'Residency journal club, Wednesday noon conference',
    steps: [
      {
        prompt:
          'A trial of a new drug to prevent hospitalization planned 2,000 patients but stopped at 1,300 because of slow enrollment. The abstract says the drug "had no effect." Interpret the primary result.',
        data: [
          { label: 'Control', value: '130 / 650 (20%)' },
          { label: 'Drug', value: '104 / 650 (16%)' },
          { label: 'Risk ratio', value: '0.80 (95% CI 0.63 to 1.01)' },
          { label: 'p', value: '0.06' },
        ],
        choices: [
          {
            text: 'The drug has no effect, since p is above 0.05',
            feedback:
              'A p-value above 0.05 is not evidence of no effect. The ASA warns that conclusions should not rest only on whether p crosses a threshold.',
          },
          {
            text: 'There is a 6% probability that the drug does not work',
            feedback:
              'The p-value is not the probability that a hypothesis is true. It is the probability of data at least this extreme if the null model were true.',
          },
          {
            text: 'The data are compatible with effects from a 37% reduction to a 1% increase; the result is inconclusive, not negative',
            correct: true,
            feedback:
              'The CI spans 0.63 to 1.01, so a large benefit and no effect are both compatible with the data. The point estimate is a 4-percentage-point absolute reduction.',
          },
          {
            text: 'The drug works, since 0.06 is close enough to significant',
            feedback:
              'Rounding toward significance repeats the threshold error in the other direction. The CI includes 1, so no effect remains plausible.',
          },
        ],
      },
      {
        prompt: 'Why does stopping at 1,300 of 2,000 planned patients matter?',
        choices: [
          {
            text: 'It biases the risk ratio toward harm',
            feedback:
              'Smaller sample size mainly widens the confidence interval; it does not by itself push the estimate in one direction.',
          },
          {
            text: 'Lower power: a real effect of the planned size is more likely to be missed, so "not significant" is weak evidence of no effect',
            correct: true,
            feedback:
              'Power rises with sample size. An underpowered trial has a higher type II error rate, so absence of significance is not evidence of absence.',
          },
          {
            text: 'It raises the type I error rate above 5%',
            feedback:
              'Alpha is set by the analysis plan, not by enrollment. A smaller trial loses power (raises beta), not alpha.',
          },
        ],
      },
      {
        prompt:
          'The paper reports 20 prespecified subgroups. One (patients under 50) shows p = 0.03, and the authors call this a key finding. If the drug truly did nothing, how many subgroups would you expect to reach p < 0.05 by chance?',
        data: [
          { label: 'Subgroups tested', value: '20' },
          { label: 'Alpha per test', value: '0.05' },
        ],
        choices: [
          {
            text: 'About 1, and the chance of at least one false positive is about 64%',
            correct: true,
            feedback:
              '20 × 0.05 = 1 expected false positive; 1 − 0.95^20 = 64% chance of at least one. A lone subgroup p of 0.03 among 20 is what chance predicts.',
          },
          {
            text: 'None, because the subgroups were prespecified',
            feedback:
              'Prespecification limits selective reporting but does not stop chance findings when many tests are run.',
          },
          {
            text: 'About 5%, so one hit is very unlikely to be chance',
            feedback:
              'Five percent is the per-test error. Across 20 independent tests the chance of at least one false positive is far higher.',
          },
          {
            text: 'Exactly 3%, the subgroup p-value',
            feedback:
              'A single p-value says nothing about how many false positives to expect across many tests.',
          },
        ],
      },
      {
        prompt: 'Which statement fits the ASA principles on p-values for writing up this trial?',
        choices: [
          {
            text: 'Report the effect size with its confidence interval and all analyses done, and do not decide on p alone',
            correct: true,
            feedback:
              'The ASA says proper inference requires full reporting and transparency, a p-value does not measure the size of an effect, and decisions should not rest only on a threshold.',
          },
          {
            text: 'Report only the subgroup with p < 0.05 to keep the message clear',
            feedback:
              'Selective reporting is what the ASA principle on full reporting and transparency warns against.',
          },
          {
            text: 'A smaller p-value would have meant a bigger effect',
            feedback:
              'A p-value does not measure effect size. A tiny, unimportant effect can have a very small p in a huge trial.',
          },
          {
            text: 'p = 0.06 means the result was due to random chance alone',
            feedback:
              'The ASA states that p-values do not measure the probability that the data were produced by chance alone.',
          },
        ],
      },
    ],
    takeaway:
      'Read the confidence interval, not the p-value threshold: a CI crossing 1 in an underpowered trial is inconclusive, and one "significant" subgroup among 20 is the false positive you should expect.',
    src: ['asa-p'],
  },

  // ─────────────────────────────────────────── design
  {
    id: 'case-design',
    topic: 'design',
    title: 'Three questions, three designs',
    setting: 'Occupational and infectious disease research meeting, Friday morning',
    steps: [
      {
        prompt:
          'The state cancer registry notes 40 cases of a rare liver tumor over 10 years in a county with several plastics plants. You want to test whether solvent exposure is linked. Which design fits best?',
        choices: [
          {
            text: 'Prospective cohort of all county residents followed for 20 years',
            feedback:
              'With a rare outcome, a cohort would need a huge sample and decades of follow-up to collect enough cases.',
          },
          {
            text: 'Randomized trial of solvent exposure',
            feedback:
              'Randomly assigning a suspected carcinogen is unethical, and the outcome is too rare for a feasible trial.',
          },
          {
            text: 'Cross-sectional survey of current tumor prevalence',
            feedback:
              'Cross-sectional data cannot establish that exposure came before disease, and prevalent cases of a rare, fatal tumor are few.',
          },
          {
            text: 'Case-control study: compare past solvent exposure in the 40 cases with matched controls',
            correct: true,
            feedback:
              'Case-control designs start from the outcome, so they are efficient for rare diseases and long latency.',
          },
        ],
      },
      {
        prompt: 'The case-control study finds the following. What is the measure of association and how do you read it?',
        data: [
          { label: 'Cases exposed', value: '40 of 100' },
          { label: 'Controls exposed', value: '20 of 200' },
        ],
        choices: [
          {
            text: 'Risk ratio 4.0, computed as 40% / 10%',
            feedback:
              'Case-control studies fix the number of cases and controls, so you cannot compute the risk of disease in the exposed. Proportions exposed are not risks.',
          },
          {
            text: 'Odds ratio = (40 × 180) / (60 × 20) = 6; because the tumor is rare, it approximates the risk ratio',
            correct: true,
            feedback:
              'OR = ad / bc. When the outcome is uncommon, the odds ratio approximates the risk ratio.',
          },
          {
            text: 'Incidence of 40%, since 40 cases were exposed',
            feedback:
              'Incidence needs a population at risk followed over time. A case-control study cannot give incidence.',
          },
        ],
      },
      {
        prompt:
          'Now a different question: 900 workers at one plant were exposed to an unusual chemical used nowhere else. You want to know about cancer, kidney disease and infertility. Which design fits best?',
        choices: [
          {
            text: 'Cohort study of exposed workers versus comparable unexposed workers, following several outcomes',
            correct: true,
            feedback:
              'Cohort designs suit rare exposures, can measure incidence and can study several outcomes at once.',
          },
          {
            text: 'Case-control study of kidney disease',
            feedback:
              'With a rare exposure, few cases in a case-control study would have been exposed. It also looks at one outcome at a time.',
          },
          {
            text: 'Ecological study comparing county rates',
            feedback:
              'Ecological data describe groups, not individuals, and invite the ecological fallacy.',
          },
          {
            text: 'Crossover trial',
            feedback:
              'Crossover designs need a reversible intervention and a stable chronic condition. They cannot study harm from an occupational exposure.',
          },
        ],
      },
      {
        prompt:
          'A noninferiority trial compares a new oral antibiotic with standard IV therapy. The prespecified margin is −10 percentage points for cure. Results (new minus standard) are shown. What do you conclude?',
        data: [
          { label: 'Margin', value: '−10 points' },
          { label: 'ITT difference', value: '−3.0 (95% CI −7.5 to 1.5)' },
          { label: 'Per-protocol difference', value: '−3.5 (95% CI −8.4 to 1.4)' },
        ],
        choices: [
          {
            text: 'Not noninferior, because the point estimate favors IV therapy',
            feedback:
              'Noninferiority is judged by the confidence bound against the margin, not by which way the point estimate leans.',
          },
          {
            text: 'Superior, because the CI includes 0',
            feedback:
              'A CI that includes 0 shows no demonstrated difference. Superiority would need the whole CI above 0.',
          },
          {
            text: 'Inconclusive, because the CI crosses 0',
            feedback:
              'Crossing 0 is expected in a noninferiority trial. The question is whether the CI excludes the margin.',
          },
          {
            text: 'Noninferior: the lower bound of the CI stays above −10 in both ITT and per-protocol analyses',
            correct: true,
            feedback:
              'The worst plausible loss of cure (−7.5 and −8.4 points) is smaller than the margin in both analyses, so noninferiority is shown.',
          },
        ],
      },
      {
        prompt: 'Why should a noninferiority trial report the per-protocol analysis as well as ITT?',
        choices: [
          {
            text: 'Because ITT is always biased in favor of the new treatment',
            feedback:
              'ITT is not biased toward either arm. It dilutes differences between arms, which is the problem in this design.',
          },
          {
            text: 'Because crossovers and poor adherence push ITT toward "no difference," which makes noninferiority easier to claim',
            correct: true,
            feedback:
              'In a superiority trial that dilution is conservative, but in a noninferiority trial it favors a false claim of noninferiority. Agreement of both analyses is reassuring.',
          },
          {
            text: 'Because per-protocol analysis preserves randomization',
            feedback:
              'Per-protocol analysis drops participants after randomization and can break the balance randomization created. That is why both are reported.',
          },
        ],
      },
    ],
    takeaway:
      'Rare outcome: case-control (odds ratio). Rare exposure or many outcomes: cohort. Noninferiority: the CI bound must exclude the prespecified margin in both ITT and per-protocol analyses.',
    src: ['cdc-ss1978-3', 'consort-2025'],
  },

  // ─────────────────────────────────────────── bias
  {
    id: 'case-bias',
    topic: 'bias',
    title: 'Do vitamins halve mortality?',
    setting: 'Hospitalist group evidence review, Monday morning',
    steps: [
      {
        prompt:
          'An observational cohort of 2,000 adults reports that multivitamin users had about half the 5-year mortality of nonusers. A colleague wants to recommend vitamins to every patient. What is the first concern?',
        data: [
          { label: 'Users: deaths', value: '28 / 1,000 (2.8%)' },
          { label: 'Nonusers: deaths', value: '52 / 1,000 (5.2%)' },
          { label: 'Crude risk ratio', value: '0.54' },
        ],
        choices: [
          {
            text: 'Confounding by healthy-user behavior: people who take vitamins also exercise, smoke less and see doctors more',
            correct: true,
            feedback:
              'Users differ from nonusers in many ways that lower mortality. Without randomization those differences can produce the whole association.',
          },
          {
            text: 'Recall bias, because participants could not remember their vitamin use',
            feedback:
              'Recall bias mainly affects case-control studies that ask about past exposure after the outcome. It does not explain a halving of mortality here.',
          },
          {
            text: 'There is no concern; with 2,000 people chance is unlikely',
            feedback:
              'Sample size addresses random error, not systematic error. A large confounded study gives a precise wrong answer.',
          },
          {
            text: 'Nondifferential misclassification, which always exaggerates effects',
            feedback:
              'Nondifferential misclassification of a binary exposure tends to bias toward the null on average, not away from it.',
          },
        ],
      },
      {
        prompt: 'The authors stratify by regular exercise. What do these strata show?',
        data: [
          { label: 'Exercisers: users', value: '16 / 800 (2%)' },
          { label: 'Exercisers: nonusers', value: '4 / 200 (2%)' },
          { label: 'Non-exercisers: users', value: '12 / 200 (6%)' },
          { label: 'Non-exercisers: nonusers', value: '48 / 800 (6%)' },
        ],
        choices: [
          {
            text: 'Effect modification: vitamins work only in exercisers',
            feedback:
              'Effect modification means the stratum-specific estimates differ from each other. Here both strata have RR 1.0.',
          },
          {
            text: 'The crude RR of 0.54 is correct and the strata are too small to matter',
            feedback:
              'The strata are not small, and they agree with each other. The adjusted estimate is what should be reported.',
          },
          {
            text: 'Confounding: RR is 1.0 in both strata, so exercise explains the crude 0.54',
            correct: true,
            feedback:
              'Strata similar to each other but different from the crude estimate signal confounding. Exercisers were mostly users and had lower mortality.',
          },
          {
            text: 'Selection bias from losing non-exercisers to follow-up',
            feedback:
              'Nothing in the data shows differential loss to follow-up. The pattern is the classic signature of a confounder.',
          },
        ],
      },
      {
        prompt:
          'In the methods, a "user" is anyone who filled at least three vitamin prescriptions during the first year, and follow-up for everyone starts at enrollment. What bias does this create?',
        choices: [
          {
            text: 'Lead-time bias',
            feedback:
              'Lead time comes from earlier diagnosis in screening. This problem is about how exposure is classified over time.',
          },
          {
            text: 'Immortal time bias: users had to survive long enough to fill three prescriptions, and that event-free time is credited to the exposure',
            correct: true,
            feedback:
              'Anyone who died early could only be a nonuser. Aligning time zero with treatment assignment, as in target trial emulation, removes this bias.',
          },
          {
            text: 'Collider bias from adjusting for exercise',
            feedback:
              'Collider bias arises from conditioning on a common effect of exposure and outcome. The defect here is the misaligned start of follow-up.',
          },
          {
            text: 'Recall bias, because prescriptions were self-reported',
            feedback:
              'Pharmacy fills are records, not recall. The bias comes from the definition of exposure, not memory.',
          },
        ],
      },
      {
        prompt:
          'A separate, well-designed study of a statin reports RR 0.5 for cardiac death in adults under 65 and RR 1.0 in adults 65 and older. How should this be reported?',
        choices: [
          {
            text: 'Pool the strata into one adjusted RR of about 0.75',
            feedback:
              'Pooling hides a real difference in effect between groups. Pooling is for strata that agree.',
          },
          {
            text: 'Report as confounding by age and drop age from the analysis',
            feedback:
              'Confounding shows strata that agree with each other but differ from the crude estimate. These strata disagree.',
          },
          {
            text: 'Report the crude RR only, because subgroups are always unreliable',
            feedback:
              'Subgroup claims need caution, but a prespecified, biologically plausible difference should be shown, not hidden.',
          },
          {
            text: 'Effect modification by age: report the two stratum-specific estimates separately',
            correct: true,
            feedback:
              'When stratum-specific estimates differ, age modifies the effect. Report each stratum rather than a single summary.',
          },
        ],
      },
    ],
    takeaway:
      'Strata that agree with each other but not with the crude estimate mean confounding; strata that disagree mean effect modification. Check when follow-up starts relative to exposure to catch immortal time bias.',
    src: ['robins-v2', 'target-2025', 'strobe'],
  },

  // ─────────────────────────────────────────── reading
  {
    id: 'case-reading',
    topic: 'reading',
    title: 'The meta-analysis behind the new protocol',
    setting: 'ICU guideline committee, Thursday afternoon',
    steps: [
      {
        prompt:
          'A meta-analysis of 6 RCTs of an early-mobility bundle reports in-hospital mortality. On the forest plot, what does the size of each square tell you?',
        data: [
          { label: 'Trial A', value: 'RR 0.62, weight 31%' },
          { label: 'Trial B', value: 'RR 0.70, weight 27%' },
          { label: 'Trials C to F', value: 'RR 0.88 to 1.12, weights 8% to 12%' },
          { label: 'Pooled (diamond)', value: 'RR 0.82 (95% CI 0.70 to 0.96)' },
        ],
        choices: [
          {
            text: 'The effect size: bigger squares mean bigger benefit',
            feedback:
              'The horizontal position of the square shows the effect estimate. Size shows something else.',
          },
          {
            text: 'The weight each trial carries in the pooled estimate',
            correct: true,
            feedback:
              'The area of the block indicates the weight assigned to that study, usually driven by its precision. Trials A and B carry over half the weight.',
          },
          {
            text: 'The trial’s risk of bias',
            feedback:
              'Risk of bias is shown separately (often as colored symbols), not by square size.',
          },
          {
            text: 'The length of follow-up',
            feedback: 'Follow-up is not encoded in the square. Square area reflects statistical weight.',
          },
        ],
      },
      {
        prompt: 'I² is 68%. How do you read this?',
        data: [{ label: 'I²', value: '68%', flag: 'high' }],
        choices: [
          {
            text: 'Heterogeneity is unimportant because the pooled CI excludes 1',
            feedback:
              'A precise pooled estimate can still average trials that disagree. Heterogeneity is a separate question.',
          },
          {
            text: '68% of trials show benefit',
            feedback:
              'I² is not a count of trials. It describes the share of variability in estimates due to heterogeneity rather than chance.',
          },
          {
            text: 'Possibly substantial heterogeneity: look for reasons, such as risk of bias or population differences, before trusting one pooled number',
            correct: true,
            feedback:
              'Cochrane’s rough guide treats 50% to 90% as possibly substantial, with importance depending on the size and direction of effects. With only 6 trials, I² itself is uncertain.',
          },
          {
            text: 'A random-effects model fixes the problem, so no further action is needed',
            feedback:
              'Random effects acknowledge heterogeneity but do not explain it. The reasons for disagreement still need exploring.',
          },
        ],
      },
      {
        prompt:
          'Trial A also shows Kaplan-Meier curves for 1-year survival. The curves cross at about 4 months: early deaths are higher with the bundle, later deaths lower. The paper reports one hazard ratio of 0.80. What is the problem?',
        choices: [
          {
            text: 'Crossing curves suggest the proportional hazards assumption fails, so a single HR misrepresents an effect that changes over time',
            correct: true,
            feedback:
              'A single HR assumes a constant ratio of hazards. When curves cross, describe early and late effects separately.',
          },
          {
            text: 'Crossing curves mean the trial was not randomized',
            feedback:
              'Randomized trials can produce crossing curves when an intervention has early harm and later benefit.',
          },
          {
            text: 'The tick marks on the curves show deaths, so the curves are unreliable',
            feedback:
              'Tick marks on Kaplan-Meier curves mark censored participants, not deaths.',
          },
          {
            text: 'There is no problem; HR 0.80 means 20% fewer deaths at every time point',
            feedback:
              'That reading holds only under proportional hazards, which crossing curves contradict.',
          },
        ],
      },
      {
        prompt:
          'On review, Trials A and B (58% of the weight) were unblinded and used a clinician-judged outcome, while the blinded trials show little effect. Using Core GRADE, what is the certainty of evidence for mortality benefit?',
        choices: [
          {
            text: 'High: the evidence comes from RCTs',
            feedback:
              'RCT evidence starts at high certainty, but it must then be rated down for serious problems.',
          },
          {
            text: 'Moderate: rate down once for inconsistency only',
            feedback:
              'This misses the risk of bias in the trials that drive the result, a second, separate reason to rate down.',
          },
          {
            text: 'Very low: meta-analyses with any heterogeneity cannot be trusted',
            feedback:
              'Heterogeneity is one reason to rate down by one level, not an automatic drop to very low.',
          },
          {
            text: 'Low: start high, rate down for risk of bias and for unexplained inconsistency',
            correct: true,
            feedback:
              'Two serious concerns lower RCT evidence two levels. Under Core GRADE, low certainty usually supports only a conditional recommendation.',
          },
        ],
      },
    ],
    takeaway:
      'On a forest plot, square area is weight and the diamond is the pooled estimate; I² of 50% to 90% may be substantial. Crossing KM curves break the single HR. RCT evidence starts high in GRADE and drops one level per serious concern.',
    src: ['cochrane-10', 'higgins-i2', 'core-grade-4'],
  },

  // ─────────────────────────────────────────── screening
  {
    id: 'case-screening',
    topic: 'screening',
    title: 'Mammography at 42',
    setting: 'Primary care annual visit, Monday morning',
    steps: [
      {
        prompt:
          'A 42-year-old at average risk with no symptoms asks whether she should start mammograms. What does the current USPSTF recommendation say?',
        choices: [
          {
            text: 'Start at 50; screening in the 40s is an individual decision (grade C)',
            feedback:
              'That was the 2016 recommendation. The 2024 update lowered the start age to 40.',
          },
          {
            text: 'Annual mammography from 40 is grade A',
            feedback:
              'The 2024 recommendation is biennial, and it is grade B, not A.',
          },
          {
            text: 'Biennial mammography for women 40 to 74 is a grade B recommendation',
            correct: true,
            feedback:
              'USPSTF 2024: biennial screening from 40 to 74, grade B, meaning offer or provide it.',
          },
          {
            text: 'Evidence is insufficient (grade I) before age 50',
            feedback:
              'Grade I applies to women 75 and older and to supplemental imaging for dense breasts, not to women in their 40s.',
          },
        ],
      },
      {
        prompt:
          'She read that women whose cancer was found by screening "survive 1 year longer after diagnosis." Two women with the same tumor both die at age 61; one was diagnosed by mammogram at 58, the other by a lump at 59. What explains the longer survival?',
        data: [
          { label: 'Screened: diagnosis → death', value: '58 → 61 (3 y)' },
          { label: 'Not screened: diagnosis → death', value: '59 → 61 (2 y)' },
        ],
        choices: [
          {
            text: 'Screening extended her life by one year',
            feedback:
              'Both women die at 61. Survival time grew only because the clock started earlier.',
          },
          {
            text: 'Lead-time bias: earlier diagnosis lengthens measured survival without delaying death',
            correct: true,
            feedback:
              'Survival from diagnosis is inflated by lead time. Screening benefit is judged by mortality in randomized trials, not survival after diagnosis.',
          },
          {
            text: 'Length-time bias',
            feedback:
              'Length-time bias is about screening preferentially finding slow-growing tumors. Here the tumors are the same and only diagnosis timing differs.',
          },
          {
            text: 'Healthy-volunteer bias',
            feedback:
              'Healthy-volunteer bias arises when screened people differ in health. In this example the same tumor and death age isolate timing.',
          },
        ],
      },
      {
        prompt: 'She asks what "overdiagnosis" means. Which explanation is correct?',
        choices: [
          {
            text: 'A false-positive mammogram that leads to a biopsy showing no cancer',
            feedback:
              'That is a false positive. Overdiagnosis involves a real cancer.',
          },
          {
            text: 'Finding a true cancer that would never have caused symptoms or death in her lifetime',
            correct: true,
            feedback:
              'Overdiagnosed cancers are real but harmless, so treating them adds harm without benefit. They also inflate survival statistics.',
          },
          {
            text: 'A radiologist calling a cancer more advanced than it is',
            feedback: 'That is a staging error, not overdiagnosis.',
          },
        ],
      },
      {
        prompt: 'Which level of prevention is screening mammography?',
        choices: [
          {
            text: 'Primary',
            feedback:
              'Primary prevention stops disease from starting, as vaccines do. Mammography finds disease already present.',
          },
          {
            text: 'Tertiary',
            feedback:
              'Tertiary prevention limits complications of established, clinically evident disease, such as rehabilitation.',
          },
          {
            text: 'Quaternary',
            feedback:
              'Quaternary prevention protects patients from overmedicalization. Weighing overdiagnosis is quaternary thinking, but the screening itself is not.',
          },
          {
            text: 'Secondary',
            correct: true,
            feedback:
              'Secondary prevention detects preclinical disease early, which is what screening does.',
          },
        ],
      },
      {
        prompt:
          'Her mammogram reports heterogeneously dense breasts. She asks for a screening MRI. What does USPSTF say about supplemental imaging for dense breasts?',
        data: [{ label: 'Breast density', value: 'Heterogeneously dense', flag: 'high' }],
        choices: [
          {
            text: 'Grade I: evidence is insufficient to assess benefits and harms',
            correct: true,
            feedback:
              'USPSTF 2024 gives an I statement for supplemental screening in dense breasts. If offered, she should understand the uncertainty.',
          },
          {
            text: 'Grade B: offer annual MRI to all women with dense breasts',
            feedback: 'USPSTF did not find enough evidence to recommend supplemental imaging.',
          },
          {
            text: 'Grade D: recommend against any supplemental imaging',
            feedback:
              'Grade D means moderate or high certainty of no net benefit or net harm. Here the evidence is insufficient, which is grade I.',
          },
        ],
      },
    ],
    takeaway:
      'USPSTF 2024: biennial mammography 40 to 74 (B). Judge screening by mortality in RCTs, because survival from diagnosis is inflated by lead time and overdiagnosis.',
    src: ['uspstf-breast', 'prevention-levels', 'wilson-jungner'],
  },

  // ─────────────────────────────────────────── outbreaks
  {
    id: 'case-outbreaks',
    topic: 'outbreaks',
    title: 'After the church potluck',
    setting: 'County health department, Monday morning after a Sunday potluck',
    steps: [
      {
        prompt:
          'Sixty people ate at a church potluck at 1 pm Sunday. By Monday, 32 report vomiting and cramps. All onsets fell between 3 pm and 9 pm Sunday, peaking at 6 pm, with a steep rise and gradual tail. What pattern is this?',
        data: [
          { label: 'Attendees', value: '60' },
          { label: 'Ill', value: '32 (53%)', flag: 'high' },
          { label: 'Onsets', value: '3 pm to 9 pm Sunday' },
        ],
        choices: [
          {
            text: 'Propagated, person-to-person spread',
            feedback:
              'Propagated outbreaks show successive peaks about one incubation period apart. All cases here fall in one short window.',
          },
          {
            text: 'Continuous common source',
            feedback:
              'A continuous source produces a plateau over a longer period, not a single sharp peak.',
          },
          {
            text: 'Point source: one exposure, with all cases within one incubation period',
            correct: true,
            feedback:
              'A steep rise and gradual fall within one incubation period is the classic point-source curve.',
          },
          {
            text: 'Intermittent common source',
            feedback: 'Intermittent exposure gives irregular peaks, not a single tight cluster.',
          },
        ],
      },
      {
        prompt: 'You interview all 60 attendees. Which food is the likely vehicle?',
        data: [
          { label: 'Potato salad: ate', value: '30 ill / 40 (75%)', flag: 'high' },
          { label: 'Potato salad: did not eat', value: '2 ill / 20 (10%)' },
          { label: 'Fried chicken: ate', value: '26 ill / 50 (52%)' },
          { label: 'Fried chicken: did not eat', value: '6 ill / 10 (60%)' },
        ],
        choices: [
          {
            text: 'Fried chicken, because the most ill people ate it',
            feedback:
              'Most people ate chicken, so raw counts mislead. Its attack rate was no higher in eaters (RR 0.87).',
          },
          {
            text: 'Potato salad: attack rate 75% versus 10%, RR 7.5',
            correct: true,
            feedback:
              'Compare attack rates in eaters and non-eaters. 0.75 / 0.10 = 7.5, and the 2 ill non-eaters can reflect misrecall or cross-contamination.',
          },
          {
            text: 'Cannot tell without stool cultures',
            feedback:
              'Lab results confirm the agent, but food-specific attack rates identify the vehicle epidemiologically now.',
          },
          {
            text: 'Both foods equally, since each has an attack rate above 50%',
            feedback:
              'The attack rate in eaters alone is not enough. You need the comparison with non-eaters.',
          },
        ],
      },
      {
        prompt:
          'Leftover potato salad is in the church refrigerator, and the same volunteer plans to cook for a funeral lunch Wednesday. Per the CDC Field Epidemiology Manual, what now?',
        choices: [
          {
            text: 'Wait for lab confirmation before any control measures',
            feedback:
              'The current manual lists considering control measures early, as soon as the source and mode are suspected, not after lab confirmation.',
          },
          {
            text: 'Close the church indefinitely',
            feedback: 'Control measures should target the suspected source, not be broader than the evidence supports.',
          },
          {
            text: 'Publish the findings first so the community is informed',
            feedback:
              'Communication matters, but preventing further cases comes first and findings are communicated as the investigation matures.',
          },
          {
            text: 'Act now: remove the leftovers, sample them, and stop the volunteer from preparing food until assessed, while testing the hypothesis',
            correct: true,
            feedback:
              'The manual’s steps include considering control measures right away, in parallel with developing and testing hypotheses.',
          },
        ],
      },
      {
        prompt:
          'Two weeks later a pediatrician calls: an unvaccinated 5-year-old from the parish has fever, rash and a positive measles PCR. Three unvaccinated siblings were exposed. What do you do?',
        choices: [
          {
            text: 'Isolate the child, quarantine the exposed unvaccinated siblings, and notify CDC within 24 hours, since measles is an urgent notification condition',
            correct: true,
            feedback:
              'Clinicians report to the health department under state law. Measles is in the 2026 "urgent, within 24 hours" CDC notification category.',
          },
          {
            text: 'Isolate the siblings and quarantine the patient',
            feedback:
              'This reverses the terms. Isolation separates sick people; quarantine restricts exposed people who may become sick.',
          },
          {
            text: 'Phone CDC within 4 hours as an extremely urgent condition',
            feedback:
              'The 4-hour category covers agents such as anthrax, botulism and smallpox. Measles is in the 24-hour category.',
          },
          {
            text: 'Add it to the routine weekly report',
            feedback:
              'Measles is not routine. It needs same-day action and notification within 24 hours.',
          },
        ],
      },
      {
        prompt:
          'The parish school’s MMR coverage is 92%. Assuming R0 of 15 and a vaccine effectiveness of 97%, what coverage is needed to block sustained spread?',
        data: [
          { label: 'R0 (assumed)', value: '15' },
          { label: 'Vaccine effectiveness', value: '97%' },
          { label: 'School MMR coverage', value: '92%', flag: 'low' },
        ],
        choices: [
          {
            text: '1 − 1/15 = 93%, so 92% is close enough',
            feedback:
              '93% is the share that must be immune, not vaccinated. With imperfect effectiveness, coverage must be higher.',
          },
          {
            text: '15 / 100 = 15%',
            feedback: 'R0 is not a percentage. The threshold is 1 − 1/R0.',
          },
          {
            text: 'About 96%: (1 − 1/15) / 0.97',
            correct: true,
            feedback:
              'Critical coverage = HIT / VE = 0.933 / 0.97 = 96%. At 92% coverage, measles can spread, assuming homogeneous mixing.',
          },
          {
            text: '100%, since herd immunity is impossible for measles',
            feedback:
              'Critical coverage only exceeds 100% when VE is too low for the R0. Here it is about 96%, high but reachable.',
          },
        ],
      },
    ],
    takeaway:
      'Point-source curve, then food-specific attack rates and RR to find the vehicle; start control measures as soon as a source is suspected. Measles: isolate cases, quarantine exposed, notify within 24 hours; critical coverage = (1 − 1/R0) / VE.',
    src: ['cdc-fem', 'cdc-nndss-2026', 'fine-herd'],
  },

  // ─────────────────────────────────────────── safety
  {
    id: 'case-safety',
    topic: 'safety',
    title: 'The potassium vial',
    setting: 'Medical-surgical unit, night shift; safety huddle the next morning',
    steps: [
      {
        prompt:
          'A nurse gave an IV dose from a concentrated potassium chloride vial instead of the intended flush. The patient had a cardiac arrest, was resuscitated, and recovered fully after 2 days in the ICU. How is this classified under current Joint Commission policy?',
        choices: [
          {
            text: 'A near miss, because the patient recovered',
            feedback:
              'A near miss does not reach the patient or causes no injury only by chance. This error reached the patient and caused harm.',
          },
          {
            text: 'Not a sentinel event, because the harm was temporary',
            feedback:
              'Current wording counts "severe harm (regardless of duration of harm)." Life-threatening injury needing ICU treatment qualifies.',
          },
          {
            text: 'A sentinel event: complete a comprehensive systematic analysis and action plan within 45 business days; reporting to TJC is voluntary but encouraged',
            correct: true,
            feedback:
              'Severe harm makes this a sentinel event. The analysis is required whether or not the hospital reports it.',
          },
          {
            text: 'A sentinel event only if the hospital chooses to report it',
            feedback:
              'The classification depends on what happened to the patient, not on reporting. Reporting is voluntary; the analysis is not.',
          },
        ],
      },
      {
        prompt: 'In the Swiss cheese model, which item is a latent condition rather than an active error?',
        data: [
          { label: 'Floor stock', value: 'Concentrated KCl vials kept on the unit' },
          { label: 'Storage', value: 'KCl bin next to saline flush bin' },
          { label: 'Staffing', value: '1 nurse : 7 patients that night', flag: 'high' },
        ],
        choices: [
          {
            text: 'The nurse drawing up the wrong vial',
            feedback:
              'That is the active error at the sharp end, the point of contact with the patient.',
          },
          {
            text: 'Stocking concentrated KCl on patient-care units next to flushes',
            correct: true,
            feedback:
              'Latent conditions sit at the blunt end (design, policy, management) and wait for an active error to line up with them.',
          },
          {
            text: 'The patient’s cardiac arrest',
            feedback: 'The arrest is the harm, the outcome of the aligned holes, not a layer of defense.',
          },
        ],
      },
      {
        prompt:
          'The nurse was working at normal pace, followed the unit’s usual practice, and did not knowingly skip any step. Under just culture, how should leadership respond to the nurse?',
        choices: [
          {
            text: 'Discipline, because the outcome was severe',
            feedback:
              'Just culture responds to the behavior, not the outcome. Severity of harm does not turn an inadvertent slip into misconduct.',
          },
          {
            text: 'Coach the nurse for at-risk behavior',
            feedback:
              'Coaching fits drift into a risky shortcut whose risk was not perceived. Nothing here suggests a shortcut.',
          },
          {
            text: 'Report the nurse to the board of nursing for reckless conduct',
            feedback:
              'Reckless behavior means conscious disregard of a substantial, unjustifiable risk. That is not what happened.',
          },
          {
            text: 'Console the nurse as a human error and fix the system',
            correct: true,
            feedback:
              'Inadvertent human error calls for support and system redesign. Punishing it discourages reporting.',
          },
        ],
      },
      {
        prompt: 'The RCA team proposes actions. Which is the strongest, per the RCA² action hierarchy?',
        choices: [
          {
            text: 'Remove concentrated KCl from all units and supply only premixed bags from pharmacy',
            correct: true,
            feedback:
              'Removing the hazard is a physical change and forcing function, rated stronger. Concentrated electrolytes are ISMP high-alert medications.',
          },
          {
            text: 'Require an independent double check before any IV potassium',
            feedback:
              'Double checks are rated weaker actions in the RCA² hierarchy because they depend on human vigilance.',
          },
          {
            text: 'Retrain all nurses on high-alert medications',
            feedback: 'Training is a weaker action. It does not change the conditions that made the error possible.',
          },
          {
            text: 'Add a medication-safety checklist to the MAR',
            feedback:
              'Checklists and cognitive aids are intermediate actions, better than training but weaker than removing the hazard.',
          },
        ],
      },
      {
        prompt: 'The patient asks what happened. Per AMA Opinion 8.6, what do you do?',
        choices: [
          {
            text: 'Say there was a "cardiac event" and wait for risk management before saying more',
            feedback:
              'Vague language withholds the truth. AMA 8.6 says concern about legal liability should not affect honesty.',
          },
          {
            text: 'Disclose the error promptly, explain what happened and its effects, express professional and compassionate concern, and describe steps to prevent recurrence',
            correct: true,
            feedback:
              'That is what AMA 8.6 asks. Coordinating with risk management (for example through CANDOR) supports disclosure but does not replace it.',
          },
          {
            text: 'Disclose only if the patient asks a second time',
            feedback: 'Disclosure is a duty, not a response that depends on persistence.',
          },
          {
            text: 'Tell the patient the nurse made a mistake and has been disciplined',
            feedback:
              'Blaming an individual misstates a system failure, and it is not the nurse’s discipline the patient needs to hear about.',
          },
        ],
      },
    ],
    takeaway:
      'Sentinel event = death, severe harm (any duration) or permanent harm; analysis and action plan within 45 business days. Console human error, fix the system, choose the strongest action (remove the hazard), and disclose honestly.',
    src: ['tjc-se', 'ihi-rca2', 'ama-86'],
  },

  // ─────────────────────────────────────────── consent
  {
    id: 'case-consent',
    topic: 'consent',
    title: 'He would rather keep the leg',
    setting: 'Vascular surgery inpatient service, Saturday',
    steps: [
      {
        prompt:
          'A 68-year-old with diabetes has wet gangrene of the right foot. The team recommends below-knee amputation; he refuses. The resident asks for a psychiatry consult "to declare him incompetent." What should you assess first?',
        choices: [
          {
            text: 'His capacity for this decision: can he communicate a choice, understand the information, appreciate how it applies to him, and reason about options?',
            correct: true,
            feedback:
              'These four abilities define decision-making capacity. The treating physician usually assesses it.',
          },
          {
            text: 'Whether a court has found him competent',
            feedback:
              'Competence is a legal finding made by a court. Clinicians assess capacity, and adults are presumed to have it.',
          },
          {
            text: 'Whether his choice agrees with the medical recommendation',
            feedback:
              'Disagreeing with the team does not show incapacity. A capable patient may make a choice others consider unwise.',
          },
          {
            text: 'His Mini-Mental State score',
            feedback:
              'A cognitive screen does not test the abilities needed for a specific decision.',
          },
        ],
      },
      {
        prompt:
          'He explains that he knows the infection could spread and kill him, that he watched his brother live 10 years after an amputation and "would rather die with both legs," and he has held this view for years. He is oriented and consistent. What now?',
        choices: [
          {
            text: 'He has capacity for this decision: respect the refusal, keep offering surgery, treat the infection and symptoms, and document',
            correct: true,
            feedback:
              'He communicates a stable choice, understands and appreciates the consequences, and reasons from his values. Capable adults may refuse treatment.',
          },
          {
            text: 'Override the refusal because the decision is life-threatening',
            feedback:
              'Higher stakes justify a more careful assessment, not overriding a capable refusal.',
          },
          {
            text: 'Proceed with surgery under the emergency exception',
            feedback:
              'The emergency exception covers patients who cannot consent, not capable patients who refuse.',
          },
          {
            text: 'Ask his wife to consent instead',
            feedback: 'A surrogate decides only when the patient lacks capacity.',
          },
        ],
      },
      {
        prompt:
          'The resident asks: "If he can refuse surgery, does that mean he can also manage his own finances and sign his will?" What is correct?',
        choices: [
          {
            text: 'Yes; capacity is global, so he has it for everything',
            feedback:
              'Capacity is assessed for a specific decision. A person can have it for one choice and lack it for another.',
          },
          {
            text: 'No; once a patient refuses a lifesaving operation, his capacity for all decisions is in doubt',
            feedback: 'A refusal is not evidence of incapacity, and capacity is not judged across all decisions at once.',
          },
          {
            text: 'Only a psychiatrist can answer capacity questions',
            feedback:
              'Any physician can assess capacity. Psychiatry helps in hard cases but is not required.',
          },
          {
            text: 'Capacity is decision-specific; you assessed this decision, with scrutiny scaled to its stakes',
            correct: true,
            feedback:
              'Capacity is judged for a specific decision at a specific time, and stringency rises with the stakes.',
          },
        ],
      },
      {
        prompt:
          'Three days later he is septic and delirious and can no longer communicate a consistent choice. He has no advance directive or health care power of attorney. His wife and adult son disagree about surgery. Who decides?',
        choices: [
          {
            text: 'The attending physician, because the family disagrees',
            feedback:
              'Disagreement does not transfer authority to the physician. Ethics consultation can help, but a surrogate still decides.',
          },
          {
            text: 'The surrogate set by state law; most states’ default lists put a spouse first, but rules vary by state',
            correct: true,
            feedback:
              'Default-surrogate statutes vary. A 2017 survey found them in 41 of 51 jurisdictions, with spouse, adult child and parent at the top of hierarchies.',
          },
          {
            text: 'The son, because he is the next of kin by blood',
            feedback:
              'Blood relation does not outrank a spouse in typical state hierarchies. Check your state’s statute.',
          },
          {
            text: 'Nobody; you must wait for a court-appointed guardian',
            feedback:
              'Most jurisdictions have default-surrogate laws so that care does not wait for a court.',
          },
        ],
      },
      {
        prompt: 'What standard should the surrogate use?',
        choices: [
          {
            text: 'Best interests only, since he is now delirious',
            feedback:
              'Best interests is the fallback when the patient’s wishes are unknown. Here they are known.',
          },
          {
            text: 'What the surrogate would choose for themselves',
            feedback:
              'Surrogates decide for the patient, not by their own preferences.',
          },
          {
            text: 'Substituted judgment: decide as he would, guided by his capable refusal days ago; best interests only if his wishes were unknown',
            correct: true,
            feedback:
              'AMA Opinion 2.1.2 puts substituted judgment first. His clear, recent, capable refusal is the strongest evidence of his wishes.',
          },
          {
            text: 'Majority vote of the family',
            feedback:
              'Some states use majority rule among equal-rank surrogates, but the standard for the decision is still the patient’s own wishes.',
          },
        ],
      },
    ],
    takeaway:
      'Capacity is four abilities, assessed for one decision with scrutiny scaled to stakes; capable adults may refuse. When capacity is lost, the surrogate is set by state law (varies) and uses substituted judgment, then best interests.',
    src: ['appelbaum-2007', 'ama-212', 'demartino-2017'],
  },

  // ─────────────────────────────────────────── privacy
  {
    id: 'case-privacy',
    topic: 'privacy',
    title: 'Who gets to see the chart?',
    setting: 'Hospital medicine service and health information management office, one week in December 2026',
    steps: [
      {
        prompt:
          'A 71-year-old inpatient with full capacity is in her room. Her daughter, who drives her to appointments, calls asking for her CT results. What does HIPAA allow?',
        choices: [
          {
            text: 'Nothing without a signed authorization',
            feedback:
              'HIPAA allows sharing with family involved in care without a written authorization, under 164.510(b).',
          },
          {
            text: 'Ask the patient; if she agrees or does not object, share what is relevant to the daughter’s involvement in her care',
            correct: true,
            feedback:
              'When the patient is present and capable, get her agreement, give her a chance to object, or reasonably infer no objection. Share only what is directly relevant.',
          },
          {
            text: 'Share everything, because family members have a right to know',
            feedback: 'Family members have no general right of access. Disclosure is limited to what is relevant to their involvement.',
          },
          {
            text: 'Share if the daughter can give the patient’s date of birth',
            feedback:
              'Verifying identity does not replace the patient’s agreement when she is present and capable.',
          },
        ],
      },
      {
        prompt:
          'A detective arrives with a court order for the ED record of a patient involved in a crash. A defense attorney separately sends a subpoena, not signed by a judge, for the same patient’s record. How do they differ?',
        choices: [
          {
            text: 'Both must be honored in full immediately',
            feedback:
              'A subpoena without a court order needs additional assurances under 164.512(e) before disclosure.',
          },
          {
            text: 'Neither can be honored without the patient’s signed authorization',
            feedback:
              '164.512 permits disclosures for judicial proceedings and law enforcement without authorization when its conditions are met.',
          },
          {
            text: 'The subpoena carries more weight because it came first',
            feedback: 'Order of arrival is irrelevant. The type of legal process controls what you may release.',
          },
          {
            text: 'Disclose exactly what the court order specifies; for the subpoena alone, require satisfactory assurance of notice to the patient or a qualified protective order',
            correct: true,
            feedback:
              'Under 164.512(e), a court order permits disclosure of only what it orders, and a bare subpoena requires those assurances first.',
          },
        ],
      },
      {
        prompt:
          'A life insurer, with the patient’s general authorization, requests her psychiatrist’s separately kept session notes. What applies?',
        choices: [
          {
            text: 'Psychotherapy notes need their own specific authorization; medication monitoring, test results and diagnosis summaries are not psychotherapy notes',
            correct: true,
            feedback:
              'Under 164.508, psychotherapy notes need a separate authorization. The definition excludes prescriptions, session times, results and summaries.',
          },
          {
            text: 'A general authorization covers psychotherapy notes',
            feedback:
              'Psychotherapy notes are carved out and need an authorization specific to them.',
          },
          {
            text: 'Psychotherapy notes include all mental health information in the chart',
            feedback:
              'Only the therapist’s session notes kept separate from the record qualify. Diagnoses and medication records are ordinary PHI.',
          },
        ],
      },
      {
        prompt:
          'The patient requests a copy of her full record on December 14, 2026. What deadline applies, and what changes in 2027?',
        data: [
          { label: 'Request date', value: 'Dec 14, 2026' },
          { label: 'New rule compliance date', value: 'Jul 19, 2027' },
        ],
        choices: [
          {
            text: 'Now: within 30 days, with one 30-day extension; from Jul 19, 2027: within 15 calendar days, still with one 30-day extension; a shorter state deadline governs',
            correct: true,
            feedback:
              'That matches 164.524 today and the Nov 19, 2026 final rule. The extension must be noticed in writing within the initial period.',
          },
          {
            text: '15 calendar days now, because the new rule was published in November 2026',
            feedback:
              'The 2026 rule takes effect Jan 19, 2027 with compliance due Jul 19, 2027. Until then the 30-day rule applies.',
          },
          {
            text: '60 days, with no extension, under both rules',
            feedback: 'Neither rule sets 60 days. The current rule is 30 days plus one 30-day extension.',
          },
          {
            text: 'Whenever convenient, since a reasonable fee has been charged',
            feedback:
              'Fees are limited to reasonable cost-based amounts and do not extend the deadline.',
          },
        ],
      },
      {
        prompt:
          'An unencrypted laptop holding records of 600 patients, all living in one state, is stolen. A risk assessment cannot show a low probability of compromise. What notifications are required?',
        data: [
          { label: 'Individuals affected', value: '600', flag: 'high' },
          { label: 'States', value: '1' },
          { label: 'Encrypted', value: 'No', flag: 'high' },
        ],
        choices: [
          {
            text: 'Individuals within 60 days; log for HHS at year end; no media notice',
            feedback:
              'Year-end logging is for breaches under 500. At 600, HHS must be notified at the same time as individuals, and the media too.',
          },
          {
            text: 'Individuals without unreasonable delay and within 60 days, prominent media in the state (more than 500 residents), and HHS at the same time (500 or more)',
            correct: true,
            feedback:
              'Media notice applies to more than 500 residents of a state; HHS contemporaneous notice applies at 500 or more.',
          },
          {
            text: 'No notification, because theft of a device is not a breach unless data are misused',
            feedback:
              'An impermissible disclosure is presumed a breach unless a 4-factor risk assessment shows low probability of compromise.',
          },
          {
            text: 'Only HHS, which then notifies patients',
            feedback: 'The covered entity must notify individuals itself.',
          },
        ],
      },
    ],
    takeaway:
      'Family: patient agreement and relevance (164.510(b)). Court order: only what it orders; bare subpoena needs assurances. Psychotherapy notes need specific authorization. Access: 30 + 30 days now, 15 + 30 from Jul 19, 2027. Breach of more than 500 in a state: media and HHS.',
    src: ['hipaa-510', 'hipaa-2026', 'hipaa-breach'],
  },

  // ─────────────────────────────────────────── endoflife
  {
    id: 'case-endoflife',
    topic: 'endoflife',
    title: 'Stopping, sedating, and the request for aid in dying',
    setting: 'Neuro ICU, then outpatient oncology clinic',
    steps: [
      {
        prompt:
          'A 79-year-old is ventilated after a massive hemorrhagic stroke with no meaningful recovery expected. His wife says he would never want this. The night resident says, "I could have accepted not intubating, but stopping the ventilator feels like killing him." How do you respond?',
        choices: [
          {
            text: 'Withdrawal is ethically worse, so it needs a court order',
            feedback:
              'There is no ethical difference between the two, and withdrawal does not routinely need a court.',
          },
          {
            text: 'Once started, life support must continue unless he improves',
            feedback:
              'This belief deters trials of treatment. Treatment that no longer serves the patient’s goals may be stopped.',
          },
          {
            text: 'There is no ethical difference between withholding and withdrawing life-sustaining treatment',
            correct: true,
            feedback:
              'AMA Opinion 5.3 says so directly. Death after withdrawal is from the underlying disease.',
          },
          {
            text: 'Withdrawal is acceptable only if he is brain dead',
            feedback:
              'A patient who is not brain dead may still have life-sustaining treatment withdrawn in line with his wishes.',
          },
        ],
      },
      {
        prompt:
          'He has no written advance directive. His wife reports conversations about not wanting machines. What legal standard governs whether her account is enough?',
        choices: [
          {
            text: 'State law, which varies; Cruzan held that states may require clear and convincing evidence of an incapacitated patient’s wishes',
            correct: true,
            feedback:
              'Some states demand clear and convincing evidence; others allow surrogates more latitude. Know your state’s rule.',
          },
          {
            text: 'Federal law requires a written directive before any withdrawal',
            feedback:
              'No federal law requires this. The PSDA only requires informing patients of their rights under state law.',
          },
          {
            text: 'The family’s word is always sufficient everywhere after Cruzan',
            feedback:
              'Cruzan allowed states to set a higher bar. Some do.',
          },
          {
            text: 'Only a court can decide when there is no written directive',
            feedback:
              'Most decisions are made with surrogates under state law without going to court.',
          },
        ],
      },
      {
        prompt:
          'After extubation he has severe, refractory agitation and air hunger despite titrated opioids and anxiolytics. The palliative team proposes sedation to unconsciousness. What makes this ethically acceptable under AMA Opinion 5.6?',
        data: [{ label: 'Respiratory rate', value: '38/min', flag: 'high' }],
        choices: [
          {
            text: 'It is acceptable because it shortens the dying process',
            feedback:
              'AMA 5.6 states sedation must never be used to intentionally cause death.',
          },
          {
            text: 'It is never acceptable because it may hasten death',
            feedback:
              'Sedation to unconsciousness is permitted as a last resort for refractory symptoms near the end of life.',
          },
          {
            text: 'It is acceptable only if the family requests it',
            feedback:
              'Family input matters, but the criteria are refractory symptoms, last resort, consent from the patient or surrogate, and intent.',
          },
          {
            text: 'It is a last resort for refractory symptoms in terminal illness, with intent to relieve suffering, never to cause death, with consent and documentation',
            correct: true,
            feedback:
              'These are the conditions in AMA 5.6, which also advises palliative care consultation.',
          },
        ],
      },
      {
        prompt:
          'In clinic in Oregon, a 64-year-old with metastatic pancreatic cancer, an expected prognosis under 6 months and intact capacity asks about medical aid in dying. You have a moral objection. What is appropriate?',
        choices: [
          {
            text: 'You may decline to participate, but tell the patient the options and generally refer; MAID in Oregon requires an adult with capacity, a terminal illness with a prognosis of 6 months or less, and a voluntary request with self-administration',
            correct: true,
            feedback:
              'AMA 5.7 opposes physician-assisted suicide but does not treat lawful participation after careful moral consideration as a Code violation.',
          },
          {
            text: 'Refuse to discuss it and end the visit',
            feedback:
              'AMA 1.1.7 lets you decline to participate but asks you to inform the patient of options and generally refer.',
          },
          {
            text: 'Tell the patient it is illegal everywhere in the US',
            feedback:
              'As of December 2026, MAID is legal in 13 states plus DC, including Oregon.',
          },
          {
            text: 'Prescribe because the AMA Code requires participation where legal',
            feedback: 'No physician is required to participate. AMA 5.7 opposes it.',
          },
        ],
      },
      {
        prompt:
          'The same request comes from a patient in a state without a MAID law (for example, Florida). What is the correct response?',
        choices: [
          {
            text: 'Prescribe anyway; Glucksberg recognized a constitutional right to assisted suicide',
            feedback:
              'Glucksberg held the opposite: there is no fundamental liberty interest in assisted suicide.',
          },
          {
            text: 'Decline to prescribe, explore the suffering behind the request, and maximize palliative and hospice care',
            correct: true,
            feedback:
              'Without a state law it is not legal. Vacco v. Quill upheld the line between letting die and assisting death, and palliative options remain.',
          },
          {
            text: 'Offer palliative sedation as an equivalent option to end life',
            feedback:
              'Palliative sedation is for refractory symptoms and must never be intended to cause death.',
          },
        ],
      },
    ],
    takeaway:
      'Withholding equals withdrawing. The evidence needed for a surrogate’s report of wishes varies by state (Cruzan). Palliative sedation is judged by intent and last resort. MAID is legal only where state law allows (13 states plus DC as of Dec 2026).',
    src: ['ama-53', 'cruzan', 'ama-56'],
  },

  // ─────────────────────────────────────────── research
  {
    id: 'case-research',
    topic: 'research',
    title: 'The pediatric asthma study goes to the IRB',
    setting: "Children's hospital IRB pre-review meeting, Tuesday",
    steps: [
      {
        prompt:
          'Part A of the study draws one extra blood tube from healthy 8- to 12-year-olds during a routine venipuncture to build reference ranges. Which Subpart D category, and what permissions?',
        choices: [
          {
            text: '46.406: both parents must give permission',
            feedback:
              'An extra tube during a routine draw is minimal risk. The both-parent rule applies to 46.406 and 46.407.',
          },
          {
            text: '46.404 minimal risk: the child’s assent plus permission of one parent',
            correct: true,
            feedback:
              'Minimal-risk pediatric research is approvable under 46.404, and one parent’s permission may suffice.',
          },
          {
            text: 'Exempt, because children are not identified',
            feedback:
              'The study collects new biospecimens from children, which is not one of the exempt categories as written.',
          },
          {
            text: 'Parental permission only; children under 12 cannot assent',
            feedback:
              'Children capable of assent should give it. Assent must be affirmative; failure to object is not assent.',
          },
        ],
      },
      {
        prompt:
          'Part B adds research bronchoscopy with lavage in children with asthma. It offers no direct benefit, and the IRB judges it a minor increase over minimal risk. What must be true to approve it?',
        choices: [
          {
            text: 'Nothing beyond assent; risk categories apply only to drug trials',
            feedback: 'Subpart D applies to all HHS-regulated research involving children.',
          },
          {
            text: 'It must offer a prospect of direct benefit to each child',
            feedback:
              'That is 46.405. Part B has no direct benefit, so it falls under 46.406 or not at all.',
          },
          {
            text: 'It can be approved because the parents consent, whatever the risk',
            feedback:
              'Parental permission does not make any level of risk acceptable. The IRB must find the category criteria are met.',
          },
          {
            text: '46.406: experiences reasonably commensurate with the children’s situation, knowledge of vital importance about their condition, assent, and permission of both parents unless an exception applies',
            correct: true,
            feedback:
              'Those are the 46.406 criteria. Both parents must permit unless one is deceased, unknown, incompetent, not reasonably available, or only one has custody.',
          },
        ],
      },
      {
        prompt:
          'Two other protocols arrive: an anonymous online survey of adult residents about burnout with no identifiers, and a phase 2 trial of a new inhaled drug. What level of review fits each?',
        choices: [
          {
            text: 'Survey: exempt under 46.104(d)(2); drug trial: full convened IRB review',
            correct: true,
            feedback:
              'Anonymous surveys of adults can be exempt under category 2. A trial of an investigational drug carries more than minimal risk and goes to the convened board.',
          },
          {
            text: 'Both exempt, because residents and patients are adults',
            feedback:
              'Adulthood alone does not make research exempt. The drug trial fits no exempt category.',
          },
          {
            text: 'Both need full board review, because all human research does',
            feedback:
              'The Common Rule exempts specified categories, including some surveys.',
          },
          {
            text: 'Survey: full board; drug trial: expedited, since the drug is inhaled',
            feedback:
              'The route of administration does not lower review level. An investigational drug trial is not expedited.',
          },
        ],
      },
      {
        prompt:
          'A fourth protocol reviews 5,000 past charts with identifiers to study asthma readmissions. Contacting patients for consent is impracticable. Which set of findings allows the IRB to waive consent?',
        choices: [
          {
            text: 'Consent would lower participation and bias the sample',
            feedback:
              'Lower enrollment is not one of the criteria. Waiver needs specific findings under 46.116(f)(3).',
          },
          {
            text: 'The data are already collected, so consent is never needed',
            feedback:
              'Identifiable data remain human-subjects research. Waiver still needs IRB findings.',
          },
          {
            text: 'No more than minimal risk; impracticable without the waiver; impracticable without identifiable data; no adverse effect on rights and welfare; information given afterward when appropriate',
            correct: true,
            feedback:
              'These are the five criteria of 46.116(f)(3).',
          },
          {
            text: 'The PI certifies that the study is important',
            feedback: 'Importance is not a waiver criterion, and the IRB, not the PI, makes the findings.',
          },
        ],
      },
      {
        prompt:
          'The phase 2 drug trial enrolls its first participant on March 2. When must it be registered on ClinicalTrials.gov, and what do journals expect?',
        data: [{ label: 'First participant enrolled', value: 'March 2' }],
        choices: [
          {
            text: 'Within 1 year of primary completion',
            feedback: 'One year after primary completion is the results deadline, not registration.',
          },
          {
            text: 'Only before publication',
            feedback:
              'ICMJE requires registration at or before first enrollment; journals can refuse late-registered trials.',
          },
          {
            text: 'Phase 2 trials do not need registration',
            feedback:
              'Applicable clinical trials of drugs exclude only phase 1. Phase 2 trials must register.',
          },
          {
            text: 'By law within 21 days of first enrollment (by March 23); ICMJE expects registration at or before first enrollment',
            correct: true,
            feedback:
              '42 CFR Part 11 sets 21 days. To publish in ICMJE journals, register before the first participant enrolls.',
          },
        ],
      },
    ],
    takeaway:
      'Children: 46.404 minimal risk (one parent), 46.405 direct benefit, 46.406 minor increase without benefit (both parents), 46.407 Secretary. Waiver needs all five 46.116(f)(3) findings. Register applicable trials within 21 days; journals want it before enrollment.',
    src: ['common-rule', 'ct-gov-rule', 'icmje'],
  },

  // ─────────────────────────────────────────── professionalism
  {
    id: 'case-professionalism',
    topic: 'professionalism',
    title: 'Labor, transfer, and a gift card',
    setting: 'Community hospital ED and labor and delivery, Saturday night',
    steps: [
      {
        prompt:
          'A 26-year-old at 39 weeks walks into the ED with contractions every 3 minutes. She is uninsured and asks to be sent to the county hospital 40 miles away. Registration wants to verify payment first. What comes first?',
        data: [{ label: 'Contractions', value: 'Every 3 min', flag: 'high' }],
        choices: [
          {
            text: 'Verify insurance, then decide on transfer',
            feedback:
              'EMTALA bars delaying screening or treatment to ask about payment or insurance.',
          },
          {
            text: 'Honor her wish and discharge her to drive to the county hospital',
            feedback:
              'She must first receive a medical screening exam, and in labor she is not stable for discharge.',
          },
          {
            text: 'Provide a medical screening exam now, whether or not she can pay',
            correct: true,
            feedback:
              'EMTALA requires an appropriate screening exam for anyone who comes to the ED, "whether or not eligible for benefits."',
          },
          {
            text: 'Call the county hospital to accept her before examining her',
            feedback: 'Screening comes first; it determines whether an emergency condition exists.',
          },
        ],
      },
      {
        prompt:
          'She is in active labor, 6 cm dilated, and still asks to go to the county hospital. Under EMTALA, when is she stabilized and what does a lawful transfer need?',
        choices: [
          {
            text: 'Stabilized only after delivery of child and placenta; transfer needs her written request after being told the risks (or physician certification), treatment to minimize risk, an accepting facility with space and staff, records, and qualified transport',
            correct: true,
            feedback:
              'Those are the elements of an appropriate transfer under 1395dd and 489.24.',
          },
          {
            text: 'She is stable once fetal heart tracing is normal; a phone call to the county hospital is enough',
            feedback:
              'A woman in labor is stabilized only after delivery of the child and the placenta, and transfer needs more than a phone call.',
          },
          {
            text: 'Transfer is never allowed during labor',
            feedback:
              'An appropriate transfer is allowed if its requirements are met, including on the patient’s written informed request.',
          },
          {
            text: 'Transfer is allowed once she signs a financial responsibility form',
            feedback: 'Financial forms have nothing to do with stabilization or transfer requirements.',
          },
        ],
      },
      {
        prompt:
          'She delivers at your hospital. Her newborn has respiratory distress needing a level III NICU, which your hospital does not have. The regional NICU hospital has open beds but declines because the family is uninsured. What applies?',
        choices: [
          {
            text: 'The NICU hospital may decline; EMTALA binds only the sending hospital',
            feedback:
              'Hospitals with specialized capabilities may not refuse an appropriate transfer when they have capacity, under 1395dd(g).',
          },
          {
            text: 'A hospital with specialized capabilities such as a NICU must accept an appropriate transfer if it has capacity, ED or not',
            correct: true,
            feedback:
              'Refusing on payment grounds violates the recipient-hospital duty in 1395dd(g) and 489.24(f).',
          },
          {
            text: 'The NICU may decline because the baby was born at another hospital',
            feedback: 'Where the patient presented first does not remove the receiving hospital’s duty.',
          },
        ],
      },
      {
        prompt:
          'On Monday a pharmaceutical rep offers you several things. Which one is consistent with AMA Opinion 9.6.2?',
        choices: [
          {
            text: 'A $100 gift card "for your time"',
            feedback: 'Cash and cash equivalents should be refused.',
          },
          {
            text: 'A dinner contingent on attending a talk about their product and sharing your prescribing data',
            feedback: 'Gifts with strings attached should be refused.',
          },
          {
            text: 'Travel and lodging at a resort meeting for attendees',
            feedback: 'This is neither of minimal value nor of benefit to patients.',
          },
          {
            text: 'A low-cost anatomic model you can use to teach patients',
            correct: true,
            feedback:
              'AMA 9.6.2 allows only in-kind items of minimal value that benefit patients.',
          },
        ],
      },
    ],
    takeaway:
      'EMTALA: screen without asking about payment; labor is stable only after delivery of child and placenta; transfers need consent or certification plus an accepting facility, records and transport; specialized hospitals with capacity must accept. Accept only minimal-value gifts that benefit patients.',
    src: ['emtala-statute', 'emtala-489', 'ama-962'],
  },

  // ─────────────────────────────────────────── integrated 1
  {
    id: 'case-int-1',
    topic: 'consent',
    title: 'Integrated: the 16-year-old and the STI test',
    setting: 'Adolescent clinic, Thursday after school',
    steps: [
      {
        prompt:
          'A 16-year-old comes alone with dysuria and asks to be tested and treated for STIs without her parents knowing. Can she consent herself?',
        choices: [
          {
            text: 'No; minors always need parental consent for non-emergency care',
            feedback:
              'All 50 states and DC let minors consent to STI services, though some set a minimum age.',
          },
          {
            text: 'Only if she is emancipated',
            feedback:
              'Emancipation is one route, but state minor-consent laws for STI services apply without it.',
          },
          {
            text: 'Yes; every state and DC allows minors to consent to STI testing and treatment, though age limits and details vary by state',
            correct: true,
            feedback:
              'Per Guttmacher (August 2026), 8 states set a minimum age; the other 42 and DC allow it at any age. Check your state.',
          },
        ],
      },
      {
        prompt:
          'Her mother later calls the clinic and asks for the visit notes, saying that as a parent she is her daughter’s personal representative under HIPAA. What controls?',
        choices: [
          {
            text: 'Parents are always personal representatives of minors under HIPAA',
            feedback:
              'HIPAA makes exceptions when the minor lawfully consents to care without parental consent.',
          },
          {
            text: 'HIPAA forbids any parental access to a minor’s records',
            feedback:
              'HIPAA does not create a blanket ban; state or other law can permit or require parental access.',
          },
          {
            text: 'Give the records if the mother pays for the visit',
            feedback: 'Payment does not determine personal-representative status.',
          },
          {
            text: 'Because she lawfully consented herself, the mother is generally not her personal representative for this care; state law controls access, and where it is silent, a licensed professional uses judgment',
            correct: true,
            feedback:
              'That is 164.502(g)(3). State or other law, including case law, decides whether a parent may or must get access.',
          },
        ],
      },
      {
        prompt:
          'The state where you practice lets physicians inform parents of a minor’s STI treatment but does not require it. What does that mean for you?',
        choices: [
          {
            text: 'Disclosure is at your discretion; weigh her safety and willingness to return, discuss it with her, and follow your state’s exact rule',
            correct: true,
            feedback:
              'About 14 states permit informing parents about STI care, and a few require it only in specific circumstances. Permission is not an obligation.',
          },
          {
            text: 'You must inform the parents',
            feedback: 'A permissive law allows disclosure; it does not mandate it.',
          },
          {
            text: 'You may never inform the parents',
            feedback: 'In a permissive state the law allows you to inform them if you judge it appropriate.',
          },
          {
            text: 'HIPAA overrides the state law, so the rule does not matter',
            feedback:
              'HIPAA defers to state law on parental access to a minor’s information.',
          },
        ],
      },
      {
        prompt: 'She also asks for contraception. What is the state of the law?',
        choices: [
          {
            text: 'Every state requires parental consent for contraception under 18',
            feedback: 'Only 2 states (Texas and Idaho) require parental consent; most do not.',
          },
          {
            text: 'Contraception is federal law, so the rules are identical everywhere',
            feedback: 'Minors’ consent to contraception is set by state law and varies.',
          },
          {
            text: 'It varies by state: 23 states plus DC explicitly allow minors to consent, 16 allow it in specific circumstances, 2 (Texas and Idaho) require parental consent, and the rest have no explicit policy',
            correct: true,
            feedback:
              'Know your state’s rule; where no explicit policy exists, mature-minor doctrine and clinic policy matter.',
          },
        ],
      },
    ],
    takeaway:
      'Minors can consent to STI care in every state (details vary). When a minor lawfully consents, the parent is generally not her HIPAA personal representative for that care, and state law decides parental access.',
    src: ['guttmacher-minors', 'guttmacher-contra', 'hipaa-502'],
  },

  // ─────────────────────────────────────────── integrated 2
  {
    id: 'case-int-2',
    topic: 'consent',
    title: 'Integrated: blood refused, child and adult',
    setting: 'Level I trauma center ED and surgical ICU, Sunday',
    steps: [
      {
        prompt:
          'A 7-year-old with a splenic laceration is in hemorrhagic shock after a bike crash. Her parents, who are Jehovah’s Witnesses, refuse blood. Hemoglobin is falling despite crystalloid. What do you do?',
        data: [
          { label: 'Hemoglobin', value: '5.8 g/dL', flag: 'low' },
          { label: 'Blood pressure', value: '68/40 mm Hg', flag: 'low' },
        ],
        choices: [
          {
            text: 'Respect the parents’ refusal as you would an adult’s',
            feedback:
              'Parents may become martyrs themselves, but per Prince v. Massachusetts they may not make martyrs of their children.',
          },
          {
            text: 'Use all blood-sparing measures, but transfuse if needed to prevent death, and engage the hospital’s legal process for state authorization',
            correct: true,
            feedback:
              'The AAP (2013) holds that when treatment will likely prevent death or serious disability, the child must be protected and the state may intervene.',
          },
          {
            text: 'Wait for a court order before giving any blood, even if she arrests',
            feedback:
              'Delaying lifesaving treatment until a hearing risks the child’s death. Emergency treatment should not wait on the legal process.',
          },
          {
            text: 'Ask the 7-year-old to decide',
            feedback:
              'A young child cannot make this life-or-death decision. Her assent matters, but the decision rests on protecting her.',
          },
        ],
      },
      {
        prompt:
          'Later, a 35-year-old Jehovah’s Witness with a bleeding duodenal ulcer refuses transfusion. She is alert, understands she may die, and explains her faith-based reasons consistently. What do you do?',
        data: [{ label: 'Hemoglobin', value: '6.4 g/dL', flag: 'low' }],
        choices: [
          {
            text: 'Transfuse under the emergency exception',
            feedback:
              'The emergency exception covers patients who cannot consent, not a capable adult who refuses.',
          },
          {
            text: 'Get a psychiatry consult to override her religious belief',
            feedback:
              'A religious belief is not a sign of incapacity. She demonstrates all four abilities.',
          },
          {
            text: 'Respect her refusal, document capacity and the informed refusal, and maximize acceptable alternatives',
            correct: true,
            feedback:
              'A capable adult has the right to determine what is done with her own body (Schloendorff), including refusing lifesaving treatment.',
          },
          {
            text: 'Ask her husband to consent instead',
            feedback: 'A surrogate has no role while the patient has capacity.',
          },
        ],
      },
      {
        prompt:
          'She becomes unconscious. She carries a signed card refusing blood, and her husband confirms her wishes. What now?',
        choices: [
          {
            text: 'Transfuse; unconscious patients receive emergency care by implied consent',
            feedback:
              'Implied consent assumes the patient would want treatment. Here you know she refused it.',
          },
          {
            text: 'Honor the refusal: her capable, documented wishes guide care through substituted judgment',
            correct: true,
            feedback:
              'Under AMA 2.1.2, decisions for a patient without capacity follow her known wishes. Her card and recent capable refusal are clear evidence.',
          },
          {
            text: 'Transfuse because the husband might be pressuring her',
            feedback:
              'Her own capable refusal minutes earlier, not his, is the evidence of her wishes.',
          },
        ],
      },
    ],
    takeaway:
      'Parents cannot refuse lifesaving treatment for their child (Prince; AAP 2013): treat and involve the state. A capable adult may refuse blood, and that known refusal still governs when she loses capacity.',
    src: ['prince', 'aap-religion', 'schloendorff'],
  },

  // ─────────────────────────────────────────── integrated 3
  {
    id: 'case-int-3',
    topic: 'privacy',
    title: 'Integrated: the threat in the therapy session',
    setting: 'Outpatient psychiatry clinic, Friday 4 pm',
    steps: [
      {
        prompt:
          'A 34-year-old in therapy says he bought a gun and plans to shoot his ex-partner this weekend. He names her and her address. Under Tarasoff, what is the duty?',
        choices: [
          {
            text: 'Use reasonable care to protect the identifiable victim: warn her or those likely to tell her, notify police, or take other reasonable steps such as hospitalization',
            correct: true,
            feedback:
              'Tarasoff framed it as a duty to protect, which warning is one way to meet.',
          },
          {
            text: 'Keep it confidential; therapy disclosures are absolutely privileged',
            feedback:
              'Tarasoff held that "the protective privilege ends where the public peril begins."',
          },
          {
            text: 'Only to document the threat in the chart',
            feedback: 'Documentation does not protect the person at risk.',
          },
          {
            text: 'Call his employer to warn them',
            feedback:
              'The disclosure must go to someone able to prevent the harm, such as the target or police, not an uninvolved party.',
          },
        ],
      },
      {
        prompt: 'A colleague says, "Tarasoff is California law, so it does not apply here." What is accurate?',
        choices: [
          {
            text: 'Correct; no other state has a duty',
            feedback:
              'Most states impose either a mandatory or permissive duty.',
          },
          {
            text: 'Every state now has the same mandatory duty',
            feedback: 'States differ; some have permissive duties and a few none.',
          },
          {
            text: 'It varies by state: in NCSL’s 2022 table, 27 states are mandatory, 16 states plus DC permissive, 3 split by profession and 3 have no duty; know your state’s statute',
            correct: true,
            feedback:
              'In a mandatory state you must act when the statute’s conditions are met; in a permissive state you may disclose. Counts are our tally of NCSL’s 2022 table.',
          },
        ],
      },
      {
        prompt: 'Does HIPAA block warning the ex-partner or calling police?',
        choices: [
          {
            text: 'Yes; disclosures without authorization are never allowed for mental health records',
            feedback:
              'HIPAA permits disclosure without authorization in specified situations, including serious threats.',
          },
          {
            text: 'No; 164.512(j) permits disclosure if you believe in good faith it is necessary to prevent or lessen a serious and imminent threat, to a person reasonably able to prevent it',
            correct: true,
            feedback:
              'Warning the target or police fits 512(j). HIPAA permits it; state law decides whether you must.',
          },
          {
            text: 'Only with a court order',
            feedback: 'A court order is one route for disclosure, but 512(j) needs none.',
          },
          {
            text: 'Only if he signs an authorization first',
            feedback: 'An authorization is not required for a 512(j) disclosure.',
          },
        ],
      },
      {
        prompt: 'When you call police, what should you share?',
        choices: [
          {
            text: 'His full psychiatric record so they understand the context',
            feedback:
              'Share what is needed to prevent the harm, not the whole chart.',
          },
          {
            text: 'Nothing identifying; describe an anonymous threat',
            feedback:
              'An anonymous report may not let police prevent the harm. Identifying the patient and the target is necessary here.',
          },
          {
            text: 'The patient’s identity, the threat, the weapon, the target and her location, and what you know about timing',
            correct: true,
            feedback:
              'That is the information needed to prevent or lessen the threat. Document what you disclosed and why.',
          },
        ],
      },
    ],
    takeaway:
      'Tarasoff: a serious threat to an identifiable person triggers a duty to protect, mandatory or permissive depending on the state. HIPAA 164.512(j) permits good-faith disclosure to someone able to prevent a serious and imminent threat; share what is needed to prevent harm.',
    src: ['tarasoff', 'ncsl-duty', 'hipaa-512'],
  },

  // ─────────────────────────────────────────── integrated 4
  {
    id: 'case-int-4',
    topic: 'safety',
    title: 'Integrated: the asthma action plan project',
    setting: 'Pediatric hospital medicine QI meeting, monthly',
    steps: [
      {
        prompt:
          'Residents want more children admitted for asthma to leave with a written asthma action plan. Under the Model for Improvement, which question set frames the project?',
        choices: [
          {
            text: 'Who made the error? How do we retrain them? When will it stop?',
            feedback: 'QI focuses on systems and measurable change, not individual blame.',
          },
          {
            text: 'What do the guidelines say? What does the literature show? Is it significant?',
            feedback:
              'Those are research questions. QI asks about aims, measures and changes tested in practice.',
          },
          {
            text: 'What are we trying to accomplish? How will we know a change is an improvement? What changes can we make that will result in improvement?',
            correct: true,
            feedback:
              'These three questions, then PDSA cycles to test changes, are the Model for Improvement.',
          },
          {
            text: 'What is our p-value? What is our sample size? What is the control group?',
            feedback:
              'QI judges change over time on run or control charts rather than with a single hypothesis test.',
          },
        ],
      },
      {
        prompt:
          'Baseline median is 62%. After the first PDSA change (a plan template in the discharge order set), weekly results are shown. What does the run chart show?',
        data: [
          { label: 'Baseline median', value: '62%' },
          { label: 'Weeks 13 to 19', value: '66, 64, 70, 68, 71, 69, 73%', flag: 'high' },
        ],
        choices: [
          {
            text: 'A shift: 7 consecutive points above the median (6 or more is a signal)',
            correct: true,
            feedback:
              'A shift needs at least 6 consecutive points on one side of the median. Seven qualify, suggesting non-random change.',
          },
          {
            text: 'No signal until a statistical test is significant',
            feedback: 'Run chart rules are the test. A shift is a signal of non-random variation.',
          },
          {
            text: 'A trend, because the values go up overall',
            feedback:
              'A trend needs 5 or more consecutive points each rising (or falling). 66 then 64 breaks that run.',
          },
          {
            text: 'An astronomical point at 73%',
            feedback:
              'An astronomical point is a clearly unusual single value. 73% fits the new pattern.',
          },
        ],
      },
      {
        prompt:
          'On another unit, four consecutive weekly points rise: 58, 60, 63, 65%. The nurse manager calls it a trend. Is it?',
        choices: [
          {
            text: 'Not yet: a trend needs 5 or more consecutive points going up; keep plotting',
            correct: true,
            feedback:
              'Four points can rise by chance. Apply the rule rather than eyeballing.',
          },
          {
            text: 'Yes; any rise across consecutive weeks is a trend',
            feedback: 'A trend needs 5 or more consecutive increasing points, not 4.',
          },
          {
            text: 'Yes, because the last value is the highest',
            feedback: 'One high value is not a run chart signal.',
          },
        ],
      },
      {
        prompt: 'Teaching families with the plan adds time on discharge day. Which balancing measure should you track?',
        choices: [
          {
            text: 'Percentage of discharges with a completed plan',
            feedback: 'That is the process measure the project is trying to improve.',
          },
          {
            text: 'Asthma readmissions within 30 days',
            feedback:
              'Readmissions are an outcome measure the plan aims to improve, not a measure of new problems it might create.',
          },
          {
            text: 'Number of plan templates printed',
            feedback: 'Counting printouts does not show whether the change causes harm elsewhere.',
          },
          {
            text: 'Time from discharge order to departure',
            correct: true,
            feedback:
              'Balancing measures watch for new problems elsewhere. Longer discharge times would be an unintended cost of the change.',
          },
        ],
      },
      {
        prompt:
          'Plans are getting lost at shift change. The team adopts I-PASS. What did the multicenter I-PASS study (Starmer, NEJM 2014) show?',
        data: [
          { label: 'Medical errors', value: '24.5 → 18.8 per 100 admissions' },
          { label: 'Preventable adverse events', value: '4.7 → 3.3 per 100 admissions' },
        ],
        choices: [
          {
            text: 'Fewer errors but much longer handoffs',
            feedback: 'Handoff time per patient was essentially unchanged (2.4 vs 2.5 minutes).',
          },
          {
            text: 'Medical errors fell 23% and preventable adverse events fell 30%, without longer handoffs',
            correct: true,
            feedback:
              'I-PASS (Illness severity, Patient summary, Action list, Situation awareness and contingency planning, Synthesis by receiver) cut errors without hurting workflow.',
          },
          {
            text: 'No change in preventable adverse events',
            feedback: 'Preventable adverse events fell from 4.7 to 3.3 per 100 admissions; nonpreventable events were unchanged.',
          },
          {
            text: 'It eliminated all handoff errors',
            feedback: 'Errors fell substantially but did not disappear.',
          },
        ],
      },
    ],
    takeaway:
      'Model for Improvement: three questions, then PDSA. Run chart signals: shift = 6 or more points on one side of the median; trend = 5 or more consecutive rises or falls. Always track a balancing measure. Structured handoffs such as I-PASS reduce errors.',
    src: ['ihi-mfi', 'ihi-run', 'ipass'],
  },
];
