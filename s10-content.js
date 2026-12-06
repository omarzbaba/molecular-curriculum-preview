/* S10 Circulating tumor DNA: uses and limits (clonal hematopoiesis, resistance, MRD, pre-analytics): lesson content. Demo prototype.
   DRAFT: not yet reviewed by faculty. Every [[ID]] is a reference in LESSON.refs; numbering is by first appearance.
   Reference checks: PubMed records (abstracts) read 6 December 2026. No full text was read for this lesson; each reference says so.
   Where a statement has no source in this lesson, the text says so. All lab cases are synthetic: fictional genes, counts and phenotypes. */
window.LESSON = {
  meta: {
    id: 'S10', learner: 'Alex', learnerKey: 'alex', group: 'Solid tumor', kicker: 'Solid tumor · S10 · Simulator lesson',
    title: 'Circulating tumor DNA: what a plasma report can and cannot tell you',
    lede: 'Read synthetic plasma reports, separate tumor-derived variants from clonal hematopoiesis, and decide when a negative result, a low allele fraction or a late-processed tube limits what you can say.',
    minutes: 60,
    objectives: [
      'Say what a plasma (ctDNA) result is used for in advanced disease and early disease, and why a negative result needs care.',
      'Tell genotyping from molecular residual disease (MRD) testing, and tumor-informed from tumor-agnostic designs.',
      'Explain clonal hematopoiesis (CH) as a source of plasma variants, and use a matched white-blood-cell result to separate it from tumor.',
      'Name the pre-analytic factors the lesson sources address and work out why a low allele fraction can be missed by sampling alone.',
      'Read serial plasma results for resistance monitoring, and say what the evidence read here does and does not support.'
    ],
    lastReviewed: '6 December 2026 (draft)',
    reviewedBy: 'not yet reviewed by faculty; draft written with AI assistance. An independent AI fact-check was run in December 2026 and its findings were applied. Only PubMed abstracts were read, never full texts or guideline documents, so every number below is as stated in the abstract',
    verifiedOn: '6 December 2026',
    versions: [
      'ESMO Precision Medicine Working Group recommendations on ctDNA assays, published August 2022; abstract only read. Newer ESMO, ASCO/CAP, IASLC or NCCN documents may have changed these positions; check them before relying on any recommendation here',
      'An ASCO/CAP joint review of ctDNA (2018) exists, but I could not retrieve it in PubMed in this session and did not read it',
      'No FDA or other regulatory documents, and no laboratory pre-analytic guideline (for example the sample-handling guidance of any professional body), were read for this lesson',
      'Primary studies read at abstract level: 2014 (three), 2017, 2019 (two), 2020, 2022 (Tie) and 2023, listed in the Sources step',
      'This lesson covers solid-tumor plasma testing. Hematologic MRD (H1) and germline testing (G8) are other lessons. D4 covers variant databases and S3 covers mismatch repair and colorectal markers; this lesson does not repeat them'
    ]
  },

  refs: {
    PASCUAL22: { short: 'Pascual 2022', title: 'ESMO recommendations on the use of circulating tumour DNA assays for patients with cancer: a report from the ESMO Precision Medicine Working Group', authors: 'Pascual J, et al. (ESMO Precision Medicine Working Group)', journal: 'Annals of Oncology', year: '2022', status: 'Society recommendations; abstract read (PubMed). Full text and the recommendation tables were NOT read. The abstract reflects the state of evidence in 2022', pmid: '35809752', url: 'https://pubmed.ncbi.nlm.nih.gov/35809752/', open: false, supports: 'Validated, sensitive ctDNA assays have utility for actionable mutations in advanced cancer; tissue still preferred for many patients because of limits for fusions and copy number; reflex tumour testing after a non-informative ctDNA result because of false negatives; MRD or molecular relapse has high evidence of clinical validity but was not recommended for routine use because of no evidence of clinical utility; resistance monitoring and early response change are research applications' },
    BETT14: { short: 'Bettegowda 2014', title: 'Detection of circulating tumor DNA in early- and late-stage human malignancies', authors: 'Bettegowda C, et al.', journal: 'Science Translational Medicine', year: '2014', status: 'Primary study (640 patients, digital PCR approaches); abstract read (PubMed)', pmid: '24553385', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4017867/', open: true, supports: 'ctDNA detectable in more than 75% of advanced pancreatic, ovarian, colorectal, bladder, gastroesophageal, breast, melanoma, hepatocellular and head and neck cancers, and in less than 50% of primary brain, renal, prostate or thyroid cancers; in localized disease 73%, 57%, 48% and 50% for colorectal, gastroesophageal, pancreatic and breast; KRAS detection sensitivity 87.2% and specificity 99.2% in 206 metastatic colorectal cancers; 23 of 24 (96%) patients relapsing after EGFR blockade acquired one or more MAPK pathway mutations' },
    OXNARD14: { short: 'Oxnard 2014', title: 'Noninvasive detection of response and resistance in EGFR-mutant lung cancer using quantitative next-generation genotyping of cell-free plasma DNA', authors: 'Oxnard GR, Paweletz CP, Kuang Y, et al.', journal: 'Clinical Cancer Research', year: '2014', status: 'Primary study (droplet digital PCR; prospective erlotinib trial); abstract read (PubMed)', pmid: '24429876', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3959249/', open: true, supports: 'Reference-range thresholds gave 100% specificity; sensitivity improved in specimens with optimal cfDNA concentrations; EGFR T790M levels rose before objective progression, up to 16 weeks before radiographic progression in this study' },
    REINERT19: { short: 'Reinert 2019', title: 'Analysis of plasma cell-free DNA by ultradeep sequencing in patients with stages I to III colorectal cancer', authors: 'Reinert T, Henriksen TV, Christensen E, et al.', journal: 'JAMA Oncology', year: '2019', status: 'Primary prospective cohort (125 patients analyzed); abstract read (PubMed). Authors include employees of the assay company', pmid: '31070691', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6512280/', open: true, supports: 'Personalized (patient-specific) multiplex PCR next-generation sequencing; ctDNA detectable preoperatively in 108 of 122 (88.5%); 14 of 16 relapses identified (87.5%); postoperative day 30 ctDNA-positive hazard ratio for relapse 7.2; recurrence detected up to 16.5 months before imaging (mean 8.7)' },
    TIE22: { short: 'Tie 2022', title: 'Circulating tumor DNA analysis guiding adjuvant therapy in stage II colon cancer', authors: 'Tie J, et al.', journal: 'New England Journal of Medicine', year: '2022', status: 'Randomized trial (455 patients); abstract read (PubMed); the noninferiority margin was -8.5 percentage points', pmid: '35657320', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9701133/', open: true, supports: 'ctDNA-guided management 15% versus 28% adjuvant chemotherapy; two-year recurrence-free survival 93.5% versus 92.4%, noninferior to the prespecified margin' },
    JAISWAL14: { short: 'Jaiswal 2014', title: 'Age-related clonal hematopoiesis associated with adverse outcomes', authors: 'Jaiswal S, Fontanillas P, Flannick J, et al.', journal: 'New England Journal of Medicine', year: '2014', status: 'Primary study (17,182 people, exome data); abstract read (PubMed)', pmid: '25426837', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4306669/', open: true, supports: 'Somatic blood mutations rare under 40 and more frequent with age: 9.5% at 70 to 79, 11.7% at 80 to 89, 18.4% at 90 to 108; most in DNMT3A, TET2 and ASXL1; association with hematologic cancer (hazard ratio 11.1), all-cause mortality and cardiovascular events' },
    RAZAVI19: { short: 'Razavi 2019', title: 'High-intensity sequencing reveals the sources of plasma circulating cell-free DNA variants', authors: 'Razavi P, et al.', journal: 'Nature Medicine', year: '2019', status: 'Primary prospective study (124 patients with metastatic cancer, 47 controls); abstract read (PubMed). Author list includes employees of an assay company (GRAIL)', pmid: '31768066', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7061455/', open: true, supports: '508-gene assay with matched white-blood-cell sequencing; 81.6% of cfDNA mutations in controls and 53.2% in patients with cancer had features of clonal hematopoiesis; authors conclude matched cfDNA and white-blood-cell sequencing is important for accurate variant interpretation' },
    CHABON20: { short: 'Chabon 2020', title: 'Integrating genomic features for non-invasive early lung cancer detection', authors: 'Chabon JJ, et al.', journal: 'Nature', year: '2020', status: 'Primary study (lung cancer and risk-matched controls); abstract read (PubMed)', pmid: '32269342', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8230734/', open: true, supports: 'ctDNA levels very low in early-stage lung cancer but present before treatment in most; most cfDNA somatic mutations in patients and risk-matched controls reflect clonal hematopoiesis and are non-recurrent; CH mutations lie on longer cfDNA fragments and lack smoking-associated signatures; a tumor-agnostic classifier performed similarly to tumor-informed detection' },
    AHLBORN17: { short: 'Ahlborn 2017', title: 'Concordance of mutation detection in circulating tumor DNA in early clinical trials using different blood collection protocols', authors: 'Ahlborn LB, Madsen M, Jonson L, et al.', journal: 'Clinical Laboratory', year: '2017', status: 'Small primary comparison (25 sample pairs); abstract read (PubMed)', pmid: '29035458', url: 'https://pubmed.ncbi.nlm.nih.gov/29035458/', open: false, supports: 'Cell-stabilizing tubes with processing within 72 hours versus K3-EDTA tubes processed within 15 minutes gave concordant fractional abundance of BRAF p.V600E and PIK3CA p.H1047R in 25 pairs' },
    FITZ23: { short: 'Fitzgerald 2023', title: 'Dynamic ctDNA mutational complexity in patients with melanoma receiving immunotherapy', authors: 'Fitzgerald S, Blenkiron C, Stephens R, et al.', journal: 'Molecular Diagnosis and Therapy', year: '2023', status: 'Small observational cohort (29 patients); abstract read (PubMed)', pmid: '37099071', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10131510/', open: true, supports: 'More than 90% concordance in ctDNA detection with cell-stabilizing tubes processed up to 7 days later versus standard EDTA with rapid processing' }
  },

  steps: [
    {
      key: 'welcome', label: 'Welcome', title: 'Welcome: a plasma result is a statement about a sample',
      body: '<p>A plasma report lists variants and allele fractions. Reading it well means asking three things about each line: where did this DNA come from (tumor or something else), how much of the signal could the sample even hold, and what question was the test built to answer. This lesson covers solid-tumor plasma testing. It assumes you know the variant evidence and database skills from D4 and the colorectal marker context from S3.</p>' +
        '<div class="keyrow"><div><b>About 60 min</b><span>in nine steps, sources last</span></div><div><b>One lab</b><span>five synthetic plasma reports</span></div><div><b>Eight questions</b><span>with an explanation for each</span></div></div>' +
        '<div class="callout"><strong>How far to trust this draft</strong>Only PubMed abstracts were read for this lesson, not full texts, guidelines or regulatory documents. Where a statement has no source it is labelled as the lesson\'s own teaching convention or as unverified. Detection limits and report thresholds differ between assays; the lab uses invented numbers.</div>',
      tutor: {
        say: 'Hi {name}. Three questions for every plasma variant: is it tumor, how much DNA did we actually sample, and what was the test for? The lab is built around those. Commit to an answer before you check.',
        do: ['Read the five goals; the last step checks each one.', 'Press the ? button at the top any time to replay the quick tour.'],
        ask: { q: 'A plasma sequencing panel finds a variant at a low allele fraction in an older adult with cancer. Name one non-tumor source of that variant.', a: 'Clonal hematopoiesis, a blood-cell clone that sheds DNA into plasma. In a high-intensity sequencing study, features of clonal hematopoiesis were found in 53.2% of cfDNA mutations in patients with cancer and 81.6% in controls without cancer. [[RAZAVI19]]' },
        next: 'Next, what plasma testing is used for and where it falls short.'
      }
    },
    {
      key: 'uses', label: 'Uses and limits', title: 'What ctDNA is used for, and why a negative needs care',
      body: '<p>Circulating tumor DNA is tumor-derived DNA in plasma. How much of it there is depends on the tumor type and stage. In one 640-patient study using digital PCR approaches, ctDNA was detectable in more than 75% of patients with advanced pancreatic, ovarian, colorectal, bladder, gastroesophageal, breast, melanoma, hepatocellular and head and neck cancers, but in less than 50% of primary brain, renal, prostate or thyroid cancers. In localized disease the detection rates were 73% in colorectal, 57% in gastroesophageal, 48% in pancreatic and 50% in breast adenocarcinoma. [[BETT14]] The same study found, for KRAS mutations in 206 metastatic colorectal cancers, sensitivity of 87.2% and specificity of 99.2%. [[BETT14]] Early-stage lung cancers had very low ctDNA levels in another study, though the DNA was present before treatment in most patients. [[CHABON20]] Read together: a negative plasma result in a tumor type or stage that often sheds little DNA is not the same as a tumor without that variant.</p>' +
        '<h3>What the ESMO working group said (2022 abstract)</h3>' +
        '<ul>' +
        '<li>In advanced cancer, validated and adequately sensitive plasma assays have utility for finding actionable mutations, with limits taken into account. [[PASCUAL22]]</li>' +
        '<li>Tissue testing remains preferred for many patients because plasma assays are limited for fusions and copy-number change. Plasma can be used when faster results matter or tissue cannot be obtained. [[PASCUAL22]]</li>' +
        '<li>After a non-informative plasma result, reflex tumour testing should be considered because of false negatives. [[PASCUAL22]] The abstract does not define "non-informative"; this lesson reads it as no tumor-derived alteration detected at all, so ctDNA shedding is not shown. A report that detects tumor variants, none of them actionable, is informative.</li>' +
        '</ul>' +
        '<p class="verify">I read only the abstract of this document. The detailed recommendations, evidence levels and any later update were not read. For current practice, read the full text and newer society guidance.</p>' +
        '<h3>Lesson convention: three labels for any plasma variant</h3>' +
        '<p>The lab asks you to call each plasma variant <em>tumor-derived</em>, <em>blood-derived (clonal hematopoiesis)</em> or <em>not assignable from this report</em>. This three-way label is this lesson\'s own teaching convention, not a published reporting standard.</p>',
      tutor: {
        say: 'The most common error with plasma is treating "not detected" as "not there". The sources only let us say the assay did not see it in this sample.',
        do: ['Say which tumor types in the first paragraph often shed little ctDNA.', 'Say what the ESMO abstract advises after a non-informative plasma result.'],
        ask: { q: 'A plasma panel in advanced disease detects no tumor-derived alteration at all (a non-informative result). What does the ESMO abstract say to consider?', a: 'Reflex tumour testing, because ctDNA testing can give false-negative results. [[PASCUAL22]]' },
        next: 'Next, the difference between genotyping and residual-disease testing.'
      }
    },
    {
      key: 'mrd', label: 'MRD and design', title: 'Genotyping, MRD, and tumor-informed versus tumor-agnostic',
      body: '<p>The same blood draw can be asked two different questions.</p>' +
        '<table class="mstab"><thead><tr><th></th><th>Genotyping</th><th>MRD (molecular residual disease)</th></tr></thead><tbody>' +
        '<tr><td>Question</td><td>Which variants does the tumor carry, to choose a therapy?</td><td>Is any tumor DNA left after treatment, and is it rising?</td></tr>' +
        '<tr><td>Setting</td><td>Usually advanced disease, where plasma ctDNA is plentiful. [[PASCUAL22]]</td><td>Early-stage disease after surgery or treatment, where little DNA is expected. [[REINERT19]]</td></tr>' +
        '<tr><td>Output</td><td>A list of variants with allele fractions</td><td>Detected or not detected, often with a level</td></tr></tbody></table>' +
        '<h3>Tumor-informed and tumor-agnostic designs</h3>' +
        '<p>A <em>tumor-informed</em> assay first sequences the tumor, then follows variants chosen from that tumor in plasma. A <em>tumor-agnostic</em> assay looks in plasma without prior tumor sequencing. The colorectal cohort below used a personalized, patient-specific panel, which is a tumor-informed design in this lesson\'s reading of the abstract. [[REINERT19]] The tumor-agnostic lung classifier in another study performed similarly to tumor-informed detection in that study, and used features such as fragment length and mutation signatures to help with clonal hematopoiesis. [[CHABON20]] One consequence is that a tumor-informed design only queries variants already known to be in the tumor, so the unrelated blood-cell variants that dominate a plasma-only readout are not on its list. That consequence is my inference from the design and the CH data, not a statement made in the abstracts.</p>' +
        '<h3>What the MRD data show</h3>' +
        '<ul>' +
        '<li>In 125 analyzed patients with stage I to III colorectal cancer, ctDNA was detectable before surgery in 108 of 122 (88.5%). After treatment, serial testing identified 14 of 16 relapses (87.5%). At postoperative day 30, ctDNA-positive patients had a relapse hazard ratio of 7.2 compared with ctDNA-negative patients, and recurrence was detected up to 16.5 months before imaging (mean 8.7). [[REINERT19]]</li>' +
        '<li>In a randomized trial of 455 patients with stage II colon cancer, ctDNA-guided management used adjuvant chemotherapy in 15% against 28% with standard management, and two-year recurrence-free survival was 93.5% against 92.4%, noninferior to the prespecified margin. [[TIE22]]</li>' +
        '<li>The ESMO abstract, written at about the same time, rated MRD detection as having high clinical validity for anticipating relapse but did not recommend it for routine practice because of no evidence of clinical utility in directing treatment. [[PASCUAL22]] Later trials and guidance may have changed that position; I did not check.</li>' +
        '</ul>' +
        '<p class="verify">The first study has authors employed by the assay company, as the author list shows. I read only abstracts of both studies.</p>',
      tutor: {
        say: 'Do not mix up "predicts relapse" with "should change treatment". The cohort data show the first. Whether acting on the result helps patients is a different question, and the trial above is one answer for one setting.',
        do: ['Say which design needs tumor tissue first.', 'Say why a ctDNA-positive result and a decision to treat are not the same thing.'],
        ask: { q: 'What does tumor-informed mean?', a: 'The assay is built from the individual tumor: the tumor is sequenced first and plasma is then tested for those variants. In the colorectal cohort read here, the panel was personalized. [[REINERT19]]' },
        next: 'Next, the biggest source of confusion in plasma sequencing: clonal hematopoiesis.'
      }
    },
    {
      key: 'ch', label: 'Clonal hematopoiesis', title: 'Clonal hematopoiesis: variants that are real but are not the tumor',
      body: '<p>Clonal hematopoiesis (CH) means that a clone of blood cells carries somatic mutations. Such mutations are rare under 40 years of age and become more frequent with age. In a study of 17,182 people, they were found in 9.5% at ages 70 to 79, 11.7% at 80 to 89 and 18.4% at 90 to 108, mostly in DNMT3A, TET2 and ASXL1. The same study linked them to hematologic cancer (hazard ratio 11.1), all-cause mortality and cardiovascular events. [[JAISWAL14]] Blood cells shed DNA into plasma, so a CH variant can appear in a plasma sequencing report that is meant to look for tumor.</p>' +
        '<h3>How much of plasma is CH?</h3>' +
        '<ul>' +
        '<li>In a high-intensity sequencing study (508 genes, matched white-blood-cell sequencing), 81.6% of cfDNA mutations in 47 controls without cancer and 53.2% in 124 patients with metastatic cancer had features of CH. The authors concluded that matched cfDNA and white-blood-cell sequencing is important for correct variant interpretation. [[RAZAVI19]]</li>' +
        '<li>In lung cancer and risk-matched controls, most cfDNA somatic mutations reflected CH and were non-recurrent. CH variants lay on longer cfDNA fragments than tumor variants and lacked smoking-associated signatures. [[CHABON20]]</li>' +
        '</ul>' +
        '<h3>How to separate tumor from CH</h3>' +
        '<ol>' +
        '<li><strong>Matched white-blood-cell sequencing.</strong> A plasma variant that is also in the white-blood-cell sample from the same blood draw is blood-derived. [[RAZAVI19]] A variant that is in tissue and absent from white cells supports tumor origin (my reading of the same logic). Absence from white cells counts only if that sample was sequenced deeply enough to see a variant at that allele fraction; otherwise CH is not excluded (also my inference).</li>' +
        '<li><strong>Tumor tissue.</strong> A plasma variant that matches the tumor genotype is tumor-derived. A plasma-only variant that is not in the tumor is not proven to be blood-derived either: tumors can have subclones, and tissue is a sample. This caution is my own, not a sourced statement.</li>' +
        '<li><strong>Features.</strong> Fragment length and mutational signature can help, as the lung study showed, but they were used in a study of a trained classifier and I did not read whether they are used for individual reports. [[CHABON20]]</li>' +
        '<li><strong>Gene and age pattern.</strong> A variant in one of the genes often mutated in CH, in an older adult, raises suspicion. [[JAISWAL14]] It does not prove origin. Gene identity also does not exclude CH: CH variants in cfDNA are often non-recurrent and can occur outside the classic genes, so a variant in a non-CH-type gene is not evidence of tumor origin. [[CHABON20]] The lesson does not give a rule for how much weight to put on gene or age. That is for your laboratory\'s policy.</li>' +
        '</ol>' +
        '<p class="verify">Whether and how CH variants should be reported, and the effect of CH on therapy decisions, were not addressed in the abstracts read. Where the lab says "not assignable from this report", it is saying the report lacks the data to decide.</p>',
      tutor: {
        say: 'A CH variant is real DNA and a real mutation. It is just not the cancer. That is why "is this variant real" and "is this variant the tumor" are two separate questions.',
        do: ['Say what one test would separate a CH variant from a tumor variant in the same draw.', 'Say why age belongs in the reading.'],
        ask: { q: 'A plasma variant is also found in the white-blood-cell sample from the same draw. What is its likely source?', a: 'The blood cells, that is, clonal hematopoiesis. Matched cfDNA and white-blood-cell sequencing is how the high-intensity study identified such variants. [[RAZAVI19]]' },
        next: 'Next, how the sample itself limits what can be seen.'
      }
    },
    {
      key: 'pre', label: 'Pre-analytics', title: 'Pre-analytics, cfDNA yield and sampling',
      body: '<h3>Tubes and timing</h3>' +
        '<ul>' +
        '<li>In 25 sample pairs from patients with advanced cancer, cell-stabilizing tubes processed within 72 hours gave fractional abundance of BRAF p.V600E and PIK3CA p.H1047R that matched K3-EDTA tubes processed within 15 minutes. [[AHLBORN17]]</li>' +
        '<li>In 29 melanoma patients, detection of ctDNA was more than 90% concordant between cell-stabilizing tubes with 7-day delayed processing and standard EDTA with rapid processing. [[FITZ23]]</li>' +
        '</ul>' +
        '<p>Both are small studies, read at abstract level. Both compared EDTA with <em>rapid</em> processing against stabilizing tubes with delayed processing. Neither tested EDTA with a long delay, so this lesson cannot say what a late-processed EDTA tube does to a result. I did not find a source for that in what I read. The same is true for plasma versus serum: I did not read a source in this lesson, so the lab treats the specimen as plasma and does not teach a serum rule. Check your laboratory procedure and the manufacturer instructions for tube type, time limits and centrifugation.</p>' +
        '<h3>Yield, and how many mutant molecules you really have</h3>' +
        '<p>In a droplet digital PCR study, sensitivity improved in specimens with optimal cfDNA concentrations. [[OXNARD14]] That is the idea behind the calculator in the lab: a plasma sample holds a limited number of genome copies. The numbers below are the lesson\'s own arithmetic, not from a source.</p>' +
        '<ul>' +
        '<li>A haploid human genome is roughly 3.3 pg of DNA. This is a common approximation that I did not source here, so it is the lesson\'s own convention. 5 ng of cfDNA is then about 1,500 genome equivalents.</li>' +
        '<li>At an allele fraction of 0.1%, 1,500 copies hold about 1.5 mutant molecules on average. Sampling is random, so the chance of finding none is about 22% (Poisson, e<sup>-1.5</sup>), however good the assay is. At 1% the average is about 15 molecules and the chance of none is negligible.</li>' +
        '<li>This is why a negative at a low allele fraction can be a sampling result, and why a low-VAF positive built on one or two molecules is fragile. The cutoff for a reportable call depends on the assay and its validation; the lab does not state one.</li>' +
        '</ul>' +
        '<div class="callout"><strong>Try it in the lab</strong>The calculator is at the top of the next step. Change the cfDNA amount and the allele fraction and watch the expected mutant molecules and the chance of seeing none.</div>',
      tutor: {
        say: 'Before you read a negative, count molecules. If the sample holds a few mutant copies on average, the assay cannot be blamed for a miss. The sample cannot give what it does not contain.',
        do: ['Use the calculator: 5 ng and 0.1%, then 20 ng and 0.1%.', 'Say what the studies above did not test.'],
        ask: { q: 'Name one thing the two tube studies did not test.', a: 'EDTA tubes with a long processing delay. Both compared stabilizing tubes with delayed processing against EDTA processed rapidly. [[AHLBORN17]] [[FITZ23]]' },
        next: 'Next, resistance monitoring.'
      }
    },
    {
      key: 'res', label: 'Resistance', title: 'Resistance monitoring: what the evidence read here shows',
      body: '<p>Plasma can show new variants that appear during treatment.</p>' +
        '<ul>' +
        '<li>In 24 colorectal cancer patients who responded objectively to EGFR blockade and then relapsed, 23 (96%) developed one or more mutations in genes of the MAPK pathway. [[BETT14]]</li>' +
        '<li>In a prospective erlotinib trial in EGFR-mutant lung cancer, serial droplet digital PCR showed an EGFR T790M level rising before objective progression, in this study up to 16 weeks before radiographic progression. [[OXNARD14]]</li>' +
        '<li>The ESMO abstract listed monitoring for resistance mutations before clinical progression, and early dynamic changes in ctDNA, as potential applications under research development that are not recommended for routine practice. [[PASCUAL22]] I did not check whether later guidance has changed this.</li>' +
        '</ul>' +
        '<p>Two cautions for reading serial reports. First, a new variant in plasma needs the same origin question as any other: is it in white cells, is it tumor, or is it not assignable. [[RAZAVI19]] Second, a falling allele fraction of the known driver is not the same as no tumor, because the sample might simply hold few molecules (see the previous step). The lesson gives no cutoffs for what counts as a response, since none was read.</p>' +
        '<p>Cross-reference: D4 covers how to look up a variant you have not seen before; S3 covers colorectal markers, including the RAS findings that matter when anti-EGFR therapy is considered.</p>',
      tutor: {
        say: 'Resistance findings are only as good as their origin call. A new low-level variant in an older patient is exactly where CH can trick you.',
        do: ['For the lung example, say what had to be measured serially.', 'Say what each case in the lab needs before you call a new variant resistance.'],
        ask: { q: 'What does the ESMO abstract say about routine use of resistance monitoring by plasma?', a: 'It lists it among research applications that are not recommended for routine practice (as of that 2022 abstract). [[PASCUAL22]]' },
        next: 'Now the lab: five synthetic plasma reports.'
      }
    },
    {
      key: 'lab', label: 'The lab', title: 'The lab: read five synthetic plasma reports', widget: 's10lab', widgetFirst: true,
      body: '<p>Each case is a fictional plasma report with the context that would be on a requisition. For each line, choose a call. Press <em>Check against the key</em> to see the intended answer and the reason. The calculator on top lets you test how much a sample could hold.</p>' +
        '<h3>The rules the lab applies</h3>' +
        '<ul>' +
        '<li>A plasma variant also present in the matched white-blood-cell sample is blood-derived (clonal hematopoiesis). [[RAZAVI19]]</li>' +
        '<li>A plasma variant that matches the tumor tissue genotype and is absent from matched white cells is called tumor-derived. This is the lesson\'s teaching rule. On therapy, a new variant in the same gene or pathway as the driver that is absent from matched white cells is also called tumor-derived; that is likewise a lesson convention. [[RAZAVI19]]</li>' +
        '<li>When neither a matched white-blood-cell result nor tumor tissue is available, the variant is not assignable from the report, however likely it looks. Age and gene pattern raise suspicion only. [[RAZAVI19]] [[JAISWAL14]]</li>' +
        '<li>A negative result is read against the number of mutant molecules the sample could hold (lesson arithmetic, previous step); a negative is not proof of absence. [[PASCUAL22]]</li>' +
        '<li>Tube and timing: the lab does not state a time limit for EDTA. It asks for a comment and a check of the local procedure. [[AHLBORN17]] [[FITZ23]]</li>' +
        '</ul>' +
        '<div class="callout"><strong>About this lab</strong>Everything here is invented: fictional genes (SYN names, and HEMA names that stand in for genes commonly mutated in clonal hematopoiesis), counts and allele fractions. The key is one defensible answer under the rules above, not a laboratory rule. Real reporting needs the assay\'s validated limits and a qualified reviewer.</div>',
      tutor: {
        say: 'For each line ask: is there a white-cell result, is there tissue, and how many molecules could this sample hold? Then decide. If the report lacks the data, say so.',
        do: ['Work case 1, then check.', 'In case 2, notice what is missing from the report.', 'In case 4, use the calculator before you read the negative.'],
        ask: { q: 'In the lab, why is a plasma-only variant in a CH-type gene still "not assignable" rather than "clonal hematopoiesis"?', a: 'Without a matched white-blood-cell result the report cannot show origin. The gene and age pattern raise suspicion but do not prove it, and matched sequencing is what the high-intensity study recommended. [[RAZAVI19]] [[JAISWAL14]]' },
        next: 'Then the check: eight questions with explanations.'
      }
    },
    {
      key: 'check', label: 'Check', title: 'Check yourself', widget: 'quiz',
      body: '<p>Answer each question. After a wrong answer you can read the explanation and try again. Your first answer is the one that counts towards the score.</p>',
      tutor: {
        say: 'If you miss one, go back to the lab and rebuild the case. The goals at the bottom fill in as you answer.',
        do: ['Answer all eight questions.', 'For any you miss, rework the case in the lab first.'],
        next: 'The last step lists every source.'
      }
    },
    {
      key: 'sources', label: 'Sources', title: 'Sources and review status', widget: 'sources', body: ''
    }
  ],

  quiz: [
    { id: 'q1', obj: 0, q: 'In a 640-patient study, in which group was ctDNA detected in less than 50% of patients?', opts: ['Advanced pancreatic cancer', 'Advanced colorectal cancer', 'Primary brain, renal, prostate or thyroid cancers', 'Advanced ovarian cancer'], correct: 2, why: 'ctDNA was detectable in more than 75% of the advanced pancreatic, ovarian, colorectal and several other cancers, but in less than 50% of primary brain, renal, prostate or thyroid cancers. [[BETT14]]' },
    { id: 'q2', obj: 0, q: 'A plasma panel in advanced disease detects no tumor-derived alteration at all (a non-informative result). What does the ESMO abstract advise considering?', opts: ['Reflex tumour testing, because of false negatives', 'Treating as negative for every variant', 'Repeating only the plasma test and stopping', 'Dropping all testing'], correct: 0, why: 'The abstract advises considering reflex tumour testing after a non-informative result, because ctDNA testing gives false negatives. [[PASCUAL22]]' },
    { id: 'q3', obj: 1, q: 'In the lesson, what makes an MRD assay tumor-informed?', opts: ['It uses a fixed panel of common cancer genes', 'It looks only at fragment length', 'It is run only at diagnosis', 'It follows variants chosen from the patient\'s own tumor'], correct: 3, why: 'A tumor-informed design builds the plasma assay from variants in the patient\'s tumor; the colorectal cohort used personalized patient-specific panels. [[REINERT19]]' },
    { id: 'q4', obj: 1, q: 'In the stage II colon cancer trial, what happened with ctDNA-guided management compared with standard management?', opts: ['Chemotherapy use was higher (28% against 15%)', 'Chemotherapy use was lower (15% against 28%) with noninferior two-year recurrence-free survival', 'Two-year recurrence-free survival was clearly worse', 'No difference in chemotherapy use'], correct: 1, why: 'Chemotherapy use was 15% against 28%, and two-year recurrence-free survival was 93.5% against 92.4%, noninferior to the margin set. [[TIE22]]' },
    { id: 'q5', obj: 2, q: 'A plasma variant is found in the white-blood-cell sample from the same draw. What is the best call?', opts: ['Tumor-derived, because it is in plasma', 'Not assignable', 'Blood-derived (clonal hematopoiesis)', 'Artifact of the white-cell sample, to be ignored'], correct: 2, why: 'Matched cfDNA and white-blood-cell sequencing is how clonal hematopoiesis was identified in the high-intensity study, which concluded it is important for variant interpretation. [[RAZAVI19]]' },
    { id: 'q6', obj: 2, q: 'In lung cancer and risk-matched controls, how did CH variants differ from tumor variants?', opts: ['They lay on longer cfDNA fragments and lacked smoking-associated signatures', 'They lay on shorter fragments and carried smoking signatures', 'They were found only in patients with cancer', 'They were always recurrent hotspots'], correct: 0, why: 'CH mutations lay on longer cfDNA fragments and lacked smoking-associated signatures, and were mostly non-recurrent. [[CHABON20]]' },
    { id: 'q7', obj: 3, q: 'A sample holds about 1,500 genome equivalents, and the variant is at 0.1%. Roughly what is the chance of finding no mutant molecule by sampling alone (lesson arithmetic)?', opts: ['Almost zero', 'About 22%', 'About 50%', 'About 95%'], correct: 1, why: 'The average is about 1.5 mutant molecules, and under the Poisson model the chance of none is e^-1.5, about 22%. This is the lesson\'s own arithmetic, and the 3.3 pg per genome is an unsourced convention. Sensitivity improved with optimal cfDNA concentrations in a droplet digital PCR study. [[OXNARD14]]' },
    { id: 'q8', obj: 4, q: 'In the EGFR-mutant lung cancer erlotinib study, what did serial plasma genotyping show?', opts: ['EGFR T790M never changed before progression', 'Only the original EGFR driver ever changed', 'EGFR T790M rose before objective progression, up to 16 weeks before radiographic progression in that study', 'Plasma was less sensitive than tissue in every sample'], correct: 2, why: 'T790M levels rose before objective progression, up to 16 weeks before radiographic progression in that study. The ESMO abstract still listed resistance monitoring as a research application. [[OXNARD14]] [[PASCUAL22]]' }
  ]
};
