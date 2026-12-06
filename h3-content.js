/* H3 Myeloid mutations and rearrangements for classification, risk and residual disease: lesson content. Demo prototype.
   DRAFT: not yet reviewed by faculty. Every [[ID]] is a reference in LESSON.refs; numbering is by first appearance.
   Reference checks: PubMed records and PMC full texts read 6 December 2026. Each reference says how much of it was read.
   The ELN 2022 and ICC 2022 primary texts could not be read in full (publisher page refused the request; PMC returned no full text),
   so statements about them rest on their abstracts plus open-access secondary papers that are labelled as secondary.
   Where a statement has no source in this lesson, the text says so. Lab cases are synthetic: gene names are real because the rules are gene-specific,
   but every patient, count, allele fraction and result is invented. No patient information. */
window.LESSON = {
  meta: {
    id: 'H3', learner: 'Alex', learnerKey: 'alex', group: 'Hematologic', kicker: 'Hematologic · H3 · Simulator lesson',
    title: 'Myeloid classification, risk and residual disease',
    lede: 'Turn a list of mutations, rearrangements and blast counts into a WHO 5th edition type and an ELN 2022 risk group, then decide which finding to follow for residual disease.',
    minutes: 60,
    objectives: [
      'Separate the three questions a myeloid genetic result answers: what disease type (classification), how aggressive (risk), and what to follow after treatment (residual disease).',
      'State how the WHO 5th edition uses blast counts and defining genetic abnormalities for AML, and name the two types that still need 20% blasts.',
      'Name the genes and abnormalities that define AML, myelodysplasia-related, and the genetic types of MDS, including multi-hit TP53.',
      'Place a case in the ELN 2022 favorable, intermediate or adverse group, and say what changed about FLT3-ITD and the myelodysplasia-related genes.',
      'Choose a measurable residual disease (MRD) marker, and explain why some mutations that persist in remission are not good markers.'
    ],
    lastReviewed: '6 December 2026 (draft)',
    reviewedBy: 'not yet reviewed by faculty; draft written with AI assistance. A self-check against the source texts was done; an independent AI fact-check was run in December 2026 and its findings were applied',
    verifiedOn: '6 December 2026',
    versions: [
      'WHO Classification of Haematolymphoid Tumours, 5th edition (2022): myeloid neoplasms, read through the open-access summary paper (full text read)',
      'International Consensus Classification (ICC) of myeloid neoplasms and acute leukemias, 2022: abstract read only. ICC details in this lesson come from an open-access comparison paper and are marked as secondary',
      'European LeukemiaNet (ELN) 2022 recommendations for AML: abstract read only (the publisher page refused the request). The risk table here comes from two open-access secondary papers, one of them a validation study that restates the changes. Check the primary table before relying on any detail',
      'ELN 2017 recommendations: abstract only. The 2017 FLT3-ITD allelic ratio rule is described here only through a study that used a 0.5 cut-off; I did not read the 2017 table',
      'ELN MRD Working Party 2021 update: abstract only; no thresholds from it are quoted',
      'Scope: acute myeloid leukemia with MDS and MPN framing. BCR::ABL1 monitoring and the MPN drivers are H2; clonal hematopoiesis and inherited predisposition are H4'
    ]
  },

  refs: {
    WHO5: { short: 'Khoury 2022', title: 'The 5th edition of the World Health Organization Classification of Haematolymphoid Tumours: Myeloid and Histiocytic/Dendritic Neoplasms', authors: 'Khoury JD, Solary E, Abla O, et al.', journal: 'Leukemia', year: '2022', status: 'Classification summary paper; full text read (PMC). It is a summary of the WHO book, not the book itself', pmid: '35732831', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9252913/', open: true, supports: 'AML table of types; blast cutoffs (none for most types with defining genetic abnormalities; 20% kept for BCR::ABL1 and CEBPA mutation); NPM1 diagnosed irrespective of blast count; bZIP CEBPA definition; AML-MR gene and cytogenetic lists; MDS genetic types including MDS-biTP53 and its multi-hit definition; MDS-IB2 and the 20% AML boundary; MPN co-mutations' },
    ICC22: { short: 'Arber 2022', title: 'International Consensus Classification of Myeloid Neoplasms and Acute Leukemias: integrating morphologic, clinical, and genomic data', authors: 'Arber DA, Orazi A, Hasserjian RP, et al.', journal: 'Blood', year: '2022', status: 'Consensus classification; abstract read (PubMed); PMC returned no full text and the publisher page was not read. Details of the ICC in this lesson are secondary (see the Salman reference)', pmid: '35767897', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9479031/', open: true, supports: 'The ICC exists, was developed in parallel to the WHO 5th edition, and aims at diagnosis, prognostication and trial design; nothing else is taken from this paper directly' },
    ELN22: { short: 'Döhner 2022', title: 'Diagnosis and management of AML in adults: 2022 recommendations from an international expert panel on behalf of the ELN', authors: 'Döhner H, Wei AH, Appelbaum FR, et al.', journal: 'Blood', year: '2022', status: 'Guideline; abstract read (PubMed). The full text was not read: the publisher page refused the request and no PMC copy was found', pmid: '35797463', url: 'https://doi.org/10.1182/blood.2022016867', open: false, supports: 'The 2022 update includes a revised ELN genetic risk classification, revised response criteria and treatment recommendations; it is an AML guideline for adults' },
    ELN17: { short: 'Döhner 2017', title: 'Diagnosis and management of AML in adults: 2017 ELN recommendations from an international expert panel', authors: 'Döhner H, Estey E, Grimwade D, et al.', journal: 'Blood', year: '2017', status: 'Guideline; abstract read (PubMed); full text not read', pmid: '27895058', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5291965/', open: true, supports: 'The 2017 edition revised the ELN genetic categories and proposed an MRD-based response category; nothing more is taken from it' },
    SALMAN24: { short: 'Salman 2024', title: 'Comparative Analysis of AML Classification Systems: Evaluating the WHO, ICC, and ELN Frameworks and Their Distinctions', authors: 'Salman H.', journal: 'Cancers', year: '2024', status: 'Secondary review (open access); full text read. A single-author review that restates the three systems; it contains loose statements (for example about ELN 2017 and ELN 2022), so only items that agree with a primary source or are clearly stated are used here', pmid: '39199685', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11352995/', open: true, supports: 'Its reproduction of the ELN 2022 risk table; the ICC 10% blast threshold (20% for BCR::ABL1); ICC TP53 (VAF above 10%) and MDS/AML 10 to 19% blast categories; ICC bZIP in-frame CEBPA; ICC TP53 and MDS/AML categories; the ELN 2022 FLT3-ITD ratio change' },
    RAUSCH23: { short: 'Rausch 2023', title: 'Validation and refinement of the 2022 European LeukemiaNet genetic risk stratification of acute myeloid leukemia', authors: 'Rausch C, Rothenberg-Thurley M, Dufour A, et al.', journal: 'Leukemia', year: '2023', status: 'Retrospective validation study (1,118 intensively treated patients from German trials, plus a 1,160-patient validation cohort); full text read (PMC)', pmid: '37041198', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10244159/', open: true, supports: 'Changes in ELN 2022 (FLT3-ITD ratio dropped; only in-frame bZIP CEBPA favorable; added adverse markers); 15% reclassified; 5-year OS by group 55%, 34%, 15%; patients moved to adverse only by myelodysplasia-related mutations did better than other adverse patients; TP53 with complex karyotype proposed as very adverse' },
    PRAT13: { short: 'Pratcorona 2013', title: 'Favorable outcome of patients with acute myeloid leukemia harboring a low-allelic burden FLT3-ITD mutation and concomitant NPM1 mutation: relevance to post-remission therapy', authors: 'Pratcorona M, Brunet S, Nomdedéu J, et al.', journal: 'Blood', year: '2013', status: 'Primary retrospective study (303 patients, intermediate-risk cytogenetics AML); abstract read (PubMed)', pmid: '23377436', url: 'https://doi.org/10.1182/blood-2012-06-431122', open: false, supports: 'In NPM1-mutated AML, FLT3-ITD ratio below 0.5 behaved like FLT3 wild-type and ratio 0.5 or more was worse; in NPM1 wild-type AML FLT3-ITD was worse regardless of ratio' },
    RATIFY: { short: 'Stone 2017', title: 'Midostaurin plus Chemotherapy for Acute Myeloid Leukemia with a FLT3 Mutation', authors: 'Stone RM, Mandrekar SJ, Sanford BL, et al.', journal: 'New England Journal of Medicine', year: '2017', status: 'Randomized phase 3 trial; abstract read (PubMed)', pmid: '28644114', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5754190/', open: true, supports: '3,277 screened, 717 randomized; FLT3 subtypes ITD high (ratio above 0.7), ITD low (0.05 to 0.7) and TKD; overall survival hazard ratio 0.78 with midostaurin; benefit consistent across FLT3 subtypes' },
    IVEY16: { short: 'Ivey 2016', title: 'Assessment of Minimal Residual Disease in Standard-Risk AML', authors: 'Ivey A, Hills RK, Simpson MA, et al.', journal: 'New England Journal of Medicine', year: '2016', status: 'Primary study (2,569 samples from 346 patients in a trial); abstract read (PubMed)', pmid: '26789727', url: 'https://doi.org/10.1056/NEJMoa1507471', open: false, supports: 'NPM1 transcripts by RT-qPCR; persistence in blood in 15% after cycle 2; 3-year relapse 82% vs 30%; survival 24% vs 75%; rising transcripts predicted relapse; preleukemic-clone mutations stayed detectable in remission; NPM1 mutation found in 69 of 70 at relapse' },
    MRD21: { short: 'Heuser 2021', title: '2021 Update on MRD in acute myeloid leukemia: a consensus document from the European LeukemiaNet MRD Working Party', authors: 'Heuser M, Freeman SD, Ossenkoppele GJ, et al.', journal: 'Blood', year: '2021', status: 'Consensus document; abstract read (PubMed); PMC returned no full text, so no thresholds or time points from it are quoted', pmid: '34724563', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8718623/', open: true, supports: 'MRD is used for prognosis, prediction, monitoring and response; the document gives technical recommendations for flow and molecular MRD including next-generation sequencing, MRD thresholds and MRD response definitions, and how to report and combine results (all not read in detail)' },
    IPSSM: { short: 'Bernard 2022', title: 'Molecular International Prognostic Scoring System for Myelodysplastic Syndromes', authors: 'Bernard E, Tuechler H, Greenberg PL, et al.', journal: 'NEJM Evidence', year: '2022', status: 'Primary prognostic model study; abstract read (PubMed)', pmid: '38319256', url: 'https://doi.org/10.1056/EVIDoa2200008', open: false, supports: '2,957 patients with MDS; mutations in 152 genes profiled; TP53 multi-hit, FLT3 and KMT2A partial tandem duplication top adverse predictors; SF3B1 favorable but modulated by co-mutations; model uses blood counts, cytogenetics and 31 genes; restratified 46% of patients compared with the IPSS-R' }
  },

  steps: [
    {
      key: 'welcome', label: 'Welcome', title: 'Welcome: three questions from one result',
      body: '<p>A myeloid sequencing and karyotype result is used three times. First it names the disease: is this AML of a defined type, or MDS, or something else? That is <em>classification</em>. Second it estimates how the disease behaves and how intensively to treat: that is <em>risk</em>. Third, after treatment, one lesion in the clone can be followed to see whether leukemia is still there: that is <em>measurable residual disease</em> (MRD). Different findings do different jobs, and the same gene can be a classifier, a risk marker, a bad MRD marker, or all three.</p>' +
        '<p>This lesson covers adult AML with MDS and MPN framing. It reads the WHO 5th edition for classification [[WHO5]], notes where the International Consensus Classification (ICC) differs [[ICC22]], and uses the European LeukemiaNet (ELN) 2022 recommendations for risk [[ELN22]]. Two of those three primary documents could only be read at abstract level, and the lesson says so wherever it matters.</p>' +
        '<div class="keyrow"><div><b>About 60 min</b><span>in eight steps, sources last</span></div><div><b>One lab</b><span>five synthetic cases to classify</span></div><div><b>Eight questions</b><span>with an explanation for each</span></div></div>' +
        '<div class="callout"><strong>Before you start</strong>This lesson builds on two others by cross-reference only. M10 covers how sequencing panels and variant allele fractions are produced, and what their limits are. D6 covers tiering of somatic variants by oncogenicity and therapy evidence. Neither is repeated here. BCR::ABL1 monitoring and the MPN drivers are in H2, and clonal hematopoiesis and inherited predisposition are in H4.</div>',
      tutor: {
        say: 'Hi {name}. The most useful habit in this module is to ask, for every finding, which of the three jobs it is doing. A TP53 mutation, for instance, classifies in one system, raises risk in another, and says nothing useful about MRD.',
        do: ['Read the five goals; the last step checks each one.', 'Press the ? button at the top any time to replay the quick tour.'],
        ask: { q: 'A patient in remission still carries the same mutation that was in the marrow at diagnosis. Does that prove residual leukemia?', a: 'No. Some mutations belong to an older preleukemic clone that stays detectable in remission, which is why the marker you follow has to be chosen, not assumed. The MRD step shows the evidence. [[IVEY16]]' },
        next: 'Next, how blast counts and defining abnormalities make a WHO type.'
      }
    },
    {
      key: 'classify', label: 'Classification', title: 'Classification: defining abnormalities and blast counts',
      body: '<p>The WHO 5th edition splits AML into two families: AML with defining genetic abnormalities, and AML defined by differentiation. The old label AML not otherwise specified is gone. [[WHO5]] The defining-abnormality family includes fusions (for example PML::RARA, RUNX1::RUNX1T1, CBFB::MYH11, BCR::ABL1), rearrangements of KMT2A, MECOM and NUP98, and two mutation-defined types, AML with NPM1 mutation and AML with CEBPA mutation. [[WHO5]]</p>' +
        '<h3>The blast count is no longer the gate</h3>' +
        '<ul>' +
        '<li>Most types with a defining genetic abnormality can be diagnosed with fewer than 20% blasts. The exceptions that still need at least 20% blasts are AML with BCR::ABL1 (to avoid overlap with chronic myeloid leukemia) and AML with CEBPA mutation. [[WHO5]]</li>' +
        '<li>AML with NPM1 mutation can be diagnosed irrespective of blast count, with emphasis on correlating the morphology with the molecular result, because cases once called MDS with NPM1 mutation progress to AML quickly. [[WHO5]]</li>' +
        '<li>Rearrangements of KMT2A, MECOM and NUP98, particularly NUP98, may be cryptic on karyotype, so a normal karyotype does not exclude them. [[WHO5]]</li>' +
        '<li>The 20% blast line between MDS with increased blasts-2 and AML is kept for cases without a defining abnormality. [[WHO5]]</li>' +
        '</ul>' +
        '<p>CEBPA in the WHO 5th edition means biallelic mutations or a single mutation in the basic leucine zipper (bZIP) region. [[WHO5]] RUNX1 mutation alone was judged too nonspecific to define a type. [[WHO5]]</p>' +
        '<h3>AML, myelodysplasia-related</h3>' +
        '<p>AML, myelodysplasia-related (AML-MR) needs at least 20% blasts plus either a defining cytogenetic abnormality or a defining mutation, or a history of MDS or MDS/MPN; morphology alone no longer makes the diagnosis. [[WHO5]] The mutation list is eight genes: ASXL1, BCOR, EZH2, SF3B1, SRSF2, STAG2, U2AF1 and ZRSR2. [[WHO5]] The cytogenetic list includes complex karyotype (three or more abnormalities), 5q loss, monosomy 7 or 7q loss, 11q deletion, 12p loss, monosomy 13 or 13q deletion, 17p loss, isochromosome 17q and idic(X)(q13). [[WHO5]]</p>' +
        '<h3>Where the ICC differs (secondary source)</h3>' +
        '<p class="verify">I read the ICC abstract only. The points below come from an open-access review that compares the systems, and are not checked against the ICC text. [[SALMAN24]]</p>' +
        '<ul>' +
        '<li>The ICC uses a 10% blast threshold for AML with recurrent genetic abnormalities, with 20% kept for BCR::ABL1. [[SALMAN24]]</li>' +
        '<li>The ICC counts only in-frame bZIP CEBPA mutations. [[SALMAN24]]</li>' +
        '<li>The ICC has an AML with mutated TP53 category (variant allele fraction above 10%, at least 20% blasts) and an MDS/AML category for 10 to 19% blasts, including TP53-mutated cases. [[SALMAN24]]</li>' +
        '<li>The ICC list of myelodysplasia-related mutations also includes RUNX1 in addition to genes on the WHO list. [[RAUSCH23]] One secondary review lists further genes (such as SETBP1), which I could not confirm in a primary source, so they are not taught here.</li>' +
        '</ul>' +
        '<p>The practical consequence is that the same marrow can receive a different label depending on the system the laboratory uses, so a report should name the system and edition. That is the lesson\'s advice, not a statement from either classification.</p>',
      tutor: {
        say: 'Read the classification as a list of questions in order: is there a defining fusion or rearrangement, then NPM1 or CEBPA, then myelodysplasia-related features, and only then differentiation. The first yes decides the type.',
        do: ['Say which two WHO types still demand 20% blasts.', 'Say why a normal karyotype does not rule out KMT2A or NUP98.'],
        ask: { q: 'A marrow has 12% blasts and an NPM1 mutation. Is it AML under the WHO 5th edition?', a: 'Yes, AML with NPM1 mutation can be diagnosed irrespective of blast count, with attention to the clinicopathologic picture. [[WHO5]] The ICC summary I read would need a different reading of the blast threshold, which I did not verify in the ICC text. [[SALMAN24]]' },
        next: 'Next, the MDS and MPN side of the same genetic questions.'
      }
    },
    {
      key: 'mds', label: 'MDS and MPN', title: 'MDS and MPN framing: when the blast count is lower',
      body: '<p>The same genes appear in MDS and MPN, but they are used differently.</p>' +
        '<h3>MDS genetic types</h3>' +
        '<ul>' +
        '<li>The WHO 5th edition groups three MDS types with defining genetic abnormalities: MDS with low blasts and isolated 5q deletion (MDS-5q), MDS with low blasts and SF3B1 mutation (MDS-SF3B1) and MDS with biallelic TP53 inactivation (MDS-biTP53). MDS-biTP53 supersedes the other two. [[WHO5]]</li>' +
        '<li>MDS-biTP53 has fewer than 20% blasts in marrow and blood and is usually complex-karyotype. Biallelic means two or more TP53 mutations, or one mutation with evidence of copy loss or copy-neutral loss of heterozygosity. [[WHO5]]</li>' +
        '<li>The WHO text says a TP53 allele fraction of 50% or more may be regarded as presumptive, not definitive, evidence of loss of the other allele when a constitutional variant has been excluded. [[WHO5]] Detection is by sequencing covering at least exons 4 to 11, often with FISH or array for copy number. [[WHO5]]</li>' +
        '</ul>' +
        '<h3>MDS risk is a separate tool from AML risk</h3>' +
        '<p>The ELN recommendations are for adults with AML. [[ELN22]] For MDS, a molecular prognostic model, IPSS-M, was built from 2,957 patients with mutations profiled in 152 genes. It combines blood counts, cytogenetics and mutations of 31 genes, and in the study it moved 46% of patients to a different group than the older revised score. Multi-hit TP53, FLT3 mutation and KMT2A partial tandem duplication were the strongest adverse predictors, and SF3B1 was favorable but depended on the co-mutations. [[IPSSM]] A TP53-mutated, complex-karyotype marrow at 14% blasts is therefore an MDS-risk question under the WHO, even though an AML-risk question may be asked if a team chooses to treat it as AML. Which tool to use is a clinical decision that this lesson does not make.</p>' +
        '<h3>MPN</h3>' +
        '<p>In MPN, JAK2, CALR and MPL are the driver events (H2). Mutations in TET2, ASXL1 and DNMT3A are found in over half of patients with MPN, and some co-mutations, such as EZH2, IDH1, IDH2, SRSF2, U2AF1 and ASXL1 in primary myelofibrosis, correlate with poorer prognosis. [[WHO5]] Those co-mutations matter here because the same genes later appear as adverse markers or as myelodysplasia-related features when disease transforms. The lesson does not go beyond that.</p>',
      tutor: {
        say: 'One TP53 mutation is not biallelic. Ask for the second hit: another mutation, a deletion at 17p13.1, or copy-neutral loss. Without it the label does not apply, and sequencing alone may miss copy loss.',
        do: ['List the three ways to show a second TP53 hit.', 'Say why an AML risk tool and an MDS risk tool are not interchangeable.'],
        ask: { q: 'A marrow has two TP53 mutations and 14% blasts. What does the WHO 5th edition call it?', a: 'MDS with biallelic TP53 inactivation (two or more TP53 mutations, fewer than 20% blasts). [[WHO5]] The ICC summary I read would call a TP53-mutated case at 10 to 19% blasts MDS/AML with mutated TP53. [[SALMAN24]]' },
        next: 'Next, ELN 2022 risk and what changed from 2017.'
      }
    },
    {
      key: 'risk', label: 'ELN 2022 risk', title: 'Risk: the ELN 2022 genetic groups',
      body: '<p class="verify">I could not read the ELN 2022 table in the primary paper. The table below is the one reproduced in an open-access review [[SALMAN24]], and the changes are confirmed in a validation study that describes them in its introduction [[RAUSCH23]]. Treat the lists as a teaching reproduction and check them against the primary table before using them for a real case.</p>' +
        '<table class="mstab"><thead><tr><th>Group</th><th>Genetic findings listed</th></tr></thead><tbody>' +
        '<tr><td>Favorable</td><td>t(8;21) RUNX1::RUNX1T1; inv(16) or t(16;16) CBFB::MYH11; mutated NPM1 without FLT3-ITD; in-frame bZIP CEBPA mutation</td></tr>' +
        '<tr><td>Intermediate</td><td>Mutated NPM1 with FLT3-ITD; wild-type NPM1 with FLT3-ITD (without adverse-risk lesions); t(9;11) MLLT3::KMT2A; cytogenetic or molecular findings not classified as favorable or adverse</td></tr>' +
        '<tr><td>Adverse</td><td>t(6;9) DEK::NUP214; KMT2A rearrangement t(v;11q23.3); t(9;22) BCR::ABL1; t(8;16) KAT6A::CREBBP; inv(3) or t(3;3) GATA2, MECOM; MECOM rearrangement t(3q26.2;v); -5 or del(5q); -7; -17 or abnormal 17p; complex or monosomal karyotype; mutated ASXL1, BCOR, EZH2, RUNX1, SF3B1, SRSF2, STAG2, U2AF1 or ZRSR2; mutated TP53</td></tr></tbody></table>' +
        '<p>[[SALMAN24]] Whether TP53 needs a minimum allele fraction in the ELN table is not stated in the reproduction I read, so check the primary table (I recall a variant allele fraction qualifier of at least 10% in ELN 2022, but this is unverified; the ICC 10% threshold is a separate rule). The validation study adds that the newly added adverse mutations count when favorable-risk markers are absent. [[RAUSCH23]]</p>' +
        '<h3>What changed from 2017</h3>' +
        '<ul>' +
        '<li><strong>FLT3-ITD allelic ratio is no longer used.</strong> FLT3-ITD without a core-binding-factor rearrangement or adverse marker is intermediate whatever the ratio or NPM1 status. [[RAUSCH23]] [[SALMAN24]] The validation study says this reflects FLT3 inhibitor effects and validation studies that did not show a ratio difference. [[RAUSCH23]]</li>' +
        '<li><strong>Only in-frame bZIP CEBPA mutations are favorable,</strong> alone or with a second CEBPA mutation. [[RAUSCH23]]</li>' +
        '<li><strong>More adverse markers:</strong> t(8;16) KAT6A::CREBBP, MECOM rearrangement, and mutations in BCOR, EZH2, SF3B1, SRSF2, STAG2, U2AF1, ZRSR2 were added. [[RAUSCH23]]</li>' +
        '</ul>' +
        '<h3>The ratio, in context</h3>' +
        '<p>Before 2022 the ratio mattered. In one retrospective study of 303 NPM1-mutated and wild-type patients, a ratio below 0.5 in NPM1-mutated AML behaved like FLT3 wild-type, and 0.5 or more did worse; in NPM1 wild-type AML FLT3-ITD did worse at any ratio. [[PRAT13]] A phase 3 trial of midostaurin stratified by ITD ratio (above 0.7 versus 0.05 to 0.7) and found benefit across the FLT3 subtypes. [[RATIFY]] The cut-offs 0.5 and 0.7 come from different studies and are not the same rule; neither is the ELN 2022 rule, which does not use a ratio. The 2017 edition revised the ELN genetic categories [[ELN17]]; I did not read its table, so I do not state exactly how it used the ratio.</p>' +
        '<h3>What the validation study found</h3>' +
        '<p>In 1,118 intensively treated patients, 15% were reclassified by ELN 2022 (3% to a more favorable group, 12% to a less favorable one). Five-year overall survival was 55%, 34% and 15% in the favorable, intermediate and adverse groups. [[RAUSCH23]] The 79 patients moved to adverse only because of the newly added myelodysplasia-related mutations had better survival than other adverse patients (26% against 12% at five years) and resembled the intermediate group, although in a second cohort they did worse than intermediate. [[RAUSCH23]] The authors also proposed treating TP53 plus complex karyotype as a separate very adverse group, with 5-year survival of 0%. [[RAUSCH23]] These are one group\'s findings in patients on older chemotherapy regimens, not a revision of the guideline.</p>',
      tutor: {
        say: 'Work the table from the top. Work down the list for cytogenetic lesions first. The adverse list is long and includes ordinary-looking mutations such as ASXL1 and SRSF2, but the validation study says the newly added mutations count as adverse when favorable-risk markers are absent, and adverse-risk cytogenetics are decisive. The exact co-occurrence rules are in the primary ELN table, which this lesson did not read. When risk and classification disagree, you are looking at a case that needs a human.',
        do: ['For NPM1 mutated, say what FLT3-ITD does to the group.', 'Say why the ELN 2022 group does not change if the allelic ratio goes from 0.2 to 0.8.'],
        ask: { q: 'Does ELN 2022 use the FLT3-ITD allelic ratio?', a: 'No. FLT3-ITD without a core-binding-factor rearrangement or adverse lesion is intermediate regardless of the ratio or NPM1 status. [[RAUSCH23]]' },
        next: 'Next, measurable residual disease, and which mutation to follow.'
      }
    },
    {
      key: 'mrd', label: 'MRD', title: 'Measurable residual disease: choose the marker',
      body: '<p>MRD is a biomarker for prognosis, prediction, monitoring and response assessment. The European LeukemiaNet MRD Working Party updated its recommendations in 2021, covering flow and molecular methods, next-generation sequencing, thresholds, response definitions and reporting. [[MRD21]] I read only the abstract of that document, so none of its thresholds or time points are quoted here. For marker choice the evidence I read is a study of NPM1-mutated AML.</p>' +
        '<ul>' +
        '<li>In 346 patients with NPM1-mutated AML in a UK trial, NPM1 transcripts were tracked by RT-qPCR in 2,569 samples. [[IVEY16]]</li>' +
        '<li>Transcripts persisted in blood in 15% of patients after the second chemotherapy cycle. These patients had a 3-year relapse risk of 82% against 30% for those without, and survival of 24% against 75%. [[IVEY16]]</li>' +
        '<li>MRD status was the only independent prognostic factor for death in the multivariate analysis, and the results were validated in an independent cohort. [[IVEY16]]</li>' +
        '<li>Rising NPM1 transcripts predicted relapse during sequential monitoring. [[IVEY16]]</li>' +
        '<li>Mutations associated with preleukemic clones stayed detectable during ongoing remission, whereas the NPM1 mutation was found in 69 of 70 patients at relapse and was the better marker of disease status. [[IVEY16]]</li>' +
        '</ul>' +
        '<h3>What this means for choosing a marker</h3>' +
        '<p>A good MRD marker is present in the leukemic cells, is stable between diagnosis and relapse, and is absent from the normal-appearing blood cells of someone in remission. That wording is the lesson\'s own summary of why the study separated NPM1 from preleukemic-clone mutations; it is not a quotation of the ELN document. The abstract does not name the genes of the preleukemic clones, so the lab uses DNMT3A as an illustrative example of a gene often in that category; that is a teaching choice, and H4 covers clonal hematopoiesis properly.</p>' +
        '<p>Two other points are the lesson\'s own cautions. First, MRD is a result with a method behind it: a qPCR assay for one mutation, a flow panel, and a sequencing panel have different sensitivity (M10 covers the sequencing limit). Second, a fusion such as RUNX1::RUNX1T1 or CBFB::MYH11 is also followed by molecular methods in practice, but I have not read a source on thresholds for those, so the lab does not test them.</p>',
      tutor: {
        say: 'Before you pick an MRD marker, ask two questions: was it in the leukemic cells, and can it be there in a healthy remission? A mutation from an older clone may be positive for years without leukemia.',
        do: ['Say why a persistent DNMT3A mutation does not equal relapse risk.', 'Say what rising NPM1 transcripts mean in the study.'],
        ask: { q: 'In the NPM1 study, what happened to patients whose NPM1 transcripts were still detectable in blood after the second chemotherapy cycle?', a: 'About 15% of patients had persistence, and their 3-year relapse risk was 82% against 30% without persistence. [[IVEY16]]' },
        next: 'Now the lab: five synthetic cases.'
      }
    },
    {
      key: 'lab', label: 'The lab', title: 'The lab: classify and stratify five synthetic cases', widget: 'h3lab', widgetFirst: true,
      body: '<p>Each case gives a short dossier: blast count, karyotype and a variant list. Choose the answer for each question, then press <em>Check against the key</em>. The key shows the intended answer, says why, and notes where the systems disagree. Case 1 has a slider for the FLT3-ITD allelic ratio so you can see what the ELN 2022 group does as the ratio moves.</p>' +
        '<h3>The rule card the lab applies</h3>' +
        '<ul>' +
        '<li>Classification follows the WHO 5th edition: defining fusions and rearrangements first, then NPM1 or CEBPA, then AML-MR by gene or cytogenetics, with MDS genetic types under 20% blasts. [[WHO5]]</li>' +
        '<li>Risk follows the ELN 2022 table as reproduced in the secondary source and the validation study; the primary table was not read. [[SALMAN24]] [[RAUSCH23]]</li>' +
        '<li>ICC statements shown in a key are from the secondary review. [[SALMAN24]]</li>' +
        '<li>MRD marker choice follows the NPM1 study. DNMT3A as a preleukemic-clone example is the lesson\'s convention. [[IVEY16]]</li>' +
        '<li>Gene names are real because the rules are gene-specific. Every patient, count, allele fraction and result is invented. This is a teaching exercise, not a reporting tool.</li>' +
        '</ul>' +
        '<div class="callout"><strong>About this lab</strong>The key is one defensible answer under the rule card above, not a laboratory rule. Real classification needs the full report, the current edition of each system and a qualified reviewer.</div>',
      tutor: {
        say: 'For every case, write down in this order: the defining abnormality if any, the blast count, then the risk lesions. Commit to both answers before you press Check.',
        do: ['In case 1, move the slider and watch what changes.', 'In case 2, read the blast count before you answer.', 'In case 5, decide what makes a marker follow-worthy.'],
        ask: { q: 'In the lab, why does the allelic ratio slider change nothing under ELN 2022?', a: 'The 2022 version no longer uses the ratio: FLT3-ITD without a core-binding-factor rearrangement or adverse marker is intermediate whatever the ratio. [[RAUSCH23]]' },
        next: 'Then the check: eight questions with explanations.'
      }
    },
    {
      key: 'check', label: 'Check', title: 'Check yourself', widget: 'quiz',
      body: '<p>Answer each question. After a wrong answer you can read the explanation and try again. Your first answer is the one that counts towards the score.</p>',
      tutor: {
        say: 'If you miss one, go back to the lab and rebuild the case. The goals at the bottom fill in as you answer.',
        do: ['Answer all eight questions.', 'For any you miss, rebuild the case in the lab first.'],
        next: 'The last step lists every source.'
      }
    },
    {
      key: 'sources', label: 'Sources', title: 'Sources and review status', widget: 'sources', body: ''
    }
  ],

  quiz: [
    { id: 'q1', obj: 1, q: 'In the WHO 5th edition, which AML types with a defining genetic abnormality still require at least 20% blasts?', opts: ['PML::RARA and NPM1', 'KMT2A and MECOM rearrangements', 'BCR::ABL1 and CEBPA mutation', 'All of them'], correct: 2, why: 'Most defining-abnormality types are diagnosed without a blast threshold. The two that keep the 20% requirement are AML with BCR::ABL1 and AML with CEBPA mutation. [[WHO5]]' },
    { id: 'q2', obj: 3, q: 'Under ELN 2022, how is AML with FLT3-ITD classified when there is no core-binding-factor rearrangement and no adverse-risk lesion?', opts: ['Intermediate, whatever the allelic ratio or NPM1 status', 'Favorable if NPM1 is mutated and the ratio is low', 'Adverse if the ratio is 0.5 or higher', 'It is not assigned to a group'], correct: 0, why: 'The allelic ratio was removed from the 2022 risk classification, so FLT3-ITD in that setting is intermediate whatever the ratio or NPM1 co-mutation. [[RAUSCH23]] [[SALMAN24]]' },
    { id: 'q3', obj: 2, q: 'Which set of genes defines AML, myelodysplasia-related, by mutation in the WHO 5th edition?', opts: ['NPM1, FLT3, IDH1, IDH2', 'JAK2, CALR, MPL, KIT', 'DNMT3A, TET2, NRAS, KRAS', 'ASXL1, BCOR, EZH2, SF3B1, SRSF2, STAG2, U2AF1, ZRSR2'], correct: 3, why: 'The WHO list is these eight genes. [[WHO5]] The ICC list, as summarized in a secondary review, also includes RUNX1. [[RAUSCH23]] Further ICC genes mentioned in one secondary review were not confirmed in a primary source and are not tested.' },
    { id: 'q4', obj: 3, q: 'In a validation of ELN 2022 in intensively treated patients, what was found about patients moved to adverse risk only by the newly added myelodysplasia-related mutations?', opts: ['They had worse survival than every other adverse patient', 'They had better survival than other adverse patients and resembled the intermediate group', 'They were all younger than 60', 'They could not be classified'], correct: 1, why: 'Five-year survival was 26% against 12% for other adverse patients, similar to the intermediate group in that cohort. In a second cohort they did worse than intermediate, so the result is mixed. [[RAUSCH23]]' },
    { id: 'q5', obj: 4, q: 'In NPM1-mutated AML, what was associated with persistence of NPM1 transcripts in blood after the second chemotherapy cycle?', opts: ['A lower relapse risk than patients without persistence', 'No difference in relapse', 'A higher 3-year relapse risk (82% against 30%)', 'Loss of the NPM1 mutation at relapse'], correct: 2, why: 'About 15% of patients had persistence, and their 3-year relapse risk was 82% against 30%. NPM1 was found in 69 of 70 patients at relapse. [[IVEY16]]' },
    { id: 'q6', obj: 4, q: 'A patient in remission has an undetectable NPM1 transcript but a persistent mutation in a gene often found in an older preleukemic clone. What is the most defensible reading?', opts: ['It can remain detectable in remission and does not by itself show leukemic persistence', 'The patient has relapsed', 'The NPM1 assay failed', 'The mutation proves the original diagnosis was wrong'], correct: 0, why: 'Mutations associated with preleukemic clones stayed detectable during remission in the NPM1 study, while NPM1 itself was the better marker of disease status. [[IVEY16]] Which genes belong in that category is a topic for H4.' },
    { id: 'q7', obj: 2, q: 'Which finding meets the WHO 5th edition definition of biallelic TP53 inactivation in MDS?', opts: ['One TP53 mutation at a variant allele fraction of 5%', 'Any TP53 mutation with 5q deletion', 'Strong p53 staining only', 'Two or more TP53 mutations, or one mutation with copy loss or copy-neutral loss of heterozygosity'], correct: 3, why: 'Biallelic means multiple mutations, or one mutation with evidence of copy number loss or copy-neutral loss. [[WHO5]]' },
    { id: 'q8', obj: 0, q: 'What did the IPSS-M study add to MDS risk assessment compared with the revised IPSS?', opts: ['It used only cytogenetics', 'It combined blood counts, cytogenetics and mutations of 31 genes, and restratified 46% of patients', 'It replaced the WHO classification', 'It applies only to AML'], correct: 1, why: 'The model was built from 2,957 patients and used counts, cytogenetics and 31 genes; it restratified 46% of patients compared with the revised score. [[IPSSM]] It is a risk tool for MDS, whereas the ELN recommendations are for AML. [[ELN22]]' }
  ]
};
