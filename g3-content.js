/* G3 Developmental disorders and microdeletion syndromes (chromosomal microarray, recurrent CNV syndromes, Down syndrome, CNV scoring): lesson content. Demo prototype.
   DRAFT: not yet reviewed by faculty. Every [[ID]] is a reference in LESSON.refs; numbering is by first appearance.
   Reference checks: PubMed records read 6 December 2026; the PMC full text of the ACMG/ClinGen CNV standard (including its two scoring tables) was read; the other papers were read at abstract level only; one public ClinGen page was read at front-page level.
   Where a statement has no source read in this lesson, the text says so or marks it as the lesson's own teaching convention. All lab cases are synthetic: fictional regions, genes, coordinates and counts. */
window.LESSON = {
  meta: {
    id: 'G3', learner: 'Alex', learnerKey: 'alex', group: 'Germline', kicker: 'Germline · G3 · Simulator lesson',
    title: 'Chromosomal microarray in developmental disorders: recurrent syndromes and CNV classification',
    lede: 'Why microarray is a first-tier test, what the recurrent copy-number syndromes and Down syndrome look like on it, and how to score and classify a copy-number variant with the ACMG/ClinGen standard.',
    minutes: 60,
    objectives: [
      'Say what chromosomal microarray detects and misses, how its yield compares with the G-banded karyotype in the sources read, and where exome or genome sequencing fits.',
      'Describe 22q11.2 deletion syndrome, 16p11.2 deletion and duplication, and Down syndrome at the level the sources support, and say what was not verified.',
      'Score a copy-number loss or gain with the ACMG/ClinGen points metric and read the class from the total (Pathogenic at 0.99 or more; Likely pathogenic 0.90 to 0.98; uncertain significance -0.89 to 0.89; Likely benign -0.90 to -0.98; Benign -0.99 or less).',
      'Explain why classification is kept separate from the reason for referral, why the points are guidance and not statistics, and what a report should state.'
    ],
    lastReviewed: '6 December 2026 (draft)',
    reviewedBy: 'not yet reviewed by faculty; draft written with AI assistance. A self-check against the source texts was done; an independent AI fact-check was run in December 2026 and its findings were applied',
    verifiedOn: '6 December 2026',
    versions: [
      'ACMG/ClinGen technical standards for the interpretation and reporting of constitutional copy-number variants: Genetics in Medicine 2020 (online 2019), the five-tier points framework. Full text and its Tables 1 and 2 read. The four supplements (category-by-category caveats, validation, worked examples, report examples) were not read; the online ClinGen calculator was not used',
      'ISCA consensus on chromosomal microarray as a first-tier test: 2010. Abstract read only. This is old; later yield studies were not read',
      'ACMG exome and genome sequencing guideline for congenital anomalies, developmental delay and intellectual disability: 2021. Abstract read only',
      'ACMG autism genetics evaluation guideline: 2013 revision. Abstract read only. Whether a newer version exists was not checked',
      'Gene and region dosage-sensitivity curation: ClinGen web page front matter only, read 6 December 2026. The score definitions were not on the page read',
      'This lesson covers constitutional (germline) copy-number variants. Acquired CNVs in cancer are outside the CNV standard read here. Prenatal array is G2; the general points idea for sequence variants is D5; CNV scoring as a stand-alone skill is D7'
    ]
  },

  refs: {
    RIGGS20: { short: 'Riggs 2020', title: 'Technical standards for the interpretation and reporting of constitutional copy-number variants: a joint consensus recommendation of the American College of Medical Genetics and Genomics (ACMG) and the Clinical Genome Resource (ClinGen)', authors: 'Riggs ER, Andersen EF, Cherry AM, et al.', journal: 'Genetics in Medicine', year: '2020', status: 'Joint ACMG/ClinGen standard; full text read (PMC) including Tables 1 and 2; the four online supplements were not read', pmid: '31690835', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7313390/', open: true, supports: 'First-tier CNV analysis recommended for intellectual disability, developmental delay, autism and multiple congenital anomalies; five-tier classes and point ranges; strength words and points; Tables 1 (loss) and 2 (gain): content, established HI/TS/benign regions, gene number bands, case evidence, inheritance; points are not statistically derived; benign polymorphism above 1% of the population; classification kept separate from the patient\'s reason for referral; reporting elements; carrier and incidental findings; informed consent; constitutional only' },
    MILLER10: { short: 'Miller 2010', title: 'Consensus statement: chromosomal microarray is a first-tier clinical diagnostic test for individuals with developmental disabilities or congenital anomalies', authors: 'Miller DT, Adam MP, Aradhya S, et al.', journal: 'American Journal of Human Genetics', year: '2010', status: 'ISCA consensus statement with literature review; abstract read (PubMed). Dated 2010: later yield data were not read', pmid: '20466091', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2869000/', open: true, supports: '33 studies, 21,698 patients; array yield 15% to 20% versus about 3% for G-banded karyotype (excluding Down syndrome and other recognizable chromosomal syndromes); balanced rearrangements and low-level mosaicism generally not detected by arrays (under 1% of this population); karyotype kept for obvious chromosomal syndromes such as Down syndrome, family history of rearrangement, or multiple miscarriages' },
    MANICKAM21: { short: 'Manickam 2021', title: 'Exome and genome sequencing for pediatric patients with congenital anomalies or intellectual disability: an evidence-based clinical guideline of the American College of Medical Genetics and Genomics (ACMG)', authors: 'Manickam K, McClain MR, Demmer LA, et al.', journal: 'Genetics in Medicine', year: '2021', status: 'ACMG evidence-based guideline; abstract read (PubMed); full text not read', pmid: '34211152', url: 'https://doi.org/10.1038/s41436-021-01242-6', open: false, supports: 'Exome or genome sequencing should be considered as a first- or second-tier test for patients with congenital anomalies, developmental delay or intellectual disability; higher diagnostic yield than standard genetic testing; population defined as congenital anomalies with onset before age 1 year, or developmental delay or intellectual disability with onset before 18 years' },
    SCHAEFER13: { short: 'Schaefer 2013', title: 'Clinical genetics evaluation in identifying the etiology of autism spectrum disorders: 2013 guideline revisions', authors: 'Schaefer GB, Mendelsohn NJ, Professional Practice and Guidelines Committee.', journal: 'Genetics in Medicine', year: '2013', status: 'ACMG practice guideline; abstract read (PubMed); the specific test recommendations in the body were not read', pmid: '23519317', url: 'https://doi.org/10.1038/gim.2013.32', open: false, supports: 'The geneticist\'s role is to define etiology where possible, give counseling and help with management; the evaluation is individualized, with discussion of test options and diagnostic yield' },
    MCDM15: { short: 'McDonald-McGinn 2015', title: '22q11.2 deletion syndrome', authors: 'McDonald-McGinn DM, Sullivan KE, Marino B, et al.', journal: 'Nature Reviews Disease Primers', year: '2015', status: 'Review; abstract read (PubMed); full text not read', pmid: '27189754', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4900471/', open: true, supports: 'Most common chromosomal microdeletion disorder; estimated about 1 in every 1,000 fetuses; mainly de novo non-homologous meiotic recombination; original DiGeorge triad of immunodeficiency, hypoparathyroidism and congenital heart disease; heterogeneous presentation with later-onset conditions; delayed diagnosis' },
    WEISS08: { short: 'Weiss 2008', title: 'Association between microdeletion and microduplication at 16p11.2 and autism', authors: 'Weiss LA, Shen Y, Korn JM, et al.', journal: 'New England Journal of Medicine', year: '2008', status: 'Primary study; abstract read (PubMed); full text not read. Later and larger studies were not read', pmid: '18184952', url: 'https://doi.org/10.1056/NEJMoa075974', open: false, supports: '593 kb deletion at 16p11.2: 5 de novo among 751 autism multiplex families; 5 of 512 children referred for developmental delay, intellectual disability or suspected autism; 3 of 299 Icelandic persons with autism; 2 of 18,834 Icelandic unscreened controls; reciprocal duplication in 7 affected persons and 4 of 512; about 1% of autism cases' },
    ANTON20: { short: 'Antonarakis 2020', title: 'Down syndrome', authors: 'Antonarakis SE, Skotko BG, Rafii MS, et al.', journal: 'Nature Reviews Disease Primers', year: '2020', status: 'Review; abstract read (PubMed); full text not read', pmid: '32029743', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8428796/', open: true, supports: 'Trisomy 21 is the most frequent survivable autosomal aneuploidy; more than 200 protein-coding genes on chromosome 21; features include intellectual disability, congenital heart disease risk, Alzheimer disease pathology' },
    CLINGENDOSE: { short: 'ClinGen dosage page', title: 'ClinGen gene dosage sensitivity curation (public search page)', authors: 'Clinical Genome Resource.', journal: 'ClinGen web resource (not a journal article)', year: '2026', status: 'Public web page; front matter only, read 6 December 2026. It lists genes and regions with haploinsufficiency or triplosensitivity score 3 (sufficient evidence) but the page read did not define the other scores or show counts or dates', pmid: '', url: 'https://search.clinicalgenome.org/kb/gene-dosage', open: true, supports: 'The existence of curated dosage-sensitivity records, with a score 3 labelled "Sufficient Evidence" for haploinsufficiency and for triplosensitivity' }
  },

  steps: [
    {
      key: 'welcome', label: 'Welcome', title: 'Welcome: one test, many findings',
      body: '<p>A child with developmental delay, autism or a congenital anomaly often has a cause that sits in the number of copies of a stretch of chromosome. M14 taught how an array reads copy number. This lesson is about what to do with the result: when the test is ordered, which recurrent syndromes you should know on sight, and how a copy-number variant (CNV) becomes one of five labels on a report. It covers constitutional (germline) findings only.</p>' +
        '<div class="keyrow"><div><b>About 60 min</b><span>in nine steps, sources last</span></div><div><b>One lab</b><span>five synthetic CNVs to score</span></div><div><b>Eight questions</b><span>with an explanation for each</span></div></div>' +
        '<div class="callout"><strong>Before you start</strong>This lesson assumes M14 (array log ratio and B-allele frequency) and the evidence idea from D5. It does not re-teach either. Every case in the lab is invented. Some statements are marked as the lesson\'s own teaching convention or as not verified; read those flags.</div>',
      tutor: {
        say: 'Hi {name}. Two skills make this lesson. One is knowing the handful of syndromes that come up again and again. The other is a disciplined way to weigh a CNV you have never seen. The lab is about the second.',
        do: ['Read the four goals; the last step checks each one.', 'Press the ? button at the top any time to replay the quick tour.'],
        ask: { q: 'A published standard says CNV analysis should be done genome-wide as a first step in which clinical groups?', a: 'Postnatally: intellectual disability, developmental delay, autism spectrum disorder and multiple congenital anomalies, and prenatally fetuses with ultrasound structural anomalies. [[RIGGS20]]' },
        next: 'Next, why microarray is the first-tier test and where sequencing fits.'
      }
    },
    {
      key: 'firsttier', label: 'First-tier testing', title: 'Why microarray first, and where it falls short',
      body: '<p>In 2010 a consensus group reviewed 33 studies covering 21,698 patients tested by chromosomal microarray (CMA). It found a diagnostic yield of 15% to 20% for unexplained developmental delay or intellectual disability, autism spectrum disorder or multiple congenital anomalies, against about 3% for a G-banded karyotype once Down syndrome and other recognizable chromosomal syndromes are excluded. The gain is mostly from sensitivity to submicroscopic deletions and duplications. [[MILLER10]] On that evidence the group recommended CMA in place of karyotype as the first-tier cytogenetic test. [[MILLER10]] The 2020 CNV standard repeats the position that genome-wide CNV analysis is a first-tier approach in these patients. [[RIGGS20]]</p>' +
        '<h3>What the array does not see</h3>' +
        '<ul>' +
        '<li>Truly balanced rearrangements and low-level mosaicism are generally not detected by arrays; the 2010 group judged them relatively infrequent causes in this population, under 1%. [[MILLER10]]</li>' +
        '<li>So the karyotype keeps a role for obvious chromosomal syndromes such as Down syndrome, a family history of chromosomal rearrangement, or a history of multiple miscarriages. [[MILLER10]]</li>' +
        '</ul>' +
        '<h3>Where sequencing fits</h3>' +
        '<p>For children with congenital anomalies (onset before 1 year) or developmental delay or intellectual disability (onset before 18 years), the 2021 ACMG guideline strongly recommends considering exome or genome sequencing as a first- or second-tier test, citing higher diagnostic yield than standard genetic testing. [[MANICKAM21]] The 2020 CNV standard adds that copy-number calls from sequencing platforms are increasingly used, and says a CNV should ideally get the same classification whichever platform found it. [[RIGGS20]] For autism specifically, the 2013 ACMG guideline frames the genetics evaluation as individualized, with discussion of test options and yields. [[SCHAEFER13]]</p>' +
        '<p class="verify">Not verified here: the 2010 yield figures predate current practice, and I did not read newer yield studies or the body of the autism guideline, so do not quote a current percentage from this lesson. The 2021 guideline was read at abstract level; how it orders array against sequencing in the full text was not checked.</p>',
      tutor: {
        say: 'Hold the logic, not the numbers. Array wins because the commonest cause in these children is a copy-number change too small to see on a karyotype. It loses on balanced events and low-level mosaicism. Sequencing now sits beside it as a first- or second-tier option.',
        do: ['Name two situations where you would still ask for a karyotype.', 'Say why a normal array does not exclude every chromosomal cause.'],
        ask: { q: 'Why can a balanced translocation be missed by an array?', a: 'An array measures copy number, and a truly balanced rearrangement has no net gain or loss, so it is generally not detected. [[MILLER10]]' },
        next: 'Next, the recurrent syndromes: 22q11.2 and 16p11.2.'
      }
    },
    {
      key: 'recurrent', label: 'Recurrent syndromes', title: 'Recurrent copy-number syndromes: 22q11.2 and 16p11.2',
      body: '<p>Many CNVs are unique, but some recur at the same place in unrelated people. The 2020 standard notes that recurrent CNVs, including those flanked by segmental duplications, are well characterized, whereas most CNVs are unique and need further work to judge. [[RIGGS20]] Two examples:</p>' +
        '<h3>22q11.2 deletion syndrome</h3>' +
        '<ul>' +
        '<li>The most common chromosomal microdeletion disorder, estimated at about 1 in every 1,000 fetuses, mainly from de novo non-homologous meiotic recombination. [[MCDM15]]</li>' +
        '<li>It began as the DiGeorge syndrome triad of immunodeficiency, hypoparathyroidism and congenital heart disease, but the presentation is heterogeneous and includes palatal, gastrointestinal and renal abnormalities, autoimmune disease, cognitive delay and psychiatric illness; lack of recognition delays diagnosis. [[MCDM15]]</li>' +
        '</ul>' +
        '<h3>16p11.2 deletion and duplication</h3>' +
        '<ul>' +
        '<li>In 2008 a study of autism families found a recurrent 593 kb deletion at 16p11.2: five de novo events among 751 multiplex families, the same deletion in 5 of 512 children referred for developmental delay, intellectual disability or suspected autism, in 3 of 299 Icelandic persons with autism, and in 2 of 18,834 unscreened Icelandic controls. [[WEISS08]]</li>' +
        '<li>The reciprocal duplication was seen in 7 affected persons and 4 of the 512 referred children, and also appeared to be a high-penetrance risk factor. The authors estimated that these CNVs together account for about 1% of autism cases. [[WEISS08]]</li>' +
        '<li>The two controls with the deletion suggest reduced penetrance (the controls were unscreened, so subtle phenotypes cannot be excluded), which matters later when you score inheritance.</li>' +
        '</ul>' +
        '<p class="verify">Not verified here: I read only abstracts for both syndromes. Test methods for a single targeted region, the current penetrance and recurrence estimates, and the exact region coordinates (which vary by source and genome build) were not checked. The 2008 percentages are from one early study and may not match later estimates.</p>' +
        '<div class="callout"><strong>Why recurrence matters for scoring</strong>When a loss overlaps an established haploinsufficient region, the loss metric gives the evidence at once and skips the case-by-case section (Section 4). For a gain, an established triplosensitive region is scored in Section 2, but Section 4 is skipped only when no reports link the gain or its genes to a triplosensitivity phenotype. [[RIGGS20]] Curated dosage-sensitivity records, such as those ClinGen publishes, are the source for what counts as established. [[CLINGENDOSE]]</div>',
      tutor: {
        say: 'Learn these two as patterns: a common recurring deletion with a wide phenotype, and a recurring deletion and duplication pair with reduced penetrance. Both teach you not to expect a one-to-one match between the CNV and the clinical picture.',
        do: ['Say which of the two is described as mainly de novo in the source.', 'Say what the two Icelandic controls with the 16p11.2 deletion tell you about penetrance.'],
        ask: { q: 'Is 22q11.2 deletion syndrome a rare condition by the source\'s estimate?', a: 'No. It is estimated at about 1 in every 1,000 fetuses and is called the most common chromosomal microdeletion disorder, yet diagnosis is often delayed because it is not recognized. [[MCDM15]]' },
        next: 'Next, Down syndrome, which is not a microdeletion at all.'
      }
    },
    {
      key: 'down', label: 'Down syndrome', title: 'Down syndrome on the array, and what the array cannot tell you',
      body: '<p>Trisomy 21 is the most frequent survivable autosomal aneuploidy. Chromosome 21 carries more than 200 protein-coding genes, and the resulting syndrome includes intellectual disability, an increased risk of congenital heart disease, and Alzheimer disease pathology. [[ANTON20]] Because it is clinically recognizable, it falls in the group for which the 2010 consensus kept the G-banded karyotype first. [[MILLER10]]</p>' +
        '<h3>What an array adds, and what it does not</h3>' +
        '<ul>' +
        '<li>An array will show a gain of chromosome 21 material, since it measures copy number. That is a large, cytogenetically visible imbalance; the 2020 standard says such alterations (generally over 5 Mb) mostly fall in the Pathogenic category, with caution when the gene content gives no clear syndrome. [[RIGGS20]]</li>' +
        '<li>Low-level mosaicism is generally not detected by arrays, so a normal array does not exclude mosaic trisomy. [[MILLER10]]</li>' +
        '<li>An array reports copy number, not how the extra material is arranged. This lesson\'s own teaching point, not found in the sources read, is that distinguishing a free trisomy from a translocation needs chromosome analysis, because the arrangement bears on recurrence risk for the family. Check this against a cytogenetics text before relying on it.</li>' +
        '</ul>' +
        '<p>Screening and prenatal diagnosis of aneuploidy are G2.</p>',
      tutor: {
        say: 'Down syndrome is the case where you ask for the karyotype first, and the reason is clinical recognition plus the question of how the chromosome is arranged. The array is still useful if the diagnosis was not obvious.',
        do: ['Say what a whole-chromosome 21 gain looks like on an array in terms of copy-number state.', 'Say what an array cannot tell you about the arrangement of the extra material.'],
        ask: { q: 'A child with typical Down syndrome features has a normal array. What should you worry about?', a: 'Low-level mosaicism, which arrays generally do not detect. [[MILLER10]] The features and the array do not agree, so go back to the clinical team and consider chromosome analysis. (The follow-up advice is the lesson\'s teaching convention.)' },
        next: 'Next, the standard that scores a CNV.'
      }
    },
    {
      key: 'scoring', label: 'Scoring CNVs', title: 'The ACMG/ClinGen CNV scoring metric',
      body: '<p>Most CNVs are unique, so most calls need a method. The 2020 ACMG/ClinGen standard replaces the old three-tier system with the five terms used for sequence variants and adds a semi-quantitative points metric. [[RIGGS20]] The working group chose the evidence categories: genomic content, dosage-sensitivity predictions and curations, predicted functional effect, overlap with patients in the literature, case and control data, and inheritance. It then tested the metric on 114 CNVs (58 deletions, 56 duplications) scored by committee members and 11 outside cytogeneticists. [[RIGGS20]]</p>' +
        '<h3>Points and classes</h3>' +
        '<table class="mstab"><thead><tr><th>Total points</th><th>Class</th></tr></thead><tbody>' +
        '<tr><td>0.99 or more</td><td>Pathogenic</td></tr><tr><td>0.90 to 0.98</td><td>Likely pathogenic</td></tr><tr><td>-0.89 to 0.89</td><td>Uncertain significance</td></tr>' +
        '<tr><td>-0.90 to -0.98</td><td>Likely benign</td></tr><tr><td>-0.99 or less</td><td>Benign</td></tr></tbody></table>' +
        '<p>The thresholds line up with the confidence levels used for sequence variants: Pathogenic 99% and Likely pathogenic 90%. Evidence of 0.90 or more is called very strong, 0.45 strong, 0.30 moderate and 0.15 or less supporting. The authors state that these numbers have not been statistically derived, that the system is a guide, and that professional judgement should always be used. [[RIGGS20]]</p>' +
        '<h3>The rule card the lab uses</h3>' +
        '<p>Loss (Table 1) and gain (Table 2) have separate metrics. The values below are those the lab applies; they are the standard\'s suggested points, and most have ranges the lab ignores. [[RIGGS20]]</p>' +
        '<table class="mstab"><thead><tr><th>Evidence</th><th>Loss</th><th>Gain</th></tr></thead><tbody>' +
        '<tr><td>1B: no protein-coding or functionally important elements</td><td>-0.60</td><td>-0.60</td></tr>' +
        '<tr><td>2A: complete overlap of an established haploinsufficient (loss) or triplosensitive (gain) region</td><td>+1.00</td><td>+1.00</td></tr>' +
        '<tr><td>2B: partial overlap that does not contain the critical region</td><td>0, continue</td><td>0, continue</td></tr>' +
        '<tr><td>Contained in or identical to an established benign region (loss 2F; gain 2C, 2D)</td><td>-1.00</td><td>-1.00</td></tr>' +
        '<tr><td>Gene number (protein-coding RefSeq genes, whole or partial)</td><td>0 to 24: 0; 25 to 34: +0.45; 35 or more: +0.90</td><td>0 to 34: 0; 35 to 49: +0.45; 50 or more: +0.90</td></tr>' +
        '<tr><td>4A to 4C: literature probands confirmed de novo, per case, by how specific the phenotype is</td><td>4A +0.45; 4B +0.30; 4C +0.15</td><td>same</td></tr>' +
        '<tr><td>4O: overlap with common population variation</td><td>-1.00</td><td>-1.00</td></tr>' +
        '<tr><td>5B/5C: inherited from an apparently unaffected parent (specific / non-specific phenotype)</td><td>-0.30 / -0.15</td><td>-0.30 / -0.15</td></tr>' +
        '<tr><td>5F, 5G: inheritance unavailable (5G if phenotype matches similar cases)</td><td>0 / +0.10</td><td>0 / +0.10</td></tr></tbody></table>' +
        '<ul>' +
        '<li>Section 4 (published and database cases): for a loss it is skipped if the CNV overlaps an established haploinsufficient region, or if no reports link the CNV or its genes to loss-of-function phenotypes. For a gain it is skipped only if no reports link the gain or its genes to triplosensitivity phenotypes. [[RIGGS20]]</li>' +
        '<li>Assumed de novo cases score less than confirmed de novo (4C is +0.10 for assumed). Each evidence type has a maximum, for example +0.90 in total for 4A to 4C. [[RIGGS20]]</li>' +
        '<li>A CNV is a common polymorphism when documented in more than 1% of the population. [[RIGGS20]]</li>' +
        '<li>Gene lists are not static: dosage-sensitivity curation decides what counts as established. [[CLINGENDOSE]] I did not read how scores 0 to 3 are defined on the ClinGen page, so the lab simply tells you when a region is established.</li>' +
        '<li>Not read: the four supplements, which hold the category-by-category caveats and worked examples. The lab is practice with the tables, not a substitute for them.</li>' +
        '</ul>',
      tutor: {
        say: 'You are adding evidence, not picking a label. Work in this order: what is in the interval, does it hit an established region, how many genes, then the case evidence, then inheritance. Check whether Section 4 is skipped before you start adding cases.',
        do: ['Say how 0.90 and 0.99 differ in meaning.', 'Say why gene number has different bands for loss and gain.'],
        ask: { q: 'A CNV scores exactly 0.90. What is the class, and what is the next threshold?', a: 'Likely pathogenic (0.90 to 0.98). Pathogenic needs 0.99 or more. [[RIGGS20]]' },
        next: 'Next, why the class does not depend on the reason for referral, and what the report says.'
      }
    },
    {
      key: 'report', label: 'Reporting', title: 'Classification, clinical significance and the report',
      body: '<p>The 2020 standard asks laboratories to uncouple two decisions: the evidence-based classification of the variant, and what it means for the patient in front of you. The classification should be based on the evidence available at a given time, and the same variant should receive the same class whatever the reason for referral, sex or age. Phenotype can be used as evidence, but it should not be used to justify different classes for the same CNV. [[RIGGS20]] Its example: a deletion of a gene known to cause hearing loss is Pathogenic in a patient referred for hearing loss and equally Pathogenic in one referred for speech delay, where it may be an incidental finding. [[RIGGS20]]</p>' +
        '<h3>What the report should contain</h3>' +
        '<ul>' +
        '<li>The reporting and classification criteria used, such as the CNV size threshold and the scoring metric. [[RIGGS20]]</li>' +
        '<li>For each CNV: cytogenetic location, size and genomic coordinates with the genome build, copy number state, and ISCN or HGVS nomenclature that does not replace a plain description. Genes in the interval are listed where feasible; for VUS, all curated genes are suggested; web links to gene lists are not recommended. [[RIGGS20]]</li>' +
        '<li>A clear statement of the class and its evidence, and of the clinical significance for this patient. [[RIGGS20]]</li>' +
        '<li>Follow-up: further characterization, counseling and family testing. For a VUS the report may recommend continued surveillance of the literature; the physician has the main duty to monitor, though laboratories may issue amended reports. [[RIGGS20]]</li>' +
        '</ul>' +
        '<h3>Findings beyond the question</h3>' +
        '<ul>' +
        '<li>Incidental findings (for example a tumor suppressor gene deletion in a child referred for autism) may appear as part of a large CNV; patients should be informed before ordering, and an informed consent process is strongly recommended. Pathogenic or Likely pathogenic CNVs that indicate a presymptomatic condition are recommended for reporting, though laboratories may adopt stated non-disclosure policies. [[RIGGS20]]</li>' +
        '<li>Carrier status for recessive or X-linked conditions: reporting policies vary; reporting may be justified for well-characterized loss-of-function recessive disorders and is recommended for dosage-sensitive X-linked genes in females; laboratories may set their own policies and should say if carrier status is not routinely assessed. The standard also says the report should separate the primary result from secondary lists. [[RIGGS20]]</li>' +
        '<li>Scope: constitutional CNVs only, not acquired CNVs in neoplasia; and analytical validation of the detection method is assumed, not covered. [[RIGGS20]]</li>' +
        '</ul>' +
        '<p>Ideally, reporting of constitutional CNVs is done by professionals certified in clinical cytogenetics, molecular genetics or laboratory genetics and genomics. [[RIGGS20]]</p>',
      tutor: {
        say: 'Keep two columns in your head: what the evidence says about the variant, and what it means for this patient. The first is the same for everyone with the same CNV at a given time. The second is where phenotype, age and sex come in.',
        do: ['Say what you would write for the class and for the clinical significance in the hearing-loss example.', 'Say what information a VUS report should add for the clinician.'],
        ask: { q: 'Can a laboratory call a gene deletion VUS in one patient because the patient lacks the classic features, and Pathogenic in another?', a: 'No. The standard says the reason for referral alone should not justify different classes for the same CNV; the class follows the evidence, and the clinical significance is described separately for each patient. [[RIGGS20]]' },
        next: 'Now score five synthetic CNVs.'
      }
    },
    {
      key: 'lab', label: 'The lab', title: 'The lab: score five synthetic CNVs', widget: 'g3lab', widgetFirst: true,
      body: '<p>Each case gives a short dossier. For every evidence card, choose the points the card earns, or leave it at 0. The panel shows the running total and the class. When you are ready, press <em>Check against the key</em>. It shows the intended score, flags misapplied evidence, and says why.</p>' +
        '<h3>The rule card the lab applies</h3>' +
        '<ul>' +
        '<li>Points, class ranges and the five terms: [[RIGGS20]]. Use the loss metric for a deletion and the gain metric for a duplication; the gene-number bands differ. [[RIGGS20]]</li>' +
        '<li>Complete overlap of an established haploinsufficient or triplosensitive region scores +1.00. For a loss, Section 4 is then skipped; for a gain it is skipped only if no reports link the gain or its genes to triplosensitivity. A gene-free interval scores -0.60. Overlap with an established benign region scores -1.00, and the alternatives within an overlap category are not added together. [[RIGGS20]]</li>' +
        '<li>Case evidence is per case: 4C is 0.15 for each confirmed de novo case with a consistent but non-specific phenotype. In Case 5 the patient is scored once, through 5A, and not also as a Section 4 case; that handling is this lesson\'s convention, because the supplement that explains it was not read.</li>' +
        '<li>Inheritance: inherited from an apparently unaffected parent with a non-specific phenotype is -0.15; with unknown inheritance, 5G (+0.10) needs a phenotype that matches similar described cases, otherwise 5F (0). [[RIGGS20]]</li>' +
        '<li>A common polymorphism means above 1% of the population. [[RIGGS20]]</li>' +
        '<li>Where an evidence type reaches its maximum the lab caps it, and flags it, because a capped total can hide a double count. The cap on case evidence (4A to 4C) together with 5A, set at 0.90, is this lesson\'s simplification; the published tables give 5A its own separate maximum of 0.45.</li>' +
        '</ul>' +
        '<p class="verify">The ClinGen online calculator and the four supplements were not used. The gene lists, regions and counts in the cases are invented, so the key is one defensible answer under the rule card, not a laboratory rule.</p>' +
        '<div class="callout"><strong>About this lab</strong>Everything here is invented: fictional regions, genes, coordinates and counts. Real classification needs the full evidence, current dosage-sensitivity curation, and a qualified reviewer.</div>',
      tutor: {
        say: 'For every card, ask four things in order: does this evidence apply, which metric (loss or gain), what do the bands say, and have I already used this fact somewhere else? Commit before you press Check.',
        do: ['Work Case 1 and notice what is skipped.', 'In Case 3, compare the gene-number step with the loss bands.', 'In Case 5, add up the pieces and check how close the total is to 0.90.'],
        ask: { q: 'In Case 3 the same 38 genes are gained. Would losing them change the gene-number score?', a: 'Yes. For a loss, 35 or more genes scores 0.90, while for a gain 35 to 49 genes scores 0.45. [[RIGGS20]]' },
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
    { id: 'q1', obj: 0, q: 'In the 2010 consensus review of 33 studies, what diagnostic yield did chromosomal microarray show in unexplained developmental delay, intellectual disability, autism or multiple congenital anomalies?', opts: ['About 3%, the same as G-banded karyotype', '15% to 20%, against about 3% for karyotype (excluding recognizable syndromes)', 'Over 50%', 'Under 1%'], correct: 1, why: 'The review reported 15% to 20% for array against about 3% for karyotype, excluding Down syndrome and other recognizable chromosomal syndromes. The review is from 2010, so the figures are not current. [[MILLER10]]' },
    { id: 'q2', obj: 0, q: 'Which finding is generally NOT detected by chromosomal microarray?', opts: ['A 593 kb heterozygous deletion', 'A gain of a whole chromosome', 'A copy number loss of 5 Mb', 'A truly balanced rearrangement or low-level mosaicism'], correct: 3, why: 'Arrays measure copy number, so truly balanced rearrangements and low-level mosaicism are generally not detected. [[MILLER10]]' },
    { id: 'q3', obj: 2, q: 'A CNV has a total of 0.90 points. What is the class under the ACMG/ClinGen standard?', opts: ['Pathogenic', 'Uncertain significance', 'Likely pathogenic', 'Likely benign'], correct: 2, why: 'Pathogenic is 0.99 or more and Likely pathogenic is 0.90 to 0.98. A total of 0.90 is Likely pathogenic. [[RIGGS20]]' },
    { id: 'q4', obj: 2, q: 'A gene-free 700 kb loss (-0.60) is inherited from an unaffected parent with a non-specific phenotype (-0.15). What class results from the points?', opts: ['Likely benign', 'Benign', 'Uncertain significance', 'Pathogenic'], correct: 2, why: 'The total is -0.75. Uncertain significance runs from -0.89 to 0.89, so the CNV is not benign by points alone. [[RIGGS20]]' },
    { id: 'q5', obj: 3, q: 'A laboratory finds the same deletion of a well-established haploinsufficient gene in two patients with different referral reasons. What does the standard say about the classification?', opts: ['Classify it Pathogenic in the patient whose features match and uncertain in the other', 'The same class for both, with clinical significance described separately for each patient', 'Use the patient\'s age to choose the class', 'Report neither because one is an incidental finding'], correct: 1, why: 'The standard says classification should follow the evidence and should not differ by reason for referral; the clinical significance for each patient is stated separately. Presymptomatic or incidental Pathogenic and Likely pathogenic CNVs are recommended for reporting, with possible stated non-disclosure policies. [[RIGGS20]]' },
    { id: 'q6', obj: 1, q: 'How common is 22q11.2 deletion syndrome estimated to be, and how does it usually arise?', opts: ['About 1 in 100,000, usually inherited', 'About 1 in 10 fetuses, from translocation', 'Very rare, only after birth', 'About 1 in 1,000 fetuses, mainly de novo from non-homologous meiotic recombination'], correct: 3, why: 'The review estimates about 1 in every 1,000 fetuses, mainly from de novo non-homologous meiotic recombination, and calls it the most common chromosomal microdeletion disorder. [[MCDM15]]' },
    { id: 'q7', obj: 2, q: 'A copy number gain contains 40 protein-coding genes, with no established triplosensitive region, no case evidence and unknown inheritance. How many points does the gene-number step give?', opts: ['0', '0.30', '0.45', '0.90'], correct: 2, why: 'For a gain, 35 to 49 genes scores 0.45. For a loss the 35 or more band would score 0.90, so use the metric that matches the copy number state. [[RIGGS20]]' },
    { id: 'q8', obj: 3, q: 'What do the authors of the CNV standard say about the point values?', opts: ['They are semi-quantitative, not statistically derived, and professional judgement should always be used', 'They were derived from a large statistical model and should be applied mechanically', 'They apply equally to acquired CNVs in cancer', 'They replace the need for a qualified reviewer'], correct: 0, why: 'The standard states the numbers have not been statistically derived, that the system is a guide, and that professional judgement should always be used. It applies to constitutional CNVs, not acquired CNVs in neoplasia. [[RIGGS20]]' }
  ]
};
