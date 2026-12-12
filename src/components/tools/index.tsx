import type { ReactElement } from 'react';
import { TestLab, Bayes, Cutoff, Nnt, Bathtub, TwoByTwo, CiSim, Power, Multiplicity } from './Stats';
import { DesignPicker, Timelines, NonInferiority, Confounding, LeadTime, BiasMatch, Forest, Km, Grade } from './Evidence';
import { PreventionSort, ScreenTable, Herd, EpiCurve, OutbreakSteps, Swiss, Hierarchy, JustCulture, RunChart } from './Systems';
import { Capacity, Surrogate, Minors, Disclose, Deid, Breach, EolSpectrum, Maid, ResearchTimeline, IrbRouter, PedsRisk, Emtala, Gifts } from './Ethics';

/** Every interactive tool, by the key topics use. */
export const TOOLS: Record<string, () => ReactElement> = {
  testlab: () => <TestLab />, bayes: () => <Bayes />, cutoff: () => <Cutoff />,
  nnt: () => <Nnt />, bathtub: () => <Bathtub />, twobytwo: () => <TwoByTwo />,
  cisim: () => <CiSim />, power: () => <Power />, multiplicity: () => <Multiplicity />,
  designpicker: () => <DesignPicker />, timelines: () => <Timelines />, noninferiority: () => <NonInferiority />,
  confounding: () => <Confounding />, leadtime: () => <LeadTime />, biasmatch: () => <BiasMatch />,
  forest: () => <Forest />, km: () => <Km />, grade: () => <Grade />,
  prevention: () => <PreventionSort />, screentable: () => <ScreenTable />,
  herd: () => <Herd />, epicurve: () => <EpiCurve />, steps: () => <OutbreakSteps />,
  swiss: () => <Swiss />, hierarchy: () => <Hierarchy />, justculture: () => <JustCulture />, runchart: () => <RunChart />,
  capacity: () => <Capacity />, surrogate: () => <Surrogate />, minors: () => <Minors />,
  disclose: () => <Disclose />, deid: () => <Deid />, breach: () => <Breach />,
  eolspectrum: () => <EolSpectrum />, maid: () => <Maid />,
  timeline: () => <ResearchTimeline />, irb: () => <IrbRouter />, pedsrisk: () => <PedsRisk />,
  emtala: () => <Emtala />, gifts: () => <Gifts />,
};
