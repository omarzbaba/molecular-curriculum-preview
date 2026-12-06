/* H5 Lymphoid leukemia: B-ALL and T-ALL genetic classification, Ph-like disease, ploidy and T-lineage risk: lesson content. Demo prototype.
   DRAFT: not yet reviewed by faculty. Every [[ID]] is a reference in LESSON.refs; numbering is by first appearance.
   Reference checks: PubMed records and PMC full texts read 6 December 2026. Each reference says how much of it was read.
   Where a statement has no source in this lesson, the text says so. All lab cases are synthetic: invented counts, calls and stories; real subtype names are used only because they are the categories being taught. */
window.LESSON = {
  meta: {
    id: 'H5', learner: 'Alex', learnerKey: 'alex', group: 'Hematologic', kicker: 'Hematologic · H5 · Simulator lesson',
    title: 'Lymphoid leukemia: classifying B-ALL and reading T-ALL',
    lede: 'Sort a lymphoblastic leukemia into its genetic subtype in a fixed order, know which findings are specific and which are shared, and say what the sources do and do not support about risk.',
    minutes: 60,
    objectives: [
      'Name the main B-ALL genetic subtypes in the 2022 WHO and ICC classifications, and say which are defined by a fusion, a chromosome number or copy-number pattern, or a sequence variant.',
      'State the chromosome-number ranges for hypodiploid and hyperdiploid B-ALL and recognize masked hypodiploidy.',
      'Describe Ph-like (BCR::ABL1-like) ALL: how it is defined, its kinase-lesion groups, why a CRLF2 rearrangement alone is not enough, and which tests find the lesions.',
      'Describe T-lineage ALL classification (early T-precursor, near-ETP, provisional entities) and what the sources do and do not support about risk.',
      'Use a fixed rule order to classify synthetic cases, flag modifiers such as IKZF1 deletion and TP53 variants, and say when a work-up is incomplete.'
    ],
    lastReviewed: '6 December 2026 (draft)',
    reviewedBy: 'not yet reviewed by faculty; draft written with AI assistance. A self-check against the source texts was done; an independent AI fact-check was run in December 2026 and its findings were applied',
    verifiedOn: '6 December 2026',
    versions: [
      'WHO Classification of Haematolymphoid Tumours, 5th edition (WHO-HAEM5): read through the 2022 overview article in Leukemia (B-ALL and T-ALL sections and Table 1). The WHO Blue Book itself was not read',
      'International Consensus Classification (ICC) of ALL: read through the 2023 review of the ICC acute lymphoblastic leukemia section (Virchows Archiv). The primary ICC document was not read',
      'No treatment guideline or protocol (NCCN, COG, GRAALL or others) was read for this lesson. Statements about treatment or outcome are limited to what the cited papers report, and several come from older cohorts. Check the current version of your laboratory\'s and your clinicians\' guidance',
      'Minimal residual disease, specimens and test choice are the subject of H1; karyotype and FISH technique of M12 and M13; RNA fusion assays of M11 and D2',
      'This lesson covers acute lymphoblastic leukemia and lymphoma of precursor lymphoid cells. Mature lymphoid neoplasms are H6 to H8'
    ]
  },

  refs: {
    ALAGGIO22: { short: 'Alaggio 2022', title: 'The 5th edition of the World Health Organization Classification of Haematolymphoid Tumours: Lymphoid Neoplasms', authors: 'Alaggio R, Amador C, Anagnostopoulos I, et al.', journal: 'Leukemia', year: '2022', status: 'Overview of WHO-HAEM5; full text retrieved from PMC and read for the Table 1 entity list, the B-ALL section and the T-ALL section only, not the mature lymphoid sections', pmid: '35732829', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9214472/', open: true, supports: 'WHO-HAEM5 B-ALL entities (ploidy, iAMP21, BCR::ABL1, BCR::ABL1-like, KMT2A, ETV6::RUNX1, ETV6::RUNX1-like, TCF3::PBX1, IGH::IL3, TCF3::HLF); DUX4, MEF2D, ZNF384, NUTM1, IG::MYC, PAX5alt and PAX5 p.P80R grouped under other defined genetic abnormalities; B-ALL NOS reserved for cases unclassifiable after comprehensive testing; T-ALL as NOS and early T-precursor, with insufficient evidence for genetically defined T-ALL types' },
    DUFFIELD23: { short: 'Duffield 2023', title: 'International Consensus Classification of acute lymphoblastic leukemia/lymphoma', authors: 'Duffield AS, Mullighan CG, Borowitz MJ.', journal: 'Virchows Archiv', year: '2023', status: 'Review of the ICC ALL classification; full text retrieved from PMC and read by section (B-ALL entities, T-ALL entities, diagnostic methods and tables 2 to 4), not every sentence', pmid: '36422706', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10646822/', open: true, supports: 'Hypodiploid split into low hypodiploid (32 to 39) and near haploid (24 to 31) with masked hypodiploidy; BCR::ABL1-like split into ABL1-class, JAK-STAT activated and NOS; BCR::ABL1 split into lymphoid-only and multilineage; nine new B-ALL entities with frequency and prognosis table; CRLF2 rearrangement as a secondary event in iAMP21 and hyperdiploid ALL; methods for detection; T-ALL: ETP defined by immunophenotype, near-ETP, BCL11B-activated, provisional entities' },
    ROBERTS14: { short: 'Roberts 2014', title: 'Targetable kinase-activating lesions in Ph-like acute lymphoblastic leukemia', authors: 'Roberts KG, Li Y, Payne-Turner D, et al.', journal: 'New England Journal of Medicine', year: '2014', status: 'Primary study (1,725 B-ALL patients, 154 with Ph-like ALL, plus laboratory models); abstract read (PubMed)', pmid: '25207766', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4191900/', open: true, supports: 'Ph-like ALL frequency rising from 10% in standard-risk children to 27% in young adults; poor outcome; kinase-activating alterations in 91% of Ph-like cases; list of rearranged and mutated genes; sensitivity of fusions to dasatinib, ruxolitinib and crizotinib in cells and xenografts' },
    GU19: { short: 'Gu 2019', title: 'PAX5-driven subtypes of B-progenitor acute lymphoblastic leukemia', authors: 'Gu Z, Churchman ML, Roberts KG, et al.', journal: 'Nature Genetics', year: '2019', status: 'Primary study (1,988 cases); abstract read (PubMed)', pmid: '30643249', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6525306/', open: true, supports: 'Revised taxonomy of 23 B-ALL subtypes by integrated genomic and transcriptome analysis; PAX5alt 7.4%; a second subtype defined by PAX5 p.Pro80Arg and biallelic PAX5 alteration; transcriptome sequencing useful for classification' },
    BRADY22: { short: 'Brady 2022', title: 'The genomic landscape of pediatric acute lymphoblastic leukemia', authors: 'Brady SW, Roberts KG, Gu Z, et al.', journal: 'Nature Genetics', year: '2022', status: 'Primary study (2,754 children); abstract read (PubMed)', pmid: '36050548', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9700506/', open: true, supports: 'Median of four putative driver alterations per case; chromosomal gains in hyperdiploid B-ALL acquired early; different timing in iAMP21; prognostic significance of alterations within subtypes; DUX4 and KMT2A subtypes split into subgroups' },
    HOLM13: { short: 'Holmfeldt 2013', title: 'The genomic landscape of hypodiploid acute lymphoblastic leukemia', authors: 'Holmfeldt L, Wei L, Diaz-Flores E, et al.', journal: 'Nature Genetics', year: '2013', status: 'Primary study (124 hypodiploid cases); abstract read (PubMed)', pmid: '23334668', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3919793/', open: true, supports: 'Two hypodiploid subtypes; near haploid (24 to 31 chromosomes) with receptor tyrosine kinase and Ras alterations (71%) and IKZF3 (13%); low hypodiploid (32 to 39) with TP53 (91.2%), IKZF2 (53%) and RB1 (41%); TP53 alterations often present in non-tumor cells; aneuploidy and poor outcome' },
    MOORMAN10: { short: 'Moorman 2010', title: 'Prognostic effect of chromosomal abnormalities in childhood B-cell precursor acute lymphoblastic leukaemia: results from the UK Medical Research Council ALL97/99 randomised trial', authors: 'Moorman AV, Ensor HM, Richards SM, et al.', journal: 'Lancet Oncology', year: '2010', status: 'Primary study (1,725 children); abstract read (PubMed). Treatment of that trial is older than current practice', pmid: '20409752', url: 'https://pubmed.ncbi.nlm.nih.gov/20409752/', open: false, supports: 'Hazard ratios for relapse: ETV6-RUNX1 0.51, high hyperdiploidy 0.60, iAMP21 6.04, t(9;22) 3.55, MLL translocations 2.98, abnormal 17p 2.09, loss of 13q 1.87; good, intermediate and poor cytogenetic risk groups' },
    ROBINSON07: { short: 'Robinson 2007', title: 'Intrachromosomal amplification of chromosome 21 (iAMP21) may arise from a breakage-fusion-bridge cycle', authors: 'Robinson HM, Harrison CJ, Moorman AV, et al.', journal: 'Genes, Chromosomes and Cancer', year: '2007', status: 'Primary cytogenetic study; abstract read (PubMed)', pmid: '17243167', url: 'https://pubmed.ncbi.nlm.nih.gov/17243167/', open: false, supports: 'iAMP21 involves amplification of RUNX1 and duplication of 21q, defines a B-lineage ALL subgroup with poor prognosis; the amplicon always included RUNX1; FISH for RUNX1 is the most reliable detection method' },
    PAULSSON09: { short: 'Paulsson 2009', title: 'High hyperdiploid childhood acute lymphoblastic leukemia', authors: 'Paulsson K, Johansson B.', journal: 'Genes, Chromosomes and Cancer', year: '2009', status: 'Review; abstract read (PubMed)', pmid: '19415723', url: 'https://pubmed.ncbi.nlm.nih.gov/19415723/', open: false, supports: 'High hyperdiploidy is 51 to 67 chromosomes; 25 to 30% of childhood B-cell precursor ALL; non-random gains of X, 4, 6, 10, 14, 17, 18 and 21; favorable prognosis' },
    MULLIGHAN09: { short: 'Mullighan 2009', title: 'Deletion of IKZF1 and prognosis in acute lymphoblastic leukemia', authors: 'Mullighan CG, Su X, Zhang J, et al.', journal: 'New England Journal of Medicine', year: '2009', status: 'Primary study (221 high-risk children plus 258 validation); abstract read (PubMed)', pmid: '19129520', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2674612/', open: true, supports: 'IKZF1 alteration associated with very poor outcome in B-cell-progenitor ALL; cohort excluded BCR-ABL1-positive, hypodiploid and infant cases; PAX5 involved in 31.7% and IKZF1 in 28.6% of the original cohort' },
    LIU17: { short: 'Liu 2017', title: 'The genomic landscape of pediatric and young adult T-lineage acute lymphoblastic leukemia', authors: 'Liu Y, Easton J, Shao Y, et al.', journal: 'Nature Genetics', year: '2017', status: 'Primary study (264 T-ALL cases); abstract read (PubMed)', pmid: '28671688', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5535770/', open: true, supports: 'NOTCH1 activation, T-cell transcription factor alteration and INK4/ARF inactivation as hallmarks; 106 putative driver genes; ten recurrently altered pathways; mutations associated with maturational stage' },
    COUSTAN09: { short: 'Coustan-Smith 2009', title: 'Early T-cell precursor leukaemia: a subtype of very high-risk acute lymphoblastic leukaemia', authors: 'Coustan-Smith E, Mullighan CG, Onciu M, et al.', journal: 'Lancet Oncology', year: '2009', status: 'Primary study (239 patients); abstract read (PubMed). Treatment was older than current protocols', pmid: '19147408', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2840241/', open: true, supports: 'ETP-ALL in 30 of 239 (12.6%); immunophenotype CD1a negative, CD8 negative, CD5 weak with stem-cell or myeloid markers; remission failure or relapse 72% against 10% at 10 years in one cohort and 57% against 14% at 2 years in the other' },
    SIMONIN24: { short: 'Simonin 2024', title: 'NGS-based stratification refines the risk stratification in T-ALL and identifies a very-high-risk subgroup of patients', authors: 'Simonin M, Vasseur L, Lengline E, et al.', journal: 'Blood', year: '2024', status: 'Primary study (198 adults and 242 children); abstract read (PubMed); the classifier is a research finding, not a validated clinical test', pmid: '38848537', url: 'https://doi.org/10.1182/blood.2023023754', open: false, supports: 'NGS-based classifier separating low-risk from high-risk T-ALL (5-year cumulative incidence of relapse 21% against 47%); combined with white-cell count and end-of-induction MRD, an adverse group (25%, relapse 51%) and a favorable group (32%, relapse 12%)' }
  },

  steps: [
    {
      key: 'welcome', label: 'Welcome', title: 'Welcome: one leukemia, many genetic subtypes',
      body: '<p>Acute lymphoblastic leukemia (ALL) is a single morphologic and immunophenotypic diagnosis that today is divided into many genetic subtypes, because the genetic subtype is what the classifications use to name the entity. [[ALAGGIO22]] [[DUFFIELD23]] This lesson teaches you to place a case in a subtype in a fixed order, to know which findings are specific and which are shared between subtypes, and to be honest about what the evidence says about risk.</p>' +
        '<p>It builds on H1 (specimens, clonality, residual disease and choosing tests), M12 and M13 (karyotype and FISH), and M11 and D2 (RNA fusion assays). Treatment is not taught here.</p>' +
        '<div class="keyrow"><div><b>About 60 min</b><span>in nine steps, sources last</span></div><div><b>One lab</b><span>eight synthetic cases and a sandbox</span></div><div><b>Eight questions</b><span>with an explanation for each</span></div></div>' +
        '<div class="callout"><strong>Before you start</strong>Every case in this lesson is invented. Real subtype names are used only because they are the categories being taught. The order in which the lab ranks findings is this lesson\'s teaching convention and is not a published algorithm; the text says so wherever it matters.</div>',
      tutor: {
        say: 'Hi {name}. The skill is less naming subtypes than knowing the order of questions: is there a defining fusion, what is the chromosome number, is there iAMP21, is there a defining mutation, only then does Ph-like come in. The lab will keep asking you that order.',
        do: ['Read the five goals; the last step checks each one.', 'Press the ? button at the top any time to replay the quick tour.'],
        ask: { q: 'A B-ALL is called "B-ALL, NOS" in the WHO 5th edition. When is that label meant to be used?', a: 'Only for cases that cannot be classified even after comprehensive testing. The same overview says B-ALL can be diagnosed at the class level on morphology and immunophenotype alone, as B-ALL not further classified. [[ALAGGIO22]]' },
        next: 'Next, the two current classifications and how they differ.'
      }
    },
    {
      key: 'map', label: 'Two classifications', title: 'The 2022 classifications: WHO 5th edition and ICC',
      body: '<p>Two classifications were published in 2022: the WHO 5th edition (WHO-HAEM5) and the International Consensus Classification (ICC). [[ALAGGIO22]] [[DUFFIELD23]] They agree on the large framework and differ in the detail. I read an overview of each, not the primary documents. [[ALAGGIO22]] [[DUFFIELD23]]</p>' +
        '<h3>Shared framework</h3>' +
        '<ul>' +
        '<li>Most B-ALL entities are named by ploidy change or by a chromosomal rearrangement or other genetic driver. [[ALAGGIO22]]</li>' +
        '<li>WHO-HAEM5 names entities by the molecular event rather than the cytogenetic abnormality, so different techniques can detect them. For example, "with BCR::ABL1 fusion" replaces "with t(9;22)". [[ALAGGIO22]]</li>' +
        '<li>Both keep established entities: high hyperdiploidy, hypodiploidy, iAMP21, BCR::ABL1, KMT2A rearrangement, ETV6::RUNX1, TCF3::PBX1 and IGH::IL3. [[ALAGGIO22]] [[DUFFIELD23]]</li>' +
        '</ul>' +
        '<h3>Where they differ</h3>' +
        '<table class="mstab"><thead><tr><th>Topic</th><th>WHO-HAEM5</th><th>ICC</th></tr></thead><tbody>' +
        '<tr><td>Hypodiploid</td><td>One entity, "with hypodiploidy" (criteria reported as fewer than 44 chromosomes; verify in the Blue Book). [[ALAGGIO22]]</td><td>Two: low hypodiploid (32 to 39 chromosomes) and near haploid (24 to 31). [[DUFFIELD23]]</td></tr>' +
        '<tr><td>BCR::ABL1</td><td>One entity. [[ALAGGIO22]]</td><td>Two: lymphoid-only and multilineage involvement. [[DUFFIELD23]]</td></tr>' +
        '<tr><td>BCR::ABL1-like</td><td>One entity, no longer provisional. [[ALAGGIO22]]</td><td>Three: ABL1-class rearranged, JAK-STAT activated, and NOS. [[DUFFIELD23]]</td></tr>' +
        '<tr><td>DUX4, MEF2D, ZNF384, NUTM1, MYC, PAX5 p.P80R</td><td>Grouped under "other defined genetic abnormalities", because evidence for separate entities was emerging but limited. [[ALAGGIO22]]</td><td>Separate new entities (nine in all, including IKZF1 p.N159Y and a CDX2/UBTF entity). [[DUFFIELD23]]</td></tr>' +
        '<tr><td>PAX5alt, ETV6::RUNX1-like</td><td>PAX5alt under "other defined"; ETV6::RUNX1-like is an entity. [[ALAGGIO22]]</td><td>Provisional entities that need expression clustering for firm assignment. [[DUFFIELD23]]</td></tr>' +
        '</tbody></table>' +
        '<p class="verify">I did not read the primary WHO or ICC documents, only the overview articles cited. Check the primary text and your laboratory\'s choice of system before you sign out. The lab uses the shared framework and the ICC\'s finer splits, because the ICC overview gave the clearest operational detail.</p>' +
        '<h3>What defines a subtype: four kinds of finding</h3>' +
        '<p>A sound way to remember the entities is by what defines them: a <strong>fusion or rearrangement</strong> (BCR::ABL1, KMT2A, ETV6::RUNX1, TCF3::PBX1, DUX4, MEF2D, ZNF384, MYC, HLF), a <strong>chromosome number or copy-number pattern</strong> (hyperdiploid, near haploid, low hypodiploid, iAMP21), a <strong>sequence variant</strong> (PAX5 p.Pro80Arg, IKZF1 p.Asn159Tyr), or a <strong>gene-expression pattern</strong> (BCR::ABL1-like, ETV6::RUNX1-like, PAX5alt). [[DUFFIELD23]] [[GU19]] That grouping is my teaching summary of those sources, not a sentence either one makes.</p>' +
        '<p>In an integrated analysis of 1,988 cases, 23 B-ALL subtypes were described, with marked variation in prevalence by age. [[GU19]]</p>',
      tutor: {
        say: 'Hold on to the four defining kinds of finding. When a case arrives, ask which kind you have and which kind you still need to look for. That is what makes you order the tests sensibly.',
        do: ['For BCR::ABL1-like, name which of the four kinds of finding defines it.', 'For PAX5 p.Pro80Arg, name the kind and the second finding it needs.'],
        ask: { q: 'Why does the ICC overview say expression clustering is needed for PAX5alt and ETV6::RUNX1-like ALL?', a: 'They are defined by a shared gene-expression pattern, and not all cases with the same pattern can be identified by sequencing alone, so firm assignment requires expression studies. [[DUFFIELD23]]' },
        next: 'Next, the recurrent fusions and sequence-defined entities, with what the sources say about frequency and risk.'
      }
    },
    {
      key: 'fusions', label: 'Fusions and variants', title: 'Recurrent fusions and sequence-defined entities',
      body: '<p>The established entities first. In the UK ALL97/99 trial of 1,725 children with B-cell precursor ALL, the relapse hazard ratio was 0.51 for ETV6-RUNX1 and 0.60 for high hyperdiploidy, and higher for iAMP21 (6.04), t(9;22) (3.55), MLL translocations (2.98), abnormal 17p (2.09) and loss of 13q (1.87). Six of these remained significant after adjusting for age, white-cell count and treatment. [[MOORMAN10]] That trial is older than current practice, so read the numbers as direction and size, not as today\'s outcomes.</p>' +
        '<p>The ICC overview splits BCR::ABL1 B-ALL into lymphoid-only and multilineage involvement. They cannot be told apart by immunophenotype or by fusion-protein size; the difference is the cell in which the translocation arose. [[DUFFIELD23]] The lab does not make that split.</p>' +
        '<h3>The newer entities</h3>' +
        '<table class="mstab"><thead><tr><th>Entity</th><th>Frequency reported</th><th>Prognosis reported</th></tr></thead><tbody>' +
        '<tr><td>DUX4 rearrangement</td><td>5 to 10%, highest in adolescents and young adults</td><td>Excellent, even with IKZF1 deletion</td></tr>' +
        '<tr><td>ZNF384 rearrangement</td><td>5 to 10%</td><td>Variable by partner: EP300 best, TCF3 worst</td></tr>' +
        '<tr><td>MEF2D rearrangement</td><td>3 to 5%</td><td>Poor</td></tr>' +
        '<tr><td>MYC rearrangement</td><td>2 to 5%, higher in adults</td><td>Poor</td></tr>' +
        '<tr><td>NUTM1 rearrangement</td><td>2% or less, mostly infants without KMT2A rearrangement</td><td>Good</td></tr>' +
        '<tr><td>CDX2/UBTF</td><td>under 1%</td><td>Poor</td></tr>' +
        '<tr><td>HLF rearrangement (TCF3 or TCF4 partner)</td><td>very rare</td><td>Very poor</td></tr>' +
        '<tr><td>PAX5 p.Pro80Arg</td><td>2 to 5%, more common in adults</td><td>Intermediate; good in adults</td></tr>' +
        '<tr><td>IKZF1 p.Asn159Tyr</td><td>under 1%</td><td>Intermediate</td></tr>' +
        '</tbody></table>' +
        '<p class="verify">All of the table is from the ICC overview\'s summary table; I did not check each figure against its primary paper. [[DUFFIELD23]]</p>' +
        '<ul>' +
        '<li><strong>DUX4 and its detection.</strong> The IGH::DUX4 rearrangement is inconsistently detected by targeted transcriptome sequencing and is hard to detect by FISH because both loci are repetitive; overexpression of DUX4 RNA or protein, for example by immunohistochemistry, is used. [[DUFFIELD23]]</li>' +
        '<li><strong>PAX5 p.Pro80Arg</strong> is accompanied by deletion, inactivating mutation or copy-neutral loss of the other PAX5 allele. [[DUFFIELD23]] [[GU19]] PAX5 alterations are common across many subtypes, so a PAX5 finding alone does not define this entity. [[DUFFIELD23]]</li>' +
        '<li><strong>PAX5alt.</strong> I found two different frequencies: 7.4% in the 1,988-case study and 10% of children and adults in the ICC overview. [[GU19]] [[DUFFIELD23]] The cohorts and definitions may differ; I did not resolve it.</li>' +
        '<li><strong>Lineage plasticity.</strong> B-ALL with ZNF384 rearrangement, DUX4 rearrangement or PAX5 p.P80R may show monocytic differentiation after therapy, and ZNF384 cases may present as B/myeloid mixed-phenotype leukemia. This matters for residual disease assessment (H1). [[ALAGGIO22]] [[DUFFIELD23]]</li>' +
        '</ul>' +
        '<h3>How each lesion is found</h3>' +
        '<p>Karyotype detects aneuploidy and some rearrangements, but many are cryptic, notably ETV6::RUNX1 and DUX4 rearrangement. FISH detects many rearrangements and the chromosome 21 amplification of iAMP21. RT-PCR detects specific fusions, including BCR::ABL1, TCF3::PBX1 and ETV6::RUNX1. Targeted and whole transcriptome sequencing find fusions, mutations and expression; whole transcriptome sequencing may be needed for the heterogeneous groups. [[DUFFIELD23]] Prognosis for TCF3::PBX1 and IGH::IL3 is not covered by the sources I read.</p>',
      tutor: {
        say: 'Two traps in this step. A normal karyotype does not exclude a cryptic fusion. And a modifier such as IKZF1 deletion is not a subtype. The lab will test both.',
        do: ['Pick one cryptic fusion and say which test finds it.', 'Say why one older trial\'s hazard ratios are not today\'s outcomes.'],
        ask: { q: 'A karyotype is normal. Does that exclude ETV6::RUNX1?', a: 'No. ETV6::RUNX1 is cryptic by karyotype, as is DUX4 rearrangement; RNA-based testing, FISH or RT-PCR is needed to find them. [[DUFFIELD23]]' },
        next: 'Next, chromosome number, iAMP21 and IKZF1.'
      }
    },
    {
      key: 'ploidy', label: 'Ploidy and iAMP21', title: 'Chromosome number, doubled clones, iAMP21 and IKZF1',
      body: '<h3>Ploidy ranges</h3>' +
        '<ul>' +
        '<li><strong>High hyperdiploid</strong> is 51 to 65 chromosomes in the WHO-HAEM5 and ICC criteria as I understand them (I did not read the primary criteria text; verify in the WHO Blue Book and the ICC paper). Older literature, including the Paulsson review, describes 51 to 67, and the ICC overview itself says only more than 50. It is the most common cytogenetic pattern in childhood B-cell precursor ALL, 25 to 30% of such cases, with non-random gains of X, 4, 6, 10, 14, 17, 18 and 21, and a favorable prognosis. [[PAULSSON09]] Its chromosome gains are acquired early. [[BRADY22]]</li>' +
        '<li><strong>Low hypodiploid</strong> is 32 to 39 chromosomes and <strong>near haploid</strong> is 24 to 31, in the ICC. [[DUFFIELD23]] The two subtypes differ in aneuploidy, expression and submicroscopic alterations. Near haploid carries receptor tyrosine kinase and Ras alterations (71%) and IKZF3 alterations (13%). Low hypodiploid carries TP53 alterations (91.2%), IKZF2 (53%) and RB1 (41%). [[HOLM13]]</li>' +
        '<li>Low hypodiploid is more common in adults and near haploid in children. About half of TP53 mutations in children with low hypodiploid B-ALL are germline, which raises the possibility of Li-Fraumeni syndrome. TP53 alterations were often present in non-tumor cells in the original series. [[DUFFIELD23]] [[HOLM13]]</li>' +
        '<li>Counts outside these ranges, such as 40 to 50 chromosomes, do not give a ploidy subtype under the ICC ranges used here, and the sources I read do not discuss that interval, so the lab simply assigns none. WHO-HAEM5 criteria for hypodiploidy are reported as fewer than 44 chromosomes, so 40 to 43 is hypodiploid under WHO but not under the ICC (verify in the WHO Blue Book).</li>' +
        '</ul>' +
        '<h3>Masked hypodiploidy</h3>' +
        '<p>Both hypodiploid subtypes are prone to doubling of the clone, so the total count appears hyperdiploid but the biology and clinical behavior are hypodiploid. [[DUFFIELD23]] The consequence is practical: a raw count of 64 could be a hyperdiploid or a doubled low hypodiploid. Pattern clues, such as nearly all chromosomes in pairs without trisomies, or an array or sequencing result consistent with a hypodiploid clone, argue for the second. The lab halves the count when you flag a doubled clone; that halving is this lesson\'s arithmetic, not a published rule. Near haploid ALL and high hyperdiploid ALL, despite their very different prognoses, share expression profiles and concomitant mutations, which suggests a common developmental origin. [[DUFFIELD23]]</p>' +
        '<h3>iAMP21</h3>' +
        '<p>Intrachromosomal amplification of chromosome 21 involves amplification of RUNX1 and duplication of 21q and defines a B-lineage ALL subgroup with poor prognosis. [[ROBINSON07]] FISH with RUNX1 probes is the most reliable detection method, because the amplicon always included RUNX1. [[ROBINSON07]] In a large genomic study, mutations of ultraviolet signature preceded chromosomal gains in iAMP21 B-ALL, the reverse of hyperdiploid B-ALL. [[BRADY22]] I did not find, in the abstracts and sections I read, the exact signal-count definition of iAMP21, so the lab uses a yes-or-no iAMP21 FISH result. Check your laboratory\'s definition.</p>' +
        '<h3>IKZF1 deletion: a modifier, not a subtype</h3>' +
        '<p>In a cohort of 221 high-risk children (excluding BCR-ABL1-positive, hypodiploid and infant cases) and an independent validation cohort of 258, IKZF1 alteration was associated with very poor outcome. [[MULLIGHAN09]] But in DUX4-rearranged B-ALL the ICC overview reports an excellent prognosis even with IKZF1 deletion. [[DUFFIELD23]] So the lab flags IKZF1 deletion and does not let it name the subtype. Whether and how a laboratory reports it as a risk modifier is a local decision I have no source for.</p>',
      tutor: {
        say: 'Two checks before you call a ploidy subtype. Is the clone doubled? And is a defining fusion present? In the lab the fusion is ranked first; that is a teaching convention and your laboratory may handle a discordant case differently.',
        do: ['Say the three ploidy ranges aloud.', 'Take a raw count of 62 and say what two reasons might explain it.'],
        ask: { q: 'A child has a low hypodiploid B-ALL with a TP53 variant. What should you ask next?', a: 'Whether the TP53 variant is germline, because about half of TP53 mutations in children with low hypodiploid B-ALL are germline, so germline testing and counselling should be considered. [[DUFFIELD23]]' },
        next: 'Next, Ph-like leukemia.'
      }
    },
    {
      key: 'phlike', label: 'Ph-like ALL', title: 'Ph-like (BCR::ABL1-like) ALL',
      body: '<p>Ph-like ALL has a gene-expression profile like that of BCR::ABL1-positive ALL, alterations of lymphoid transcription factor genes and a poor outcome, but it lacks the BCR::ABL1 fusion. [[ROBERTS14]] The entity is <em>defined by expression profile</em>, which is why the field has struggled to identify every case. [[DUFFIELD23]]</p>' +
        '<ul>' +
        '<li><strong>Frequency.</strong> In 1,725 patients with precursor B-cell ALL, it rose from 10% among children with standard-risk ALL to 27% among young adults. [[ROBERTS14]]</li>' +
        '<li><strong>Kinase lesions.</strong> In 154 Ph-like cases, kinase-activating alterations were found in 91%. Rearrangements involving ABL1, ABL2, CRLF2, CSF1R, EPOR, JAK2, NTRK3, PDGFRB, PTK2B, TSLP or TYK2, and mutations in FLT3, IL7R or SH2B3, were most common. [[ROBERTS14]]</li>' +
        '<li><strong>ICC groups.</strong> ABL1-class rearranged (fusions of ABL1, ABL2, CSF1R or PDGFRB with partners); JAK-STAT activated (most often CRLF2 rearrangement to IGH or P2RY8, and less often JAK2 fusions, EPOR rearrangements, IL7R or CRLF2 F232C mutations); and NOS (other kinases and cytokine receptors such as FLT3, FGFR1, NTRK3 and PTK2B). [[DUFFIELD23]]</li>' +
        '<li><strong>Why group them.</strong> In cells and xenografts, ABL1, ABL2, CSF1R and PDGFRB fusions were sensitive to dasatinib, EPOR and JAK2 rearrangements to ruxolitinib, and ETV6::NTRK3 to crizotinib. [[ROBERTS14]] The ICC overview says ABL1-class fusions may respond to ABL1 inhibitors and NTRK3 fusions to larotrectinib. [[DUFFIELD23]] These are laboratory and review statements; I read no clinical trial for this lesson.</li>' +
        '</ul>' +
        '<h3>Why CRLF2 rearrangement alone is not enough</h3>' +
        '<p>CRLF2 overexpression by flow cytometry correlates well with the CRLF2-rearranged subset, but it is not specific: the translocation is also found as a secondary event in iAMP21 and in hyperdiploid ALL, and some Down syndrome cases have a different expression profile. [[DUFFIELD23]] That is why the lab asks about iAMP21 and ploidy first.</p>' +
        '<h3>How to find it, and what to write</h3>' +
        '<p>FISH can detect rearrangements of ABL1-class kinases, CRLF2 and the Janus kinases; targeted transcriptome sequencing identifies specific fusions; whole transcriptome sequencing may be needed for the heterogeneous groups. Low-density expression arrays can pick out the signature. Where there is no expression approach, the ICC overview suggests a reasonable compromise: report a CRLF2 rearrangement or kinase-fusion lesion as "consistent with BCR::ABL1-like ALL". [[DUFFIELD23]] The lab uses exactly that wording when a kinase lesion is present and expression has not been done. If the signature is negative despite a lesion, the lab does not assign the entity and says so: that is my reading of "defined by expression", not a published rule.</p>' +
        '<p class="verify">Several statements here depend on the ICC overview. I did not read the ICC primary document, nor current guidance on how laboratories should report Ph-like ALL.</p>',
      tutor: {
        say: 'Think of Ph-like as a final category in the order, not an early one. It is defined by expression, it is common in some ages, and several of its markers occur elsewhere. A kinase lesion with a positive signature is strong. A lone CRLF2 rearrangement is not.',
        do: ['Name the three ICC Ph-like groups.', 'Say what you write when a kinase fusion is found and no expression profile was done.'],
        ask: { q: 'What proportion of Ph-like cases had a kinase-activating alteration in the 154-case series?', a: '91%. The most common were rearrangements of ABL1, ABL2, CRLF2, CSF1R, EPOR, JAK2, NTRK3, PDGFRB, PTK2B, TSLP or TYK2, and mutations in FLT3, IL7R or SH2B3. [[ROBERTS14]]' },
        next: 'Next, T-lineage ALL.'
      }
    },
    {
      key: 'tall', label: 'T-lineage ALL', title: 'T-lineage ALL: classification and risk',
      body: '<p>T-lymphoblastic leukemia/lymphoma in WHO-HAEM5 comprises T-ALL NOS and early T-precursor (ETP) lymphoblastic leukemia/lymphoma. ETP shows a gene-expression signature of earlier normal precursor T cells and an immunophenotype with stem-cell or myeloid markers. The WHO overview says there is as yet not enough evidence to establish genetically defined T-ALL types with clinical relevance. [[ALAGGIO22]]</p>' +
        '<ul>' +
        '<li><strong>Hallmarks.</strong> Genetic alterations that activate NOTCH1 signaling and T-cell transcription factors, with inactivation of the INK4/ARF tumor suppressors. In 264 cases, 106 putative driver genes and ten recurrently altered pathways were identified, with associations to maturational stage. [[LIU17]]</li>' +
        '<li><strong>ETP-ALL is defined by immunophenotype.</strong> The original description is CD1a negative, CD8 negative and CD5 weak with stem-cell or myeloid markers. [[COUSTAN09]] In the ICC, ETP ALL is still diagnosed by immunophenotype; "near-ETP" ALL has CD5 on 75% or more of blasts (rather than under 75%), is enriched for TLX3 rearrangement, and is considered separately but not formally included. [[DUFFIELD23]]</li>' +
        '<li><strong>BCL11B-activated ETP-ALL.</strong> The only specific change to T-ALL in the ICC is a BCL11B-activated subtype of ETP-ALL (about one third of ETP ALL), usually by rearrangement. [[DUFFIELD23]]</li>' +
        '<li><strong>Provisional entities.</strong> Eight provisional entities were added, by transcription-factor family. TAL1 or TAL2 rearranged (roughly 30 to 40% of cases) is described as intermediate prognosis in the text of the ICC overview, although its Table 4 says poor, and the sources I read do not resolve this; TLX3 and TLX1 rearranged as good; HOXA dysregulated (15 to 25%) and LMO1 or LMO2 rearranged (about 15%) have immature phenotypes; SPI1 rearranged (under 5%, mostly children) as very poor. The frequencies are described as somewhat unclear because definitions vary. [[DUFFIELD23]]</li>' +
        '</ul>' +
        '<h3>What the risk data say, and how old they are</h3>' +
        '<ul>' +
        '<li>In a 2009 study, ETP-ALL was 12.6% (30 of 239) of T-ALL, and remission failure or relapse was 72% against 10% at 10 years in one cohort and 57% against 14% at 2 years in the other. [[COUSTAN09]] That treatment era is older than current protocols, so the lesson does not give you today\'s ETP outcomes. I did not read a contemporary outcome study of ETP-ALL.</li>' +
        '<li>In a 2024 study of 198 adults and 242 children, an NGS-based classifier called low risk those with NOTCH1/FBXW7, PHF6 or EP300 mutations without N- or K-RAS, PI3K pathway, TP53, DNMT3A, IDH1/2 or IKZF1 alterations; 5-year cumulative incidence of relapse was 21% against 47% for the rest. Combined with white-cell count and end-of-induction MRD, it defined a favorable group (32%, relapse 12%) and an adverse group (25%, relapse 51%). [[SIMONIN24]] It is a research classifier, read here at abstract level only, and not a validated clinical test.</li>' +
        '</ul>' +
        '<p class="verify">The lab covers B-ALL only. T-ALL has no equivalent of the B-ALL rule order in the sources I read, and I did not invent one.</p>',
      tutor: {
        say: 'T-ALL is where the classification admits what it does not know yet. Keep the immunophenotype of ETP separate from the genetics of the provisional entities, and keep older outcome numbers labelled as older.',
        do: ['Say what defines ETP-ALL and what is different about near-ETP.', 'Say which provisional entity the ICC overview calls very poor.'],
        ask: { q: 'How is ETP-ALL currently diagnosed in the ICC?', a: 'By immunophenotype. BCL11B activation defines a subtype of ETP-ALL (about one third of ETP cases) but does not replace the immunophenotypic definition. [[DUFFIELD23]]' },
        next: 'Now classify eight synthetic cases.'
      }
    },
    {
      key: 'lab', label: 'The lab', title: 'The lab: classify B-ALL by genetic subtype', widget: 'h5lab', widgetFirst: true,
      body: '<p>Each case is a short result sheet. Choose a subtype call and press <em>Check against the classifier</em>. It shows the classifier\'s answer, the rule trace, flags for modifiers, and what the sources say about risk. The <em>Sandbox</em> tab lets you set the findings yourself.</p>' +
        '<h3>The rule order the classifier applies</h3>' +
        '<ol>' +
        '<li><strong>A defining fusion</strong> (BCR::ABL1, KMT2A, TCF3::HLF, ETV6::RUNX1, TCF3::PBX1, DUX4, MEF2D, ZNF384, MYC, IGH::IL3) names the entity. [[DUFFIELD23]] [[ALAGGIO22]]</li>' +
        '<li><strong>Chromosome number</strong> (after halving a doubled clone): 24 to 31 near haploid, 32 to 39 low hypodiploid, 51 to 65 high hyperdiploid (WHO-HAEM5 and ICC criteria as I understand them; older literature uses 51 to 67). [[DUFFIELD23]] [[PAULSSON09]]</li>' +
        '<li><strong>iAMP21</strong> on FISH. [[ROBINSON07]]</li>' +
        '<li><strong>A defining sequence variant</strong>: PAX5 p.Pro80Arg or IKZF1 p.Asn159Tyr. [[DUFFIELD23]]</li>' +
        '<li><strong>Ph-like group</strong> by the kinase lesion, with "consistent with" wording when expression was not done. [[DUFFIELD23]]</li>' +
        '<li><strong>B-ALL, NOS</strong> only if RNA-based testing was done; otherwise the work-up is incomplete. [[ALAGGIO22]]</li>' +
        '</ol>' +
        '<p class="verify">The ORDER of steps 1 to 5 is this lesson\'s teaching convention. The sources I read list the entities and say CRLF2 rearrangement can be secondary in iAMP21 and hyperdiploid ALL, but they do not publish a ranking algorithm. PAX5alt, ETV6::RUNX1-like and other expression-defined provisional entities are not assigned by the lab because they require expression clustering. [[DUFFIELD23]]</p>' +
        '<div class="callout"><strong>About this lab</strong>Everything here is invented: chromosome counts, calls and stories are made up, and no patient information is used. The classifier is one defensible teaching order, not a laboratory rule. Real classification needs the full work-up and a qualified reviewer.</div>',
      tutor: {
        say: 'For every case ask in order: is there a fusion, what is the effective chromosome number, is iAMP21 present, is there a defining variant, only then Ph-like. Commit to an answer before pressing Check.',
        do: ['Work case 1 and case 2, then check.', 'In case 4, look for the finding that outranks the CRLF2 rearrangement.', 'In case 5, read the sheet for a doubled clone before you read the count.', 'In case 7, ask which test was never done.'],
        ask: { q: 'Case 6 has an IKZF1 deletion. Why does the classifier not call it a poor-risk subtype?', a: 'The DUX4 rearrangement defines the entity, and the ICC overview reports an excellent prognosis for DUX4-rearranged B-ALL even with IKZF1 deletion. The deletion is a modifier, not a subtype. [[DUFFIELD23]] [[MULLIGHAN09]]' },
        next: 'Then the check: eight questions with explanations.'
      }
    },
    {
      key: 'check', label: 'Check', title: 'Check yourself', widget: 'quiz',
      body: '<p>Answer each question. After a wrong answer you can read the explanation and try again. Your first answer is the one that counts towards the score.</p>',
      tutor: {
        say: 'If you miss one, go back to the lab and rebuild the case in the sandbox. The goals at the bottom fill in as you answer.',
        do: ['Answer all eight questions.', 'For any you miss, rebuild the case in the sandbox first.'],
        next: 'The last step lists every source.'
      }
    },
    {
      key: 'sources', label: 'Sources', title: 'Sources and review status', widget: 'sources', body: ''
    }
  ],

  quiz: [
    { id: 'q1', obj: 0, q: 'Which of these B-ALL subtypes is defined by a chromosome-number range rather than a fusion or a sequence variant?', opts: ['B-ALL with DUX4 rearrangement', 'B-ALL with PAX5 p.Pro80Arg', 'B-ALL, near haploid', 'B-ALL with MEF2D rearrangement'], correct: 2, why: 'In the ICC, near haploid B-ALL is 24 to 31 chromosomes. DUX4 and MEF2D are rearrangements and PAX5 p.Pro80Arg is a sequence variant. [[DUFFIELD23]]' },
    { id: 'q2', obj: 1, q: 'A case has a modal count of 64 chromosomes, almost all in pairs, and an array pattern of a doubled hypodiploid clone. What does the ICC overview\'s description of masked hypodiploidy imply?', opts: ['It may be a hypodiploid leukemia with a doubled clone, whose biology and behavior are hypodiploid', 'It is high hyperdiploid, because 64 is within 51 to 65', 'It cannot be classified by chromosome number', 'It is near haploid whatever the count'], correct: 0, why: 'Both hypodiploid subtypes can double the clone so the count appears hyperdiploid, while the biology is hypodiploid. [[DUFFIELD23]] The lab halves the flagged count (64 becomes 32, low hypodiploid) as this lesson\'s arithmetic. High hyperdiploid is 51 to 65 in the WHO and ICC criteria as I understand them; older literature uses 51 to 67. [[PAULSSON09]]' },
    { id: 'q3', obj: 2, q: 'Why is a CRLF2 rearrangement alone not enough to call B-ALL, BCR::ABL1-like?', opts: ['CRLF2 rearrangement is only ever found in Down syndrome', 'It is always secondary to BCR::ABL1', 'Flow cytometry cannot detect CRLF2 overexpression', 'It is also found as a secondary event in iAMP21 and hyperdiploid ALL'], correct: 3, why: 'The ICC overview notes the CRLF2 translocation is also found as a secondary event in iAMP21 and hyperdiploid ALL, and that CRLF2 overexpression by flow correlates well with the rearranged subset but is not specific. [[DUFFIELD23]]' },
    { id: 'q4', obj: 3, q: 'How is early T-cell precursor (ETP) ALL currently diagnosed in the ICC?', opts: ['By BCL11B rearrangement on FISH', 'By immunophenotype', 'By karyotype', 'By NOTCH1 mutation'], correct: 1, why: 'The ICC overview states ETP ALL is currently diagnosed by immunophenotype, with BCL11B activation defining a subtype of ETP-ALL. [[DUFFIELD23]] The original description is CD1a negative, CD8 negative and CD5 weak with stem-cell or myeloid markers. [[COUSTAN09]]' },
    { id: 'q5', obj: 4, q: 'A B-ALL shows a DUX4 rearrangement and an IKZF1 deletion. What does the lab do with the deletion?', opts: ['Calls it poor-risk because IKZF1 deletion overrides other findings', 'Moves the case to the BCR::ABL1-like group', 'Names the subtype by DUX4 and flags the deletion as a modifier', 'Leaves the case unclassified until IKZF1 is resolved'], correct: 2, why: 'IKZF1 alteration was linked with very poor outcome in a high-risk cohort that excluded some subtypes. [[MULLIGHAN09]] But the ICC overview reports an excellent prognosis for DUX4-rearranged B-ALL even with IKZF1 deletion, so the deletion is flagged, not used to name the subtype. [[DUFFIELD23]]' },
    { id: 'q6', obj: 3, q: 'What does the WHO 5th edition overview say about genetically defined types of T-ALL?', opts: ['There are ten clinically established genetic types', 'Every T-ALL must be assigned to a TAL1 or HOXA group', 'Only NOTCH1 mutation defines a type', 'There is not yet enough evidence to establish genetically defined T-ALL types with clinical relevance'], correct: 3, why: 'WHO-HAEM5 keeps T-ALL NOS and early T-precursor ALL, and says evidence is not yet sufficient for genetically defined types with clinical relevance. The ICC added a BCL11B-activated ETP subtype and eight provisional entities. [[ALAGGIO22]] [[DUFFIELD23]]' },
    { id: 'q7', obj: 2, q: 'How did the frequency of Ph-like ALL change with age in the 1,725-patient precursor B-cell ALL study?', opts: ['It rose from 10% in standard-risk children to 27% in young adults', 'It fell from 27% in children to 10% in young adults', 'It was about 1% at every age', 'It was found only in adults over 40'], correct: 0, why: 'Ph-like ALL increased from 10% among children with standard-risk ALL to 27% among young adults. [[ROBERTS14]] The study was of precursor B-cell ALL across ages; it is not a measure of incidence in the general population.' },
    { id: 'q8', obj: 4, q: 'A synthetic case has a normal karyotype, negative FISH for BCR::ABL1 and KMT2A, and no RNA-based testing. What should the classifier output be?', opts: ['B-ALL, NOS', 'Work-up incomplete: add RNA-based testing, because several defining fusions are cryptic by karyotype', 'B-ALL, high hyperdiploid', 'B-ALL, BCR::ABL1-like'], correct: 1, why: 'B-ALL NOS is reserved for cases unclassifiable after comprehensive testing. [[ALAGGIO22]] ETV6::RUNX1 and DUX4 rearrangement are cryptic by karyotype, so RNA-based testing, FISH or RT-PCR is needed before calling nothing found. [[DUFFIELD23]]' }
  ]
};
