/* M4 Real-time PCR: lesson content. Demo prototype. DRAFT: not yet fact-checked by an independent reviewer or signed off by faculty.
   Every [[ID]] is a reference in M4.refs; numbering is assigned by order of first appearance.
   Reference checks: PubMed, 5 December 2026 (see refs for what each one supports). */
window.M4 = {
  meta: {
    learner: 'Alex', learnerKey: 'alex', group: 'Methods', kicker: 'Methods · M4 · Simulator lesson',
    title: 'Real-time PCR',
    lede: 'Watch a reaction cross its threshold, then use the result to work out how much template you started with.',
    minutes: 40,
    objectives: [
      'Explain what Cq (Ct) measures and why a lower value means more starting template.',
      'Predict the Cq shift for a ten-fold change in template at a given efficiency.',
      'Read a standard curve and judge whether its efficiency looks plausible.',
      'Say why very low copy numbers make a result less precise.'
    ],
    lastReviewed: '5 December 2026 (draft)',
    reviewedBy: 'not yet reviewed by faculty; draft written with AI assistance; an independent AI fact-check was run in December 2026 and its findings were applied',
    verifiedOn: '5 December 2026',
    versions: [
      'MIQE guidelines: 2009 original and MIQE 2.0 (2025), which revises it',
      'dMIQE guidelines: 2020 update',
      'ELN recommendations for chronic myeloid leukemia: 2025 (clinical) and 2023 (laboratory)',
      'HGNC gene-fusion nomenclature: 2021'
    ]
  },

  refs: {
    MIQE2: { title: 'MIQE 2.0: Revision of the Minimum Information for Publication of Quantitative Real-Time PCR Experiments Guidelines', authors: 'Bustin SA, Ruijter JM, van den Hoff MJB, et al.', journal: 'Clinical Chemistry', year: '2025', status: 'Current; revises the 2009 MIQE guidelines', pmid: '40272429', url: 'https://doi.org/10.1093/clinchem/hvaf043', open: false, supports: 'Cq term; controls; replicates and dilution series; limits of detection; apparent efficiency above 100%' },
    MIQE09: { title: 'The MIQE guidelines: minimum information for publication of quantitative real-time PCR experiments', authors: 'Bustin SA, Benes V, Garson JA, et al.', journal: 'Clinical Chemistry', year: '2009', status: 'Updated by MIQE 2.0; still the source for the Cq terminology', pmid: '19246619', url: 'https://doi.org/10.1373/clinchem.2008.112797', open: false, supports: 'Cq term; efficiency from the standard curve; efficiency of 100% as doubling; dilution-series design; controls' },
    CQ21: { title: 'Use and Misuse of Cq in qPCR Data Analysis and Reporting', authors: 'Ruiz-Villalba A, Ruijter JM, van den Hoff MJB', journal: 'Life (Basel)', year: '2021', status: 'Current review (not a guideline)', pmid: '34072308', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8229287/', open: true, supports: 'Threshold in the exponential phase; exponential growth model; effect of assumed efficiency; imprecision at low copy numbers' },
    EFFC21: { title: 'Efficiency Correction Is Required for Accurate Quantitative PCR Analysis and Reporting', authors: 'Ruijter JM, Barnewall RJ, Marsh IB, et al.', journal: 'Clinical Chemistry', year: '2021', status: 'Current', pmid: '33890632', url: 'https://doi.org/10.1093/clinchem/hvab052', open: false, supports: 'Cq depends strongly on amplification efficiency' },
    LIVAK: { title: 'Analysis of relative gene expression data using real-time quantitative PCR and the 2(-Delta Delta C(T)) Method', authors: 'Livak KJ, Schmittgen TD', journal: 'Methods', year: '2001', status: 'Current as the source for the 2^-ΔΔCT method', pmid: '11846609', url: 'https://doi.org/10.1006/meth.2001.1262', open: false, supports: 'The 2^-ΔΔCT relative quantification method' },
    PFAFFL: { title: 'A new mathematical model for relative quantification in real-time RT-PCR', authors: 'Pfaffl MW', journal: 'Nucleic Acids Research', year: '2001', status: 'Current as the source for efficiency-corrected relative quantification', pmid: '11328886', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC55695/', open: true, supports: 'Relative quantification that uses the measured efficiencies' },
    DMIQE: { title: 'The Digital MIQE Guidelines Update: Minimum Information for Publication of Quantitative Digital PCR Experiments for 2020', authors: 'dMIQE Group, Huggett JF', journal: 'Clinical Chemistry', year: '2020', status: 'Current; updates the 2013 dMIQE', pmid: '32746458', url: 'https://doi.org/10.1093/clinchem/hvaa125', open: false, supports: 'Partitioning and Poisson statistics in digital PCR; what dPCR still depends on' },
    ELN25: { title: '2025 European LeukemiaNet recommendations for the management of chronic myeloid leukemia', authors: 'Apperley JF, Milojkovic D, Cross NCP, et al.', journal: 'Leukemia', year: '2025', status: 'Current; supersedes the 2020 recommendations', pmid: '40646132', url: 'https://doi.org/10.1038/s41375-025-02664-w', open: true, supports: 'Reporting on the International Scale; response levels (MMR and MR4 thresholds) and control-gene requirements' },
    ELNLAB23: { title: 'European LeukemiaNet laboratory recommendations for the diagnosis and management of chronic myeloid leukemia', authors: 'Cross NCP, Ernst T, Branford S, et al.', journal: 'Leukemia', year: '2023', status: 'Current', pmid: '37794101', url: 'https://doi.org/10.1038/s41375-023-02048-y', open: true, supports: 'BCR::ABL1 measurement; conversion factors and calibrated reagents; control gene' },
    HUGHES06: { title: 'Monitoring CML patients responding to treatment with tyrosine kinase inhibitors: review and recommendations for harmonizing current methodology for detecting BCR-ABL transcripts and kinase domain mutations and for expressing results', authors: 'Hughes T, Deininger M, Hochhaus A, et al.', journal: 'Blood', year: '2006', status: 'Historical origin of the International Scale', pmid: '16522812', url: 'https://doi.org/10.1182/blood-2006-01-0092', open: true, supports: 'Origin of the International Scale and conversion-factor idea' },
    BRANFORD08: { title: 'Desirable performance characteristics for BCR-ABL measurement on an international reporting scale to allow consistent interpretation of individual patient response and comparison of response rates between clinical trials', authors: 'Branford S, Fletcher L, Cross NCP, et al.', journal: 'Blood', year: '2008', status: 'Primary validation of the International Scale', pmid: '18684859', url: 'https://doi.org/10.1182/blood-2008-04-150680', open: false, supports: 'Validation of the International Scale' },
    HGNC21: { title: 'HUGO Gene Nomenclature Committee (HGNC) recommendations for the designation of gene fusions', authors: 'Bruford EA, Antonescu CR, Carroll AJ, et al.', journal: 'Leukemia', year: '2021', status: 'Current', pmid: '34615987', url: 'https://doi.org/10.1038/s41375-021-01436-6', open: true, supports: 'The BCR::ABL1 notation' }
  },

  steps: [
    {
      key: 'welcome', label: 'Welcome', title: 'Welcome to real-time PCR',
      body: '<p>Real-time PCR watches a reaction while it runs. By the end of this lesson you will be able to read an amplification curve, predict how a ten-fold change in template moves it, and judge whether a standard curve looks plausible.</p>' +
        '<div class="keyrow"><div><b>About 40 min</b><span>in seven short steps, sources last</span></div><div><b>Three hands-on parts</b><span>a cycle player and two simulators</span></div><div><b>Five questions</b><span>with an explanation for each</span></div></div>',
      tutor: {
        say: 'Hi {name}. Think of this as a bench session at the instrument. I will point you to what to touch, and ask you to predict what will happen before it does. Nothing here can break.',
        do: ['Read the four goals on the next steps as you go; the last step checks each one.', 'Press the ? button at the top any time to replay the quick tour.'],
        ask: { q: 'Before we start: if a sample has more starting template, do you expect its curve to cross the threshold earlier or later?', a: 'Earlier. More copies at the start means the signal reaches the threshold in fewer cycles. That is the whole idea. The rest of the lesson makes it quantitative.' },
        next: 'Next is the idea, with a player that runs the reaction one cycle at a time.'
      }
    },
    {
      key: 'idea', label: 'Learn', title: 'The idea: copies, signal and threshold', widget: 'cycles', widgetFirst: true,
      body: '<p>The instrument measures fluorescence in every cycle, so you can watch the reaction as it happens instead of looking only at the end. [[CQ21]]</p>' +
        '<p>The cycle at which a reaction\'s fluorescence crosses the threshold is the <strong>quantification cycle, Cq</strong>. Many instruments report it as Ct; Cp and TOP are other manufacturers\' terms for the same quantity, and MIQE recommends Cq. [[MIQE09]] [[MIQE2]] The numeric value depends on how the instrument determines it, so compare values only from the same run and settings. [[CQ21]] This lesson says Cq in the text and shows Ct in the simulator.</p>' +
        '<p>The signal is corrected for baseline. [[MIQE2]] The threshold belongs in the exponential phase, where each cycle multiplies the product by a roughly constant factor. A threshold set too high, where efficiency is already falling, biases Cq upward. [[CQ21]]</p>' +
        '<p>In that phase the amount of template follows <strong>N = N<sub>0</sub> × (1 + E)<sup>n</sup></strong>, where E is the efficiency written as a fraction. (Some papers write the fold increase per cycle instead, 2 for a perfect reaction; here a perfect reaction is E = 1.) An efficiency of 100% (E = 1) means the amount doubles every cycle. [[MIQE09]] A reaction that starts with more template therefore reaches any given signal earlier, and a lower Cq means more starting template.</p>' +
        '<div class="callout"><strong>Worth remembering</strong>At 100% efficiency a ten-fold difference in template is about 3.3 cycles, because 2<sup>3.3</sup> is about 10. At 90% it is about 3.6 cycles.</div>',
      tutor: {
        say: 'Watch the player. The copies double every cycle at 100% efficiency, yet in this simulation the signal sits near zero for a long time. You only see it once the product has built up a long way. Then it climbs fast.',
        do: ['Press Run with 100% efficient selected and watch the copy count.', 'Press Reset, choose 80% efficient and Run again.', 'Note the cycle at which the dashed threshold line is crossed in each case.'],
        ask: { q: 'Why does the 80% curve cross the threshold later, even though both start with 100 copies?', a: 'Each cycle adds less than a doubling, so the copy number grows more slowly and needs more cycles to reach the same signal. Cq depends on the efficiency as well as on the starting amount. [[EFFC21]]' },
        next: 'Next you move the controls yourself.'
      }
    },
    {
      key: 'try', label: 'Try it', title: 'Try it: one reaction', widget: 'sim1', widgetFirst: true,
      body: '<p>Change the three controls one at a time and watch the curve and the Ct. This is an idealized model: it assumes a constant efficiency and a smooth plateau, and real reactions are messier.</p>' +
        '<div class="callout"><strong>About this simulator</strong>The curve is generated from the equation in the Learn step, with a simple saturating plateau. It is not measured data. It ignores reagent depletion, and the efficiency it reports does not depend on the threshold, so it cannot show the bias from a threshold set too high.</div>',
      tutor: {
        say: 'Change one thing at a time and say out loud what you expect before you move it. That habit is what makes you quick at reading real curves.',
        do: ['Set efficiency to 100% and starting copies to about 100. Note the Ct.', 'Drop the copies ten-fold. How many cycles did the Ct move?', 'Lower efficiency to 85% and repeat. Did the shift grow or shrink?', 'Raise the threshold towards the top of the curve. Ct gets later. In a real run that high a threshold would sit where efficiency is already falling. [[CQ21]]'],
        ask: { q: 'At 100% efficiency, how many cycles does a ten-fold drop in template add?', a: 'About 3.3, because 2<sup>3.3</sup> is about 10. At lower efficiency it is more: about 3.6 cycles at 90%.' },
        next: 'Next: five dilutions at once, and the standard curve.'
      }
    },
    {
      key: 'explore', label: 'Explore', title: 'Explore: a ten-fold series and the standard curve', widget: 'sim2', widgetFirst: true,
      body: '<p>A standard curve plots Cq against the log<sub>10</sub> of the starting amount for a dilution series. Its slope gives the efficiency: <strong>E = 10<sup>−1/slope</sup> − 1</strong>. A slope of about −3.32 means 100%. [[MIQE09]]</p>' +
        '<p>Many laboratories use 90–110% (slope about −3.6 to −3.1) as a working window. That is common laboratory practice, not a MIQE requirement, and this lesson has no source for it. MIQE 2009 asks for slope, intercept, efficiency and r<sup>2</sup> to be reported (its essential versus desirable flags are awaiting faculty check); MIQE 2.0 says confidence intervals should be reported. [[MIQE09]] [[MIQE2]] An apparent efficiency above 100% is not physically possible when each cycle at most doubles the product, so it can point to a dilution or pipetting error, or to inhibition. [[MIQE2]] [[MIQE09]]</p><p>Standard-curve efficiency is sensitive to dilution error and to inhibition, and current guidance also recommends estimating efficiency from individual amplification curves. A window is a plausibility check, not proof that a curve can be trusted. [[EFFC21]] [[MIQE2]]</p>' +
        '<p>Design matters as much as the fit. MIQE 2.0 recommends a dilution series covering four to five orders of magnitude with at least three technical replicates per step. [[MIQE2]] (The 2009 guideline also gives a recommended range of orders of magnitude; the exact figure is not quoted here pending faculty check.) The 2009 guideline sets no r<sup>2</sup> cutoff. [[MIQE09]]</p>',
      tutor: {
        say: 'Each curve here starts with ten times more template than the one before. At any constant efficiency the points fall on a straight line; the spacing sets its slope, and 3.3 cycles per ten-fold step is the 100% case. The slope of that line gives your efficiency.',
        do: ['Look at the five curves and the spacing between them at 100% efficiency.', 'Lower efficiency to 80%. Watch the slope, the fitted efficiency and the chip change.', 'Turn on the offset switch. See how r<sup>2</sup> and the fitted efficiency move.', 'Find the lowest efficiency at which the chip still says it is within the window.'],
        ask: { q: 'A standard curve reports an efficiency of 112%. Is the reaction really more than doubling each cycle?', a: 'No. Each cycle at most doubles the product, so a value above 100% points to a problem with the dilutions or to inhibition, not to a super-efficient assay. [[MIQE2]]' },
        next: 'Now check yourself.'
      }
    },
    {
      key: 'check', label: 'Check', title: 'Check yourself', widget: 'quiz',
      body: '<p>Answer each question. After a wrong answer you can read the explanation and try again. Your first answer is the one that counts towards the score.</p>',
      tutor: {
        say: 'Take your time. If you get one wrong, do not just click through: read why, then change the simulator to see it for yourself. The goals at the bottom fill in as you answer.',
        do: ['Answer all five questions.', 'For any you miss, go back to Try it or Explore and reproduce the case.'],
        next: 'After this, one step that connects the curve to a clinical result.'
      }
    },
    {
      key: 'deeper', label: 'Go deeper', title: 'Go deeper: from the curve to a clinical result',
      body: '<h3>Controls</h3><ul>' +
        '<li>A <strong>no-template control</strong> shows whether reagents or the environment are contaminated. Amplification in it can invalidate the run; in a diagnostic assay a detectable signal means the run should not be reported. [[MIQE2]]</li>' +
        '<li>For RNA assays, a <strong>no-RT control</strong> shows whether residual genomic DNA could amplify. [[MIQE2]] [[MIQE09]]</li>' +
        '<li><strong>Inhibition</strong> shifts Cq and distorts quantities. A dilution series or an added spike-in can reveal it. [[MIQE09]] [[MIQE2]]</li></ul>' +
        '<h3>Comparing samples</h3><p>The 2<sup>−ΔΔCq</sup> method compares a target with a reference gene. [[LIVAK]] It assumes the two amplify with similar efficiency, and results can mislead if they do not. [[LIVAK]] [[CQ21]] Efficiency-corrected models use the measured efficiencies instead. [[PFAFFL]] The correction matters because Cq depends strongly on efficiency. [[EFFC21]]</p>' +
        '<h3>A clinical example: BCR::ABL1 in CML</h3><p>BCR::ABL1 transcripts are measured by RT-qPCR against a control gene and reported as BCR::ABL1 percent on the <strong>International Scale (IS)</strong>. [[ELNLAB23]] [[ELN25]] A laboratory-specific conversion factor, or a validated kit or reagent calibrated to the WHO standard, aligns a laboratory\'s results with the scale. [[ELNLAB23]] The conversion-factor idea began with [[HUGHES06]] and was validated across laboratories by [[BRANFORD08]]. On the IS, 100% is the IRIS standardized baseline, not the patient\'s own diagnostic value. ≤1% is MR2 (equivalent to a complete cytogenetic response), ≤0.1% is major molecular response (MMR, often called MR3) and ≤0.01% is MR4: 2, 3 and 4 logs below that baseline. [[ELNLAB23]] [[ELN25]] The fusion is written BCR::ABL1 under current HGNC recommendations. [[HGNC21]] This is the link to module H2.</p>' +
        '<h3>Digital PCR</h3><p>Digital PCR splits the reaction into partitions and applies Poisson statistics to the positive and negative partitions to give a copy concentration, with no Cq-against-standard-curve step. It still depends on thresholding and sample preparation. [[DMIQE]] In CML, response levels for digital PCR are given on the same IS scale in current ELN recommendations. [[ELN25]] Module M5 covers it.</p>' +
        '<h3>Limits</h3><p>There is no single Cq cutoff that suits every assay. At about ten copies per reaction or fewer, chance variation in how many molecules end up in each reaction makes results imprecise, so replicates are needed. [[CQ21]] The limit of detection and the lowest quantifiable level are established for each assay during validation. [[MIQE2]]</p>',
      tutor: {
        say: 'Everything so far was the principle. Here is how it shows up on a clinical report, {name}. Pay attention to the control gene and the conversion factor: they allow approximate comparison between laboratories. Some bias remains, which is why validation and ongoing calibration matter. [[BRANFORD08]] [[ELNLAB23]]',
        do: ['Read the controls list and find which one tests for reagent or environmental contamination.', 'Read the BCR::ABL1 paragraph and write down what the International Scale lets a laboratory do.'],
        ask: { q: 'A report gives BCR::ABL1 at 0.05% on the International Scale, with adequate control-gene numbers. What is the deepest standard response level reached?', a: 'Major molecular response (MMR, ≤0.1% IS, often called MR3). It is not MR4, which needs ≤0.01% IS and enough control-gene transcripts. Each level in the ELN table has a minimum control-gene count (at least 10,000 ABL1 for MMR and MR4). The response level is only as good as the control-gene count behind it. [[ELN25]] [[ELNLAB23]]' },
        next: 'The last step lists every source behind the lesson.'
      }
    },
    {
      key: 'sources', label: 'Sources', title: 'Sources and review status', widget: 'sources', body: ''
    }
  ],

  quiz: [
    { id: 'q1', obj: 0, q: 'In the same run, with the same threshold, sample B crosses it 3.3 cycles earlier than sample A. Both reactions are 100% efficient. How much more starting template does B have?', opts: ['About 2-fold', 'About 10-fold', 'About 100-fold', 'It cannot be told from Cq alone'], correct: 1, why: 'At 100% efficiency each cycle doubles the product, so 3.3 cycles is 2<sup>3.3</sup>, about 10-fold. [[MIQE09]]' },
    { id: 'q2', obj: 1, q: 'Efficiency falls from 100% to 90%. A ten-fold difference in template now shifts Cq by about:', opts: ['3.3 cycles, unchanged', 'About 2.9 cycles', 'About 3.6 cycles', 'About 10 cycles'], correct: 2, why: 'The shift is ln 10 / ln(1 + E). At E = 0.9 that is about 3.6 cycles. Lower efficiency spreads the same ten-fold difference over more cycles. [[CQ21]]' },
    { id: 'q3', obj: 2, q: 'A standard curve has a slope of −3.15. What efficiency is that, and where does it sit against the usual 90–110% working window?', opts: ['About 108%, inside the window near the top', 'About 92%, inside the window near the bottom', 'About 140%, well outside the window', 'About 100%, exactly doubling each cycle'], correct: 0, why: 'E = 10<sup>1/3.15</sup> − 1, about 1.08, so about 108%. That is inside the window many laboratories use. The window is common practice, not a MIQE requirement. [[MIQE09]]' },
    { id: 'q4', obj: 2, q: 'A laboratory\'s standard curve gives an efficiency of 120%. What is the most reasonable first suspicion?', opts: ['The assay is unusually efficient', 'The primers are good enough to beat a doubling', 'The instrument has added extra cycles', 'A dilution or pipetting error, or inhibition'], correct: 3, why: 'Each cycle at most doubles the product, so an efficiency above 100% points to a problem with the dilutions, or to inhibition, rather than to a super-efficient assay. [[MIQE2]]' },
    { id: 'q5', obj: 3, q: 'A sample has a very late Cq and only a few copies per reaction. Which statement is best?', opts: ['Report the quantity to three significant figures, because the instrument gives a precise Cq', 'Subtract the no-template control Cq from the sample Cq to correct for the background', 'Chance variation in molecules per reaction makes it imprecise, so use replicates and validated limits', 'Any Cq after 35 is negative, whatever the assay and whatever the target'], correct: 2, why: 'At very low copy numbers the number of molecules per reaction varies by chance, so results are imprecise. Replicates help, and limits come from validating the assay. No single Cq cutoff fits every assay, and specific amplification counts as positive whatever the Cq. [[CQ21]] [[EFFC21]] [[MIQE2]]' }
  ]
};
