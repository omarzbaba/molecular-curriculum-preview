/* H4 Myelodysplastic neoplasms, clonal hematopoiesis and inherited predisposition: lesson content. Demo prototype.
   DRAFT: not yet reviewed by faculty. Every [[ID]] is a reference in LESSON.refs; numbering is by first appearance.
   Reference checks: PubMed records read 6 December 2026. Full text was read only for Khoury 2022 and Trottier 2024 (PMC); the rest were read at abstract level.
   The ICC paper and the 2022 WHO supplementary table of genes could not be read in full (PMC returned no text for the ICC). The text says where that limits a statement.
   Where a statement has no source in this lesson, the text says so. All lab cases are synthetic: ages, counts, allele fractions and phenotypes are invented. */
window.LESSON = {
  meta: {
    id: 'H4', learner: 'Alex', learnerKey: 'alex', group: 'Hematologic', kicker: 'Hematologic · H4 · Integrated cases',
    title: 'Clonal hematopoiesis, MDS and inherited predisposition',
    lede: 'Decide whether a blood or marrow variant is clonal hematopoiesis, a neoplasm, or possibly a germline finding, and learn the numbers that draw those lines.',
    minutes: 60,
    objectives: [
      'Define CHIP and CCUS, including the variant allele fraction threshold and the X-linked exception, and say what separates each from MDS.',
      'Name the genes most often mutated in clonal hematopoiesis and the findings that raised the chance of a myeloid neoplasm in a cytopenic cohort.',
      'Name the genetic abnormalities that define MDS types in the WHO 5th edition, and say what multi-hit TP53 means.',
      'Say which genes mark inherited predisposition to myeloid neoplasms, what is known about their penetrance and age of onset, and why family history can be absent.',
      'Say when a variant allele fraction near 50% should prompt germline testing, which tissue to test, and why the flag is a prompt and not a conclusion.'
    ],
    lastReviewed: '6 December 2026 (draft)',
    reviewedBy: 'not yet reviewed by faculty; draft written with AI assistance. A self-check against the source texts was done; an independent AI fact-check was run in December 2026 and its findings were applied',
    verifiedOn: '6 December 2026',
    versions: [
      'WHO Classification of Haematolymphoid Tumours, 5th edition, myeloid chapter (Khoury 2022): full text read. This is the main source for the definitions and tables here',
      'International Consensus Classification (ICC) of myeloid neoplasms (Arber 2022): only the abstract was read. The ICC defines some entities and thresholds differently from the WHO 5th edition; this lesson does not describe them and you should read the ICC itself before relying on it',
      'The WHO 5th edition cites a supplementary table for the genes counted in CHIP (Supplemental Data Table S1). That table was not read, so the gene list in the lab is the lesson\'s own short list',
      'Germline predisposition review: Trottier 2024, full text read. Penetrance figures are quoted from that review and may differ in other sources',
      'Newer classifications, guidelines or prognostic updates may exist. Check the current documents before using any threshold here at the bench'
    ]
  },

  refs: {
    KHOURY22: { short: 'Khoury 2022', title: 'The 5th edition of the World Health Organization Classification of Haematolymphoid Tumours: Myeloid and Histiocytic/Dendritic Neoplasms', authors: 'Khoury JD, Solary E, Abla O, et al.', journal: 'Leukemia', year: '2022', status: 'Classification summary paper; full text read (PMC)', pmid: '35732831', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9252913/', open: true, supports: 'CHIP and CCUS definitions (VAF 2% or more, 4% or more for X-linked genes in males; cytopenia thresholds); MDS renamed myelodysplastic neoplasms; Table 3 of MDS types with blast limits; MDS-SF3B1 and MDS-biTP53 definitions; TP53 multi-hit and the presumptive meaning of a VAF of 50% or more; Table 10 of germline predisposition conditions; hypoplastic marrow in GATA2, DDX41 and other germline carriers' },
    ARBER22: { short: 'Arber 2022', title: 'International Consensus Classification of Myeloid Neoplasms and Acute Leukemias: integrating morphologic, clinical, and genomic data', authors: 'Arber DA, Orazi A, Hasserjian RP, et al.', journal: 'Blood', year: '2022', status: 'Abstract only. PMC returned no full text, and a page fetch returned only a cookie notice. Nothing specific to the ICC criteria is asserted in this lesson', pmid: '35767897', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9479031/', open: true, supports: 'Exists as a second, parallel classification of myeloid neoplasms and acute leukemias published in 2022' },
    STEENSMA15: { short: 'Steensma 2015', title: 'Clonal hematopoiesis of indeterminate potential and its distinction from myelodysplastic syndromes', authors: 'Steensma DP, Bejar R, Jaiswal S, et al.', journal: 'Blood', year: '2015', status: 'Review that introduced the term CHIP; abstract read (PubMed), full text not read', pmid: '25931582', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4624443/', open: true, supports: 'CHIP described as clonal expansion from somatic mutation without cytopenia or dysplasia; most people with clonal hematopoiesis never develop MDS; a mutation in a cytopenic patient without other evidence of MDS causes diagnostic uncertainty' },
    JAISWAL14: { short: 'Jaiswal 2014', title: 'Age-related clonal hematopoiesis associated with adverse outcomes', authors: 'Jaiswal S, Fontanillas P, Flannick J, et al.', journal: 'New England Journal of Medicine', year: '2014', status: 'Primary study of 17,182 people; abstract read (PubMed)', pmid: '25426837', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4306669/', open: true, supports: 'Mutations rare under age 40 and 9.5%, 11.7% and 18.4% in the 70 to 79, 80 to 89 and 90 to 108 age bands; most in DNMT3A, TET2 and ASXL1; hematologic cancer hazard ratio 11.1; all-cause mortality hazard ratio 1.4' },
    GENOVESE14: { short: 'Genovese 2014', title: 'Clonal hematopoiesis and blood-cancer risk inferred from blood DNA sequence', authors: 'Genovese G, Kähler AK, Handsaker RE, et al.', journal: 'New England Journal of Medicine', year: '2014', status: 'Primary study of 12,380 people; abstract read (PubMed)', pmid: '25426838', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4290021/', open: true, supports: 'Clonal hematopoiesis in 10% of people over 65 and 1% of those under 50; DNMT3A, ASXL1 and TET2 most often; hazard ratio 12.9 for later hematologic cancer; about 42% of hematologic cancers arose in people with clonality at sampling' },
    MALCOVATI17: { short: 'Malcovati 2017', title: 'Clinical significance of somatic mutation in unexplained blood cytopenia', authors: 'Malcovati L, Gallì A, Travaglino E, et al.', journal: 'Blood', year: '2017', status: 'Primary prospective cohort (683 learning, 190 validation); abstract read (PubMed)', pmid: '28424163', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5542849/', open: true, supports: '435 of 683 cytopenic patients carried a mutation; VAF of 0.10 or more, or 2 or more mutations, had positive predictive value 0.86 and 0.88 for a myeloid neoplasm; spliceosome mutations and co-mutation patterns with TET2, DNMT3A or ASXL1 had 0.86 to 1.0; hazard ratio 13.9 for later neoplasm in inconclusive patients' },
    PAPAE13: { short: 'Papaemmanuil 2013', title: 'Clinical and biological implications of driver mutations in myelodysplastic syndromes', authors: 'Papaemmanuil E, Gerstung M, Malcovati L, et al.', journal: 'Blood', year: '2013', status: 'Primary cohort study (738 patients, 111 genes); abstract read (PubMed)', pmid: '24030381', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3837510/', open: true, supports: '78% of patients had one or more oncogenic mutation; mutations in RNA splicing, DNA modification, chromatin regulation and signaling; early drivers often splicing genes; leukemia-free survival worsened as driver number rose' },
    BERNARD22: { short: 'Bernard 2022', title: 'Molecular International Prognostic Scoring System for Myelodysplastic Syndromes', authors: 'Bernard E, Tuechler H, Greenberg PL, et al.', journal: 'NEJM Evidence', year: '2022', status: 'Primary study (2,957 patients, 152 genes); abstract read (PubMed)', pmid: '38319256', url: 'https://doi.org/10.1056/EVIDoa2200008', open: true, supports: 'Oncogenic alteration in 94%; TP53 multi-hit, FLT3 mutations and MLL partial tandem duplication were top adverse predictors; SF3B1 favorable but modulated by co-mutation; IPSS-M improved discrimination over IPSS-R and restratified 46% of patients' },
    SEBERT19: { short: 'Sébert 2019', title: 'Germline DDX41 mutations define a significant entity within adult MDS/AML patients', authors: 'Sébert M, Passet M, Raimbault A, et al.', journal: 'Blood', year: '2019', status: 'Primary cohort study (1,385 patients); abstract read (PubMed)', pmid: '31484648', url: 'https://doi.org/10.1182/blood.2019000909', open: true, supports: 'Causal germline DDX41 variants in 33 of 1,385 (2.4%); median age 69; 79% men; 27% had a family history; 46% had earlier cytopenia; 85% normal karyotype; second DDX41 mutation in 79%' },
    DUPLOYEZ22: { short: 'Duployez 2022', title: 'Prognostic impact of DDX41 germline mutations in intensively treated acute myeloid leukemia patients: an ALFA-FILO study', authors: 'Duployez N, Largeaud L, Duchmann M, et al.', journal: 'Blood', year: '2022', status: 'Primary study; abstract read (PubMed)', pmid: '35443031', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9389637/', open: true, supports: '191 patients with germline DDX41 AML; about 5% prevalence among AML in the comparison; second somatic DDX41 mutation in 82%; higher complete remission rate than DDX41 wild-type intermediate or adverse-risk patients' },
    TROTTIER24: { short: 'Trottier 2024', title: 'Germline predisposition to myeloid neoplasms: characteristics and management of high versus variable penetrance disorders', authors: 'Trottier AM, Feurstein S, Godley LA.', journal: 'Best Practice & Research Clinical Haematology', year: '2024', status: 'Review; full text read (PMC). Penetrance figures are the review\'s pooled estimates', pmid: '38490765', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13170486/', open: true, supports: 'Penetrance: CEBPA 5-prime variants nearly complete, 3-prime about 46%; GATA2 about 75% with median age about 20; RUNX1 about 44%; DDX41 about 50%, median onset 66 to 68, in 2 to 6% of adult MDS/AML; TP53 Li-Fraumeni lifetime cancer risk; GATA2 de novo in up to 80%; use cultured skin fibroblasts or marrow stromal cells to avoid mistaking a somatic variant for a germline one; donor selection; SAMD9/9L loss in blood' },
    OBROCHTA18: { short: 'Obrochta 2018', title: 'Identifying patients with genetic predisposition to acute myeloid leukemia', authors: 'Obrochta E, Godley LA.', journal: 'Best Practice & Research Clinical Haematology', year: '2018', status: 'Review; abstract read (PubMed)', pmid: '30466750', url: 'https://doi.org/10.1016/j.beha.2018.09.014', open: true, supports: 'Prognostic panels on tumor DNA can find germline syndromes but can lack coverage of predisposition genes and often are not designed to detect deletions and duplications' }
  },

  steps: [
    {
      key: 'welcome', label: 'Welcome', title: 'Welcome: one variant, three possible meanings',
      body: '<p>A variant in <em>TET2</em> or <em>DDX41</em> in a blood or marrow sample can mean three different things. It may be <strong>clonal hematopoiesis</strong>, a clone with no disease. It may be a <strong>myeloid neoplasm</strong>. Or it may be <strong>inherited</strong> and present in every cell. This lesson teaches how to tell them apart using the definitions, the numbers and the follow-up tests.</p>' +
        '<div class="keyrow"><div><b>About 60 min</b><span>in ten short steps</span></div><div><b>One lab</b><span>eight synthetic cases to classify</span></div><div><b>Eight questions</b><span>with an explanation for each</span></div></div>' +
        '<div class="callout"><strong>Before you start</strong>H1 covered clonality and specimen choice and H3 covers the mutations used in AML. This lesson stays with MDS, its precursor states and inherited risk. Where a number is the lesson\'s own teaching convention, the text says so.</div>',
      tutor: {
        say: 'Hi {name}. The hardest part of this topic is not the genes. It is knowing which label a variant has earned. The lab asks you for a label and for a germline flag, and then shows which rules led to the answer.',
        do: ['Read the five goals; the last step checks each one.', 'Press the ? button at the top any time to replay the quick tour.'],
        ask: { q: 'Name the three things a variant found in blood or marrow could represent.', a: 'Clonal hematopoiesis without disease, a myeloid neoplasm such as MDS, or an inherited (germline) variant. The rest of the lesson is about telling them apart. [[STEENSMA15]]' },
        next: 'Next, the definitions of CHIP, CCUS and MDS.'
      }
    },
    {
      key: 'defs', label: 'Definitions', title: 'CHIP, CCUS and MDS: the definitions',
      body: '<p>Clonal hematopoiesis arises when a blood stem cell acquires a mutation that lets its descendants expand. It becomes more common with age. [[STEENSMA15]] The term <strong>CHIP</strong>, clonal hematopoiesis of indeterminate potential, was proposed for such expansions in people without cytopenia or dysplasia, by analogy with other precursor states that usually stay benign. Most people with clonal hematopoiesis never develop MDS. [[STEENSMA15]]</p>' +
        '<p>The WHO 5th edition writes the definitions down. [[KHOURY22]]</p>' +
        '<table class="mstab"><thead><tr><th>Term</th><th>Definition in the WHO 5th edition</th></tr></thead><tbody>' +
        '<tr><td>CHIP</td><td>Somatic mutations of myeloid-malignancy-associated genes in blood or marrow at a variant allele fraction (VAF) of 2% or more (4% or more for X-linked genes in males), in a person without a diagnosed hematologic disorder or unexplained cytopenia. The significance of lower-level variants is unclear.</td></tr>' +
        '<tr><td>CCUS</td><td>CHIP together with one or more persistent cytopenias that are otherwise unexplained and that do not meet criteria for a defined myeloid neoplasm.</td></tr>' +
        '<tr><td>Cytopenia</td><td>Hemoglobin under 13 g/dL in males and under 12 g/dL in females; absolute neutrophil count under 1.8 x 10<sup>9</sup>/L; platelets under 150 x 10<sup>9</sup>/L. The same definitions are used for CCUS, MDS and MDS/MPN.</td></tr>' +
        '<tr><td>MDS</td><td>The WHO 5th edition renames myelodysplastic syndromes as myelodysplastic neoplasms. They are clonal neoplasms defined by cytopenias and morphologic dysplasia.</td></tr></tbody></table>' +
        '<p>Two cautions. First, the WHO 5th edition counts only variants in myeloid-malignancy-associated genes and points to a supplementary table of those genes, which I did not read; the lab uses a short gene list of my own. [[KHOURY22]] Second, the International Consensus Classification (ICC) is a second classification published in 2022. [[ARBER22]] I read only its abstract, so I do not describe its thresholds. If your laboratory follows the ICC, read its CHIP, CCUS and MDS criteria directly.</p>' +
        '<p>The lab also uses a simplification: it treats "persistent cytopenia plus dysplasia" as MDS. The WHO criteria for how much dysplasia counts are not scored here.</p>',
      tutor: {
        say: 'Notice that CHIP and CCUS differ by only one thing: whether a cytopenia is present and unexplained. MDS adds dysplasia. A VAF number alone never gives the label.',
        do: ['Cover the table. State the VAF threshold and its X-linked exception.', 'Say which single finding turns CHIP into CCUS.'],
        ask: { q: 'A male patient has a variant in an X-linked myeloid gene at a VAF of 3% and no cytopenia. Is it CHIP?', a: 'No. For X-linked genes in males the WHO 5th edition threshold is 4% or more, so 3% does not qualify. The same VAF in a female patient would. [[KHOURY22]]' },
        next: 'Next, which genes and patterns matter.'
      }
    },
    {
      key: 'patterns', label: 'Mutation patterns', title: 'Which genes, and what the patterns predict',
      body: '<h3>Clonal hematopoiesis in people without disease</h3>' +
        '<p>Two 2014 studies sequenced blood from thousands of people not selected for blood disease. Detectable clonal mutations were rare under age 40 and rose with age; in one study they were found in 9.5% of people aged 70 to 79, 11.7% of those aged 80 to 89 and 18.4% of those aged 90 to 108. [[JAISWAL14]] In the other, clonal hematopoiesis was seen in 10% of people over 65 and in 1% of those under 50. [[GENOVESE14]] In both, the genes mutated most often were <em>DNMT3A</em>, <em>TET2</em> and <em>ASXL1</em>. [[JAISWAL14]] [[GENOVESE14]] The risk of a later hematologic cancer was raised (hazard ratios 11.1 and 12.9 in the two studies), and the first study also found a raised all-cause mortality (hazard ratio 1.4). [[JAISWAL14]] [[GENOVESE14]] A high hazard ratio on a small absolute risk is still a small absolute risk; these abstracts do not give the yearly risk, so this lesson does not state one.</p>' +
        '<h3>Mutations in MDS</h3>' +
        '<p>In a cohort of 738 patients with MDS or closely related neoplasms studied with a 111-gene panel, 78% had one or more oncogenic mutation. The mutated genes fell into RNA splicing, DNA modification, chromatin regulation and signaling. Early drivers were often splicing genes, and leukemia-free survival fell as the number of driver mutations rose. [[PAPAE13]] A larger later cohort of 2,957 patients (152 genes) found an oncogenic alteration in 94%. [[BERNARD22]]</p>' +
        '<h3>When a cytopenic patient carries a mutation</h3>' +
        '<p>In a prospective cohort of patients with unexplained cytopenia, 435 of 683 carried a somatic mutation in a 40-gene panel. A VAF of 0.10 or more, or two or more mutations, had a positive predictive value of 0.86 and 0.88 for a myeloid neoplasm; spliceosome mutations and co-mutation patterns involving <em>TET2</em>, <em>DNMT3A</em> or <em>ASXL1</em> had values from 0.86 to 1.0. Among patients with inconclusive findings, one or more mutations carried a hazard ratio of 13.9 for developing a neoplasm. The results were confirmed in a 190-patient validation cohort. [[MALCOVATI17]] The lab flags these patterns for CCUS cases. That study reports predictive values in its own cohort, not a threshold for treatment; this lesson uses it only to tell you that a pattern deserves closer follow-up.</p>',
      tutor: {
        say: 'Hold two ideas at once. The same three genes dominate clonal hematopoiesis in healthy older people, so a mutation alone proves little. But in a cytopenic patient, a large clone, several mutations or a spliceosome gene move the odds sharply.',
        do: ['Name the three most common clonal hematopoiesis genes.', 'List the three Malcovati findings with predictive values of 0.86 or higher.'],
        ask: { q: 'Why is a DNMT3A mutation found in a healthy 75-year-old not enough to diagnose a blood cancer?', a: 'Because such mutations are common in older people with no blood disease, and most people with clonal hematopoiesis never develop MDS. The definition of MDS needs cytopenia and dysplasia, not a mutation alone. [[JAISWAL14]] [[STEENSMA15]] [[KHOURY22]]' },
        next: 'Next, how to read a variant allele fraction.'
      }
    },
    {
      key: 'vaf', label: 'Reading VAF', title: 'Reading the variant allele fraction',
      body: '<p>The variant allele fraction is the share of sequencing reads at a position that carry the variant. For a heterozygous change in a diploid region, a variant present in every cell would give about 50% of reads, and a variant present in a clone gives about half the fraction of cells in that clone. That arithmetic is general genetics and is the lesson\'s own explanation, not a quoted rule.</p>' +
        '<p>Three consequences matter at the bench.</p>' +
        '<ul>' +
        '<li><strong>Low VAF is not automatically disease, and very low VAF is not automatically noise.</strong> The WHO 5th edition sets 2% as the lower bound for CHIP and says the significance of lower-level variants is unclear. [[KHOURY22]]</li>' +
        '<li><strong>High VAF in a cytopenic patient raised the chance of a neoplasm.</strong> A VAF of 0.10 or more was one of the findings with a high positive predictive value in the Malcovati cohort. [[MALCOVATI17]]</li>' +
        '<li><strong>About 50% is ambiguous.</strong> A germline variant gives about 50%, but so can a large somatic clone. For <em>TP53</em>, the WHO 5th edition says a VAF of 50% or more may be regarded as presumptive, not definitive, evidence of copy loss of the other allele or copy-neutral loss of heterozygosity, and only when a constitutional <em>TP53</em> variant can be ruled out. [[KHOURY22]] That sentence is the reason this lesson asks for germline confirmation rather than guessing from the VAF.</li>' +
        '</ul>' +
        '<p class="verify">Teaching convention: the lab flags a variant in <em>DDX41</em>, <em>RUNX1</em>, <em>GATA2</em>, <em>CEBPA</em> or <em>TP53</em> with a VAF from 40% to 60% as a possible germline variant. The band is my own convention built on the 50% arithmetic above. I did not find a published threshold for it in the sources read, so do not quote it as a guideline. Other genes (for example <em>SAMD9</em> and <em>SAMD9L</em>) behave differently: clonal evolution can lose the mutated chromosome in blood, which hides the germline variant in blood DNA. [[TROTTIER24]]</p>',
      tutor: {
        say: 'Think of the 40 to 60% band as a prompt to ask a question, not an answer. The question is: could this variant be in every cell of this person?',
        do: ['Explain in a sentence why a germline variant sits near 50%.', 'Explain why a large somatic clone can sit there too.'],
        ask: { q: 'A TP53 variant has a VAF of 52%. What are two explanations?', a: 'A constitutional (germline) variant, or a somatic variant in a large clone with copy loss or copy-neutral loss of heterozygosity of the other allele. The WHO 5th edition treats 50% or more as presumptive for the second explanation only once a constitutional variant is ruled out. [[KHOURY22]]' },
        next: 'Next, the genetic abnormalities that define MDS types.'
      }
    },
    {
      key: 'defining', label: 'MDS types', title: 'Genetic abnormalities that define MDS types',
      body: '<p>The WHO 5th edition groups MDS into types defined by genetics and types defined by morphology. [[KHOURY22]]</p>' +
        '<table class="mstab"><thead><tr><th>Type</th><th>Key requirements as tabulated</th></tr></thead><tbody>' +
        '<tr><td>MDS-5q</td><td>Blasts under 5% in marrow and under 2% in blood; 5q deletion alone or with one other abnormality other than monosomy 7 or 7q deletion</td></tr>' +
        '<tr><td>MDS-SF3B1</td><td>Low blasts; <em>SF3B1</em> mutation; absence of 5q deletion, monosomy 7 or complex karyotype. 15% or more ring sideroblasts may substitute for the mutation</td></tr>' +
        '<tr><td>MDS-biTP53</td><td>Blasts under 20% in marrow and blood; usually complex karyotype; two or more <em>TP53</em> mutations, or one mutation with <em>TP53</em> copy loss or copy-neutral LOH</td></tr>' +
        '<tr><td>MDS-LB, MDS-h, MDS-IB1, MDS-IB2, MDS-f</td><td>Defined by blasts and morphology: LB under 5% marrow and under 2% blood; IB1 5 to 9% marrow or 2 to 4% blood; IB2 10 to 19% marrow, 5 to 19% blood or Auer rods; hypoplastic (h) and fibrosis (f) are morphologic types</td></tr></tbody></table>' +
        '<p>The WHO text says MDS-biTP53 supersedes MDS-5q and MDS-SF3B1. [[KHOURY22]] Pathogenic <em>TP53</em> alterations of any kind were found in 7 to 11% of MDS in the studies it cites, and about two-thirds of those patients had multiple hits. Clinical detection uses sequencing covering at least exons 4 to 11, often with FISH or array to look for copy-number loss. [[KHOURY22]] The same text says over 90% of MDS-biTP53 patients have complex karyotype and that published data suggest MDS-biTP53 may be regarded as AML-equivalent for therapeutic considerations. [[KHOURY22]]</p>' +
        '<p>Mutation data also feed risk scores. In the IPSS-M study, <em>TP53</em> multi-hit, <em>FLT3</em> mutations and <em>MLL</em> partial tandem duplication were the top adverse predictors, while <em>SF3B1</em> mutation was favorable but depended on co-mutation. The score improved discrimination over the older IPSS-R and restratified 46% of patients. [[BERNARD22]]</p>' +
        '<p class="verify">The lab uses a simplified, marrow-only version of these rules, leaves out MDS-5q, and does not resolve MDS-h or MDS-f (a truly hypoplastic marrow would raise MDS-h in the full classification). Where blood blast percentages or Auer rods would change a type, the lab does not model that.</p>',
      tutor: {
        say: 'Read the table as a decision order: biallelic TP53 first, because the WHO text says it supersedes MDS-5q and MDS-SF3B1 (the lab also places it ahead of the blast-based types as a simplification), then SF3B1 with low blasts, then the blast-based types.',
        do: ['Say what counts as biallelic TP53.', 'Say what blasts separate IB1 from IB2 in marrow.'],
        ask: { q: 'A patient has one TP53 mutation at 35% and a 17p deletion by FISH. Is that biallelic TP53 inactivation?', a: 'Yes under the WHO 5th edition wording: one mutation with evidence of TP53 copy number loss counts, as do two or more mutations. [[KHOURY22]]' },
        next: 'Next, inherited predisposition.'
      }
    },
    {
      key: 'germline', label: 'Germline', title: 'Inherited predisposition to myeloid neoplasms',
      body: '<p>The WHO 5th edition adds a section on myeloid neoplasms with germline predisposition, grouped into three subtypes, and says genetic counseling and family history are expected parts of the diagnostic evaluation. [[KHOURY22]]</p>' +
        '<table class="mstab"><thead><tr><th>Group</th><th>Genes in the scope of this lesson</th></tr></thead><tbody>' +
        '<tr><td>Without a pre-existing platelet disorder or organ dysfunction</td><td><em>CEBPA</em>, <em>DDX41</em>, <em>TP53</em> (Li-Fraumeni syndrome)</td></tr>' +
        '<tr><td>With a pre-existing platelet disorder</td><td><em>RUNX1</em> (also <em>ANKRD26</em>, <em>ETV6</em>)</td></tr>' +
        '<tr><td>With potential organ dysfunction</td><td><em>GATA2</em> deficiency (also bone marrow failure syndromes, telomere biology disorders and others)</td></tr></tbody></table>' +
        '<p>The WHO text also notes that people with germline variants in <em>GATA2</em>, <em>DDX41</em>, Fanconi anemia or telomerase complex genes can have a hypoplastic marrow, evolve to MDS or AML, and not respond to immunosuppressive treatment. [[KHOURY22]]</p>' +
        '<p>One review put numbers on the differences. All figures below are that review\'s estimates. [[TROTTIER24]]</p>' +
        '<ul>' +
        '<li><strong><em>CEBPA</em></strong>: 5-prime variants are nearly completely penetrant for AML; 3-prime variants about 46%.</li>' +
        '<li><strong><em>GATA2</em></strong>: myeloid neoplasm in about 75% of carriers, median age about 20; arises de novo in up to 80%, so a striking family history is often absent.</li>' +
        '<li><strong><em>RUNX1</em></strong>: about 44% malignant penetrance, with near-complete penetrance for thrombocytopenia and platelet function defects.</li>' +
        '<li><strong><em>DDX41</em></strong>: about 50% penetrance; median onset 66 to 68 years, like sporadic MDS or AML; 2 to 6% of adult MDS/AML; hypocellular marrow and normal karyotype are common; reported to have a favorable prognosis in AML (higher complete remission rates), though relapse rates converge with comparison groups over time.</li>' +
        '<li><strong><em>TP53</em></strong> (Li-Fraumeni): very high lifetime cancer risk, estimated at 70% or more in men and 90% or more in women; myeloid neoplasms are a small share (2 to 4%) of the cancers; chemotherapy and radiation carry a high risk of second and therapy-related cancers.</li>' +
        '</ul>' +
        '<p>Two primary studies show how often germline <em>DDX41</em> is found. In an unselected cohort of 1,385 adults with MDS or AML, causal germline variants were found in 33 (2.4%); 27% had a family history, 46% had a personal history of earlier cytopenia, and 79% had a second somatic <em>DDX41</em> mutation. [[SEBERT19]] In an AML cohort, germline <em>DDX41</em> accounted for about 5% of the AML patients in the comparison, a second somatic <em>DDX41</em> mutation was present in 82%, and complete remission rates were higher than in <em>DDX41</em> wild-type intermediate or adverse-risk patients, but relapse rates, lower at 1 year, were similar by 3 years. [[DUPLOYEZ22]] Together they explain a typical teaching pattern: an older man, a hypocellular marrow, a normal karyotype, one variant near 50% and a second at lower VAF.</p>',
      tutor: {
        say: 'The take-home is that absence of a family history does not exclude a germline cause. Two of the genes here, GATA2 and DDX41, often present without one.',
        do: ['Match each gene to its group in the table.', 'Say which of the five has a typical onset in the same decade as sporadic MDS.'],
        ask: { q: 'A 28-year-old with MDS, no family history. Why still consider GATA2?', a: 'Because GATA2 deficiency often arises de novo (up to 80%), so a family history can be absent, and its median age of myeloid neoplasm is about 20. [[TROTTIER24]]' },
        next: 'Next, how to confirm a germline flag and why it matters.'
      }
    },
    {
      key: 'confirm', label: 'Confirm', title: 'Confirming a germline flag, and why it matters',
      body: '<p>In MDS and AML the blood and marrow carry the malignant clone, so a variant seen there can be germline or somatic. The review recommends testing tissue that is free of hematopoietic cells, such as cultured skin fibroblasts or cultured marrow-derived mesenchymal stromal cells, so that a somatic variant is not mistaken for a germline one. The stromal cells can come from a marrow culture, for example the leftover cells in a cytogenetic culture flask. [[TROTTIER24]]</p>' +
        '<p>Two further points from the same review. For <em>SAMD9</em> and <em>SAMD9L</em>, the clone can lose the chromosome carrying the variant, so blood DNA may miss the germline variant and non-hematopoietic tissue is needed. [[TROTTIER24]] And donor choice matters in transplant: a related donor lacking the same predisposition variant, or an unrelated donor, is strongly recommended for high-penetrance conditions such as <em>CEBPA</em>, so the same variant is not given back. [[TROTTIER24]]</p>' +
        '<p>Assay design is also a reason to flag. One review noted that panels run on tumor DNA can find germline syndromes but can lack coverage of predisposition genes, and are often not designed to detect deletions and duplications. [[OBROCHTA18]] A germline-negative result on a panel is therefore only as good as the panel.</p>' +
        '<div class="callout"><strong>What the flag does and does not mean</strong>A flag means: confirm in non-hematopoietic tissue and consider counseling. It does not mean the variant is pathogenic (that is classification, as in D5) and it does not mean the diagnosis is MDS or not. Disclosing a possible germline result to a patient or family is a consent and counseling matter (see L4 and G8). This lesson does not tell you how to word that conversation.</div>',
      tutor: {
        say: 'Two questions in order: is it in every cell of this person, and is it pathogenic? The first is the tissue, the second is classification. Do not skip the first.',
        do: ['Name one tissue acceptable for confirmation.', 'Say why marrow DNA alone cannot settle it.'],
        ask: { q: 'Why not confirm a germline variant by re-sequencing the same marrow sample?', a: 'Because the marrow DNA comes from the same clonal blood cells in which the variant was found, so it cannot show whether the variant is present in non-hematopoietic cells. The review recommends tissue free of hematopoietic contamination, such as cultured skin fibroblasts or marrow stromal cells. [[TROTTIER24]]' },
        next: 'Now the lab: classify eight synthetic cases.'
      }
    },
    {
      key: 'lab', label: 'The lab', title: 'The lab: classify eight synthetic cases', widget: 'h4lab', widgetFirst: true,
      body: '<p>Each case gives a few synthetic facts and the variants found. Pick one category and decide whether a germline flag is warranted. After you press <em>Check against the rules</em> the lab shows the category and flag it computes, the steps it took, and the reason.</p>' +
        '<h3>The rule card the lab applies</h3>' +
        '<ul>' +
        '<li>CHIP-level variant: VAF of 2% or more, or 4% or more for X-linked genes in males, in a gene on the lab\'s own short list. [[KHOURY22]]</li>' +
        '<li>CCUS is CHIP plus persistent unexplained cytopenia without MDS. [[KHOURY22]] Higher-risk pattern shown for CCUS: VAF 0.10 or more, two or more mutations, or a spliceosome gene. [[MALCOVATI17]]</li>' +
        '<li>MDS in this lab means persistent cytopenia plus dysplasia with marrow blasts under 20%; the dysplasia criteria themselves are not scored. Types follow the WHO 5th edition table in a simplified order: biallelic <em>TP53</em>, then <em>SF3B1</em> with blasts under 5% and no 5q deletion, monosomy 7 or complex karyotype, then blasts of 5% or more, then low blasts. [[KHOURY22]]</li>' +
        '<li>Germline flag: a variant in <em>DDX41</em>, <em>RUNX1</em>, <em>GATA2</em>, <em>CEBPA</em> or <em>TP53</em> with a VAF from 40% to 60%. This band is the lesson\'s own convention. [[TROTTIER24]]</li>' +
        '<li>If the lab rules give a flag and no MDS, the lab answer is to hold the clonal label until germline testing. That sequencing is a teaching choice, drawn from the confirmation advice above. [[TROTTIER24]]</li>' +
        '</ul>' +
        '<p class="verify">Case details, allele fractions and ages are invented. The lab cannot tell you what to do for a real patient. The rules are a simplification of the cited classifications and are not a laboratory procedure.</p>' +
        '<div class="callout"><strong>About this lab</strong>Everything here is synthetic. No real patient, sample or laboratory result is used. Gene symbols are real because the lesson is about those genes; no variant coordinates are given.</div>',
      tutor: {
        say: 'Work each case in the same order: is there a variant at threshold, is there cytopenia, is there dysplasia, then ask separately whether the VAF and gene call for a germline flag. Cases 4, 5 and 6 are the interesting ones.',
        do: ['Try each case before you press the check button.', 'In Case 4, notice that the answer has both a category and a flag.', 'In Case 8, think about the patient\'s sex before the gene.'],
        ask: { q: 'In Case 6, why is the DDX41 variant at 18% not part of the germline flag?', a: 'The flag looks for a variant in the 40% to 60% band, which fits a variant present in every cell. A variant at 18% fits a somatic second hit in a subclone, which is the usual partner of a germline DDX41 variant. [[SEBERT19]] The band itself is this lesson\'s own convention.' },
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
    { id: 'q1', obj: 0, q: 'In the WHO 5th edition, what defines CHIP?', opts: ['A mutation at any allele fraction in a person with a normal blood count', 'A somatic mutation in a myeloid-associated gene at a VAF of 2% or more (4% or more for X-linked genes in males), without a diagnosed hematologic disorder or unexplained cytopenia', 'A mutation at a VAF of 10% or more together with dysplasia', 'A mutation at a VAF of 5% or more in a patient with cytopenia'], correct: 1, why: 'CHIP is defined by a VAF of 2% or more (4% or more for X-linked genes in males) in a person without a diagnosed hematologic disorder or unexplained cytopenia. Lower-level variants have unclear significance. [[KHOURY22]]' },
    { id: 'q2', obj: 0, q: 'A 68-year-old has a TET2 variant at 8% and a persistent anemia with no other cause. The marrow does not meet criteria for a defined neoplasm. What is the best label?', opts: ['CHIP', 'No label, because the VAF is under 10%', 'MDS with low blasts', 'CCUS'], correct: 3, why: 'CHIP plus one or more persistent, otherwise unexplained cytopenias that do not meet criteria for a defined myeloid neoplasm is CCUS. [[KHOURY22]]' },
    { id: 'q3', obj: 1, q: 'Which three genes accounted for most clonal hematopoiesis mutations in the two 2014 population studies?', opts: ['DNMT3A, TET2 and ASXL1', 'TP53, RUNX1 and GATA2', 'SF3B1, SRSF2 and U2AF1', 'DDX41, CEBPA and FLT3'], correct: 0, why: 'Both studies found most mutations in DNMT3A, TET2 and ASXL1 (the abstracts name them as the most frequent). [[JAISWAL14]] [[GENOVESE14]]' },
    { id: 'q4', obj: 1, q: 'In patients with unexplained cytopenia, which finding had a positive predictive value of 0.86 or 0.88 for a myeloid neoplasm in the Malcovati cohort?', opts: ['Any single mutation at any VAF', 'Age over 70 years', 'A VAF of 0.10 or more, or two or more mutations', 'A DNMT3A mutation alone'], correct: 2, why: 'A mutation with a VAF of 0.10 or more had a positive predictive value of 0.86, and two or more mutations 0.88. The abstract does not give a predictive value for DNMT3A alone, and having any single mutation was common (435 of 683). [[MALCOVATI17]]' },
    { id: 'q5', obj: 2, q: 'Which finding meets the WHO 5th edition genetic definition of MDS with biallelic TP53 inactivation?', opts: ['One TP53 mutation at 12% VAF with a normal karyotype', 'Two or more TP53 mutations, or one mutation with evidence of TP53 copy loss or copy-neutral LOH', 'A TP53 variant at 50% VAF, whatever else is known', 'Any TP53 mutation with 20% or more blasts'], correct: 1, why: 'The table gives two or more TP53 mutations, or one mutation with evidence of TP53 copy number loss or cnLOH, with blasts under 20%. A VAF of 50% or more is only presumptive evidence, and only when a constitutional variant has been ruled out. [[KHOURY22]]' },
    { id: 'q6', obj: 3, q: 'Which statement about germline DDX41 predisposition is supported by the sources read?', opts: ['It always comes with a strong family history', 'It causes disease in childhood in most carriers', 'It is excluded when the karyotype is normal', 'It is often found without a family history, and a second somatic DDX41 mutation is common'], correct: 3, why: 'In an unselected cohort only 27% had a family history and 79% had a second somatic DDX41 mutation; normal karyotype was common (85%). Typical onset is in the late sixties, like sporadic disease. [[SEBERT19]] [[TROTTIER24]]' },
    { id: 'q7', obj: 4, q: 'Which sample is recommended to confirm a suspected germline variant in a patient with a myeloid neoplasm?', opts: ['Cultured skin fibroblasts, or cultured marrow stromal cells', 'A second aliquot of the diagnostic marrow DNA', 'Peripheral blood drawn on the day of the marrow', 'Any sample, since the VAF near 50% settles it'], correct: 0, why: 'The review recommends tissue free of hematopoietic contamination, such as cultured skin fibroblasts or cultured marrow stromal cells, so a somatic variant is not mistaken for a germline one. A VAF near 50% is a prompt, not proof. [[TROTTIER24]] [[KHOURY22]]' },
    { id: 'q8', obj: 3, q: 'A 24-year-old has MDS, a low platelet count and an infection history, and no family history of blood disease. Why should GATA2 deficiency stay on the list?', opts: ['Because GATA2 deficiency is only seen with a positive family history', 'Because GATA2 variants never occur in blood cells', 'Because GATA2 deficiency often arises de novo, so family history can be absent, and its median age of myeloid neoplasm is young', 'Because MDS in young adults is always germline'], correct: 2, why: 'The review reports that GATA2 deficiency arises de novo in up to 80% of cases, with a median age of myeloid neoplasm of about 20 years, so a lack of family history does not exclude it. The statement that MDS in young adults is always germline is not supported. [[TROTTIER24]]' }
  ]
};
