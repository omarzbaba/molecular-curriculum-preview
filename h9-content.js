/* H9 Chimerism testing and interpretation after allogeneic transplant: lesson content. Demo prototype.
   DRAFT: not yet reviewed by faculty. Every [[ID]] is a reference in LESSON.refs; numbering is by first appearance.
   Reference checks: PubMed records and PMC full texts read 6 December 2026. Each reference says how much of it was read.
   Where a statement has no source in this lesson, the text says so. All lab cases are synthetic: fictional alleles, areas and patients. */
window.LESSON = {
  meta: {
    id: 'H9', learner: 'Alex', learnerKey: 'alex', group: 'Hematology', kicker: 'Hematology · H9 · Simulator lesson',
    title: 'Chimerism testing after allogeneic transplant: calculate, read, interpret',
    lede: 'Pick informative loci, calculate a donor percentage from peaks, read it by lineage and over time, and catch the pitfalls that make a number wrong.',
    minutes: 50,
    objectives: [
      'Classify a locus as fully informative, semi-informative or non-informative from donor and recipient genotypes, and calculate a donor percentage from specific-allele peaks.',
      'Compare short tandem repeat (STR), indel or SNP quantitative PCR, digital PCR and sequencing methods by what the sources say about their detection limits.',
      'Explain why lineage-specific chimerism can differ from whole-blood chimerism, and name the lineages most used.',
      'Recognize pitfalls that change a result: stutter, shared alleles, loci with copy-number change or microsatellite instability, and too few informative loci.',
      'Say what a donor percentage can and cannot show: engraftment, graft failure and relapse risk differ by disease, lineage and trend.'
    ],
    lastReviewed: '6 December 2026 (draft)',
    reviewedBy: 'not yet reviewed by faculty; draft written with AI assistance. A self-check against the source texts was done; an independent AI fact-check was run in December 2026 and its findings were applied',
    verifiedOn: '6 December 2026',
    versions: [
      'No single current guideline text for chimerism testing was read in full. The UK NEQAS consensus recommendations (Clark 2015) were identified in PubMed but only the abstract was read, so this lesson takes no numeric rule from that document',
      'The main source is a 2024 open-access review (Miura 2024, read in full). It describes the American Society for Transplantation and Cellular Therapy (ASTCT) consensus guideline on recovery, graft failure and chimerism; that guideline was not read itself. Statements about it are marked "as described in the review"',
      'Detection limits, thresholds and outcome associations vary by laboratory, method, DNA input and disease. Check your own laboratory validation and the current society guidance before using any number from this lesson on a real report',
      'Items marked "lesson convention" (the donor percentage formula, the 95% label, the 5-point discordance flag, the 8% synthetic stutter) are teaching choices for the simulator, not published rules'
    ]
  },

  refs: {
    MIURA24: { short: 'Miura 2024', title: 'Prospects and Potential for Chimerism Analysis after Allogeneic Hematopoietic Stem Cell Transplantation', authors: 'Miura S, et al.', journal: 'Cells', year: '2024', status: 'Review; full text read (PMC). Its statements about the ASTCT guideline, surveys and outcome studies are the review\'s account of those sources, which were not read here', pmid: '38891125', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11172215/', open: true, supports: 'Definitions of complete and mixed chimerism; method table (STR-PCR 1 to 5%, qPCR about 0.1%, digital PCR 0.01 to 0.1%, NGS 0.01 to 1%); 12 or more STR markers for full informativity; lineage markers and split chimerism; mixed chimerism most common in T cells; reduced-intensity conditioning; ASTCT 5% and monitoring at 1, 3, 6 and 12 months (as described); disease-dependent meaning of mixed chimerism; recipient chimerism less specific than relapse' },
    LIACINI23: { short: 'Liacini 2023', title: 'Chimerism Testing by Next Generation Sequencing for Detection of Engraftment and Early Disease Relapse in Allogeneic Hematopoietic Cell Transplantation and an Overview of NGS Chimerism Studies', authors: 'Liacini A, et al.', journal: 'International Journal of Molecular Sciences', year: '2023', status: 'Single-laboratory validation of one commercial NGS kit against STR-PCR; full text read (PMC). A vendor-kit study, so the performance numbers are that kit in that laboratory', pmid: '37511573', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10380370/', open: true, supports: 'Informative marker definition (no shared allele, or one shared allele); 95 to 100% donor called complete chimerism; STR artifacts (stutter peak, peak height imbalance, allele dropout, dye interference); STR sensitivity reported as 5% by this laboratory; NGS limit of detection 0.3% in artificial mixtures; 2 to 9 informative STR markers per pair in their table' },
    CLARK15: { short: 'Clark 2015', title: 'Monitoring of chimerism following allogeneic haematopoietic stem cell transplantation (HSCT): technical recommendations for the use of short tandem repeat (STR) based techniques, on behalf of the United Kingdom National External Quality Assessment Service for Leucocyte Immunophenotyping Chimerism Working Group', authors: 'Clark JR, et al.', journal: 'British Journal of Haematology', year: '2015', status: 'Consensus recommendations of 11 laboratories; abstract read only (PubMed). The recommendations themselves were not read, so none of their specific rules is stated here', pmid: '25145701', url: 'https://pubmed.ncbi.nlm.nih.gov/25145701/', open: false, supports: 'STR analysis is the predominant method; inter- and intra-laboratory variation is a known problem; the document exists to harmonize testing, interpretation and reporting' },
    CLEMENTE17: { short: 'Clemente 2017', title: 'Relevance of Chimerism Analysis After Allogeneic Stem Cell Transplantation', authors: 'Clemente I, et al.', journal: 'Transplantation Proceedings', year: '2017', status: 'Short single-laboratory report; abstract read (PubMed)', pmid: '28457419', url: 'https://pubmed.ncbi.nlm.nih.gov/28457419/', open: false, supports: 'STR multiplex PCR with capillary electrophoresis; quantification from the ratio of donor and recipient informative STR peak areas; lineage-specific monitoring, especially T cells, adds sensitivity over the whole leukocyte population' },
    TSENG14: { short: 'Tseng 2014', title: 'Microsatellite instability confounds engraftment analysis of hematopoietic stem-cell transplantation', authors: 'Tseng LH, et al.', journal: 'Applied Immunohistochemistry & Molecular Morphology', year: '2014', status: 'Two-patient report with practice statements; abstract read (PubMed)', pmid: '24569786', url: 'https://pubmed.ncbi.nlm.nih.gov/24569786/', open: false, supports: 'Recommended practice of at least 2 informative loci and avoiding loci on chromosomes with copy-number change; microsatellite instability or length variation can mislead chimerism even with 2 to 3 loci; such findings can themselves point to residual cancer cells' },
    STAHL15: { short: 'Stahl 2015', title: 'Digital PCR to assess hematopoietic chimerism after allogeneic stem cell transplantation', authors: 'Stahl T, et al.', journal: 'Experimental Hematology', year: '2015', status: 'Method development study; abstract read (PubMed)', pmid: '25795523', url: 'https://pubmed.ncbi.nlm.nih.gov/25795523/', open: false, supports: 'Classical approaches limited to 1% or more; qPCR detects 1 patient cell in over 1,000 donor cells but resolves mixed chimerism poorly; digital PCR with indel assays quantified over several orders of magnitude; 65 ng DNA gave sensitivity of about 0.03%' },
    TAIRA15: { short: 'Taira 2015', title: 'Rapid single nucleotide polymorphism based method for hematopoietic chimerism analysis and monitoring using high-speed droplet allele-specific PCR and allele-specific quantitative PCR', authors: 'Taira C, et al.', journal: 'Clinica Chimica Acta', year: '2015', status: 'Small method study (20 pairs, 6 follow-up patients); abstract read (PubMed)', pmid: '25797898', url: 'https://pubmed.ncbi.nlm.nih.gov/25797898/', open: false, supports: 'Allele-specific qPCR was not influenced by the stutter peak or amplification efficiency that affected STR-PCR results in that study; 5 SNP markers were informative in 19 of 20 pairs' },
    RAEDLER21: { short: 'Raedler 2021', title: 'Lineage-Specific Chimerism and Outcome After Hematopoietic Stem Cell Transplantation for DOCK8 Deficiency', authors: 'Raedler J, et al.', journal: 'Journal of Clinical Immunology', year: '2021', status: 'Nine-patient disease-specific cohort; abstract read (PubMed)', pmid: '34080085', url: 'https://pubmed.ncbi.nlm.nih.gov/34080085/', open: false, supports: 'In mixed chimerism after transplant for one immunodeficiency, outcome seemed to depend on lineage: a selective advantage for donor T cells, and lower donor B-cell chimerism with a tendency to low immunoglobulin; small cohort, no consistent harm shown, although the authors still advocate aiming for complete donor chimerism' },
    SPRUIT18: { short: 'Spruit 2018', title: 'Donor cell chimerism evaluation in cerebrospinal fluid by short tandem repeat analysis following allogeneic hematopoietic stem cell transplantation', authors: 'Spruit JL, et al.', journal: 'Human Immunology', year: '2018', status: 'Eleven-patient retrospective series; full text read (PMC)', pmid: '29654803', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6854661/', open: true, supports: 'Laboratory reported the average donor percentage of the informative loci; sensitivity of that STR method stated as 5%; in this small pediatric series, 18 of 28 cerebrospinal fluid samples were conclusive and the rest were inconclusive, attributed to insufficient DNA' }
  },

  steps: [
    {
      key: 'welcome', label: 'Welcome', title: 'Welcome: one number, many ways to be wrong',
      body: '<p>After an allogeneic transplant, the patient\'s blood is a mixture of donor and recipient cells. Chimerism testing measures that mixture with DNA differences between the two people. It is used to confirm engraftment, to attribute graft failure to rejection or poor graft function, and to look for the return of the recipient\'s own cells in malignant disease. [[MIURA24]] This lesson teaches you to calculate the number, then to ask whether it can be trusted and what it means.</p>' +
        '<div class="keyrow"><div><b>About 50 min</b><span>in ten steps, sources last</span></div><div><b>One lab</b><span>five synthetic transplant cases</span></div><div><b>Eight questions</b><span>with an explanation for each</span></div></div>' +
        '<div class="callout"><strong>Before you start</strong>M6 covers how capillary electrophoresis sizes STR peaks and what stutter is. This lesson assumes you can read a peak table and focuses on what chimerism testing does with it. All lab data are invented; no patient information is used.</div>',
      tutor: {
        say: 'Hi {name}. A chimerism report looks like one clean percentage, but it hides three choices: which loci you used, which cells you tested, and what the number means for this disease. The lab makes you make all three.',
        do: ['Read the five goals; the last step checks each one.', 'Press the ? button at the top any time to replay the quick tour.'],
        ask: { q: 'What is the difference between complete donor chimerism and mixed chimerism?', a: 'Complete donor chimerism presumes no recipient-derived hematopoietic cells are present; mixed chimerism means both donor and recipient cells are present. In practice the cut-off depends on the method and the study. [[MIURA24]]' },
        next: 'Next, what a donor percentage is and what it is not.'
      }
    },
    {
      key: 'what', label: 'What it shows', title: 'What chimerism testing is for',
      body: '<p>Chimerism testing answers different questions depending on the disease. In malignant disease, recipient cells that persist or return may carry the disease, so mixed chimerism can foretell relapse. In some non-malignant diseases, a stable mixed chimerism can allow effective blood production and is usually not associated with poor outcomes. [[MIURA24]] So the same 85% donor can mean "watch closely" in one patient and "acceptable" in another.</p>' +
        '<ul>' +
        '<li><strong>Engraftment and graft failure.</strong> Increasing recipient chimerism is likely to indicate rejection, while cytopenias with complete donor chimerism point toward poor graft function. [[MIURA24]]</li>' +
        '<li><strong>Relapse risk.</strong> Recipient chimerism is associated with relapse of malignancy, but it is less specific than that: the recipient cells may be malignant, non-malignant, or both, so it does not by itself show active disease. [[MIURA24]]</li>' +
        '<li><strong>Terms.</strong> The review reports that the ASTCT guideline prefers the word "recovery" to "engraftment", because showing engraftment requires proof of some donor chimerism. This is the review\'s account; the guideline was not read. [[MIURA24]]</li>' +
        '</ul>' +
        '<p>Chimerism is not a measure of disease on its own. The report gives a mixture; the treating team and the clinical context decide what to do. Treatment choices after a result (immunosuppression changes, donor lymphocyte infusion, a second transplant) are outside this lesson. The review notes that how to manage mixed chimerism is still debated. [[MIURA24]]</p>',
      tutor: {
        say: 'Keep the question in front of you: is this a malignant or non-malignant disease, and what changed over time? A single value rarely carries the meaning. The trend and the lineage usually do.',
        do: ['Say aloud one disease where mixed chimerism is a worry and one where it may be acceptable.'],
        ask: { q: 'A patient with a leukemia has 3% recipient cells. Does that prove relapse?', a: 'No. Recipient chimerism is associated with relapse but is less specific than that, because recipient cells may be non-malignant. Sensitive methods and disease markers add information. [[MIURA24]]' },
        next: 'Now the mechanics: loci and the calculation.'
      }
    },
    {
      key: 'loci', label: 'Loci and math', title: 'Informative loci and the donor percentage',
      body: '<p>Before the transplant, the laboratory genotypes the recipient and the donor at a panel of polymorphic loci, here short tandem repeats (STR). A locus helps only if the two genotypes differ. In the STR literature a locus is fully informative when recipient and donor share no allele, and still informative when they share one allele; identical genotypes tell you nothing. [[LIACINI23]] Simplification: this lesson also requires an allele specific to each person, so a one-sided locus (for example recipient 14,14 with donor 14,17) is excluded here even though some laboratories can use it. The lesson uses three labels: <strong>fully informative</strong> (no shared allele), <strong>semi-informative</strong> (one shared allele, each person still has an allele the other lacks) and <strong>non-informative</strong> (identical genotypes). The three names are this lesson\'s teaching vocabulary; the sources describe the same idea in other words.</p>' +
        '<p>After the transplant, STR multiplex PCR with capillary electrophoresis separates the alleles, and chimerism is calculated from the ratio of the donor and recipient informative peak areas. [[CLEMENTE17]] Several loci are used and the laboratory may report the average donor percentage of the informative loci. [[SPRUIT18]] Practice statements recommend at least two informative loci. [[TSENG14]] Twelve or more STR markers distinguish donor and recipient genotypes with essentially full informativity according to the review. [[MIURA24]]</p>' +
        '<h3>The calculation the lab uses (lesson convention)</h3>' +
        '<ol>' +
        '<li>Take only peaks that belong to one genome: donor-specific alleles and recipient-specific alleles. Ignore any allele the two people share, because its peak is the sum of both.</li>' +
        '<li>Divide each peak by how many copies of that allele its owner has (1 if heterozygous, 2 if homozygous at that allele).</li>' +
        '<li>Average the donor-specific values and the recipient-specific values.</li>' +
        '<li>Donor % = donor signal ÷ (donor signal + recipient signal) × 100. Then average over the loci you trust.</li>' +
        '</ol>' +
        '<p class="verify">This exact recipe is my teaching convention. The sources read say the quantification uses peak areas of informative alleles [[CLEMENTE17]], but laboratories differ in details such as how they handle shared alleles, and the UK consensus rules were not read [[CLARK15]]. Follow your laboratory\'s validated formula.</p>' +
        '<p>Worked example: recipient 8, 11; donor 13, 15 (fully informative). Post-transplant areas: 8 = 600, 11 = 640, 13 = 4,400, 15 = 4,360. Donor signal averages 4,380, recipient signal 620, so donor % = 4,380 ÷ 5,000 = 87.6%.</p>',
      tutor: {
        say: 'Always start from the pre-transplant genotypes, not the post-transplant peaks. You cannot say which peak is the recipient\'s until you know who owns each allele.',
        do: ['Work the example by hand before opening the lab.', 'Say why a shared allele peak cannot be used.'],
        ask: { q: 'Recipient is homozygous 14 and donor is 17, 19. Which peaks do you use, and what do you divide?', a: 'All three: recipient 14 (divide by 2 because it is homozygous), donor 17 and donor 19 (each by 1). None is shared, so the locus is fully informative. This follows the lesson\'s convention. [[CLEMENTE17]]' },
        next: 'Next, other methods and their detection limits.'
      }
    },
    {
      key: 'methods', label: 'Methods', title: 'Methods and how low they can see',
      body: '<p>STR is the prevailing method. Other methods use different polymorphisms or read-outs, and detection limits depend on DNA input and quality. The review\'s summary table gives these ranges. [[MIURA24]]</p>' +
        '<table class="mstab"><thead><tr><th>Method</th><th>Marker</th><th>Detection limit (review table)</th></tr></thead><tbody>' +
        '<tr><td>STR-PCR with capillary electrophoresis</td><td>Short tandem repeats</td><td>1 to 5%</td></tr>' +
        '<tr><td>Quantitative real-time PCR</td><td>SNPs or indels</td><td>about 0.1%</td></tr>' +
        '<tr><td>Digital PCR</td><td>SNPs or indels</td><td>0.01 to 0.1%</td></tr>' +
        '<tr><td>Next-generation sequencing</td><td>SNPs, indels</td><td>0.01 to 1%</td></tr>' +
        '<tr><td>X/Y FISH (sex-mismatched pairs only)</td><td>Sex chromosomes</td><td>5% or less</td></tr></tbody></table>' +
        '<ul>' +
        '<li>The review says the detection limit of qPCR depends on DNA amount (0.1% or less in 100 ng, 0.1 to 1.0% in 10 ng), and that more markers are needed for near-full informativity. [[MIURA24]]</li>' +
        '<li>Digital PCR with indel assays quantified chimerism across several orders of magnitude, and 65 ng of DNA gave a sensitivity of about 0.03% in one development study. qPCR detects very low recipient levels but resolves the mixed range less well. [[STAHL15]]</li>' +
        '<li>One laboratory\'s kit validation reported an NGS limit of detection of 0.3% in artificial mixtures, against 5% for its STR assay. That is one kit in one laboratory. [[LIACINI23]]</li>' +
        '<li>The review says the more sensitive methods can also detect disease markers (minimal residual disease) at the same time, where a marker exists. [[MIURA24]]</li>' +
        '</ul>' +
        '<p>Higher sensitivity is not automatically better. For non-malignant disease the review says standard STR sensitivity of around 5% suffices for management, whereas higher sensitivity may help predict relapse in malignant disease. [[MIURA24]] Read a recipient signal near the detection limit against your own assay\'s validated limit, not a number from a paper (lesson advice, not from the review; the review says only that detection limits depend on DNA quantity and quality).</p>',
      tutor: {
        say: 'Do not memorize the table as cut-offs for your reports. Use it for the shape: STR sees percents, qPCR and digital PCR see tenths of a percent, and sequencing sits across that range. Your own validation sets the real limit.',
        do: ['Say which method you would choose to look for 0.2% recipient cells, and why STR would not do.'],
        ask: { q: 'An STR assay reports "no recipient detected". What can you say about the recipient fraction?', a: 'Only that it is below that assay\'s detection limit, which the review gives as 1 to 5% for STR and which depends on DNA input and quality. It does not show zero. [[MIURA24]]' },
        next: 'Now which cells were tested.'
      }
    },
    {
      key: 'lineage', label: 'Lineage', title: 'Whole blood versus lineage-specific chimerism',
      body: '<p>Whole blood is the most commonly used specimen (about 80% of laboratories in a survey described in the review). Lineage-specific chimerism tests a sorted cell fraction. Reported markers include CD3 for T cells, CD33 (also CD14, CD15, CD66b) for myeloid cells and CD34 for progenitors. [[MIURA24]] The lineages can reconstitute differently, which gives <em>split chimerism</em>: different donor percentages in different lineages. [[MIURA24]]</p>' +
        '<ul>' +
        '<li>Mixed chimerism is most often seen in T cells, and T-cell depletion or reduced-intensity conditioning is often associated with mixed chimerism, especially in T cells. [[MIURA24]]</li>' +
        '<li>Lineage-specific analysis may be more sensitive than whole blood, and the review notes that appropriate detection limits for individual lineages are not well established and that data comparing whole blood with lineage-specific results are limited. [[MIURA24]] A short report likewise says lineage monitoring adds sensitivity, especially for T cells. [[CLEMENTE17]]</li>' +
        '<li>In one nine-patient study of an inherited immunodeficiency, outcome seemed to depend on the lineage: donor T cells seemed to have an advantage, and lower donor B-cell chimerism was associated with a tendency to low immunoglobulin. The cohort was small. [[RAEDLER21]]</li>' +
        '<li>When too few cells of a lineage are available (for example, low counts), whole blood is used instead. [[MIURA24]]</li>' +
        '</ul>' +
        '<p><strong>Timing.</strong> The review reports that the ASTCT guideline recommends chimerism at 1, 3, 6 and 12 months, and that a survey found most laboratories test at one month but fewer at the later points. Both statements are second-hand here. [[MIURA24]] This lesson does not set a schedule; follow the transplant program\'s protocol.</p>' +
        '<p>Other specimens exist. A small series ran STR on cerebrospinal fluid after transplant and gave no conclusive result in about a third of samples (10 of 28), which the authors attribute to too little DNA. It is a small pediatric series (11 patients), so treat it as an illustration only. [[SPRUIT18]]</p>',
      tutor: {
        say: 'Whole blood is dominated by myeloid cells (background knowledge, not from a cited source), so a high whole-blood donor percentage can sit on top of a low T-cell percentage. Always ask what the number is a number of.',
        do: ['In lab case 3, compare the whole blood result with the T-cell result before you read the question.'],
        ask: { q: 'Whole blood is 92% donor, CD3 T cells are 61% donor, CD33 myeloid cells are 99% donor. What is this called, and why does whole blood look reassuring?', a: 'Split chimerism: lineages differ. Whole blood is a mixture dominated by myeloid cells, so it can hide a mixed T-cell compartment. The review describes mixed chimerism as most common in T cells. [[MIURA24]]' },
        next: 'Then the pitfalls.'
      }
    },
    {
      key: 'pitfalls', label: 'Pitfalls', title: 'Pitfalls that change the number',
      body: '<p>STR assays are subject to stutter peaks, peak height imbalance, allele dropout and dye interference. [[LIACINI23]] The consensus document on STR chimerism exists because of laboratory-to-laboratory variation in these techniques. [[CLARK15]] Four pitfalls are built into the lab.</p>' +
        '<ul>' +
        '<li><strong>Stutter.</strong> PCR slippage makes a small extra peak, typically one repeat shorter than a real allele. If a real allele of the <em>other</em> genome sits exactly one repeat below, the stutter adds to it and inflates that genome\'s share. One small study found an allele-specific qPCR was not affected by stutter, which affected STR in the same samples. [[TAIRA15]] The size of stutter is assay-specific; the lab uses a fixed 8% of the parent peak, an invented value (lesson convention). The lesson\'s rule is simply to prefer loci where no specific allele sits one repeat below an allele of the other genome. That rule is my convention, not a published criterion.</li>' +
        '<li><strong>Shared alleles.</strong> A peak that both genomes contribute to cannot be assigned. Use only specific alleles (see the calculation).</li>' +
        '<li><strong>Too few informative loci.</strong> The practice statements ask for at least two informative loci. [[TSENG14]] STR pairs may have few informative markers: one laboratory table lists 2 to 9 informative STR markers per pair for its STR assay. [[LIACINI23]]</li>' +
        '<li><strong>Copy-number change or microsatellite instability.</strong> Practice statements say to avoid loci on chromosomes with copy-number change, and a two-patient report shows that microsatellite instability and length variation in leukemic cells can mislead chimerism even with two or three loci. The same report notes that such findings can themselves point to residual or recurrent cancer cells. [[TSENG14]] In the lab, one locus loses a recipient allele in a leukemic clone, and the locus reads high.</li>' +
        '</ul>' +
        '<p class="verify">The lab flags a locus whose donor percentage is more than 5 points from the median of your chosen loci. The 5-point flag is a lesson convention. Real laboratories set their own acceptance rules; none was verified here.</p>',
      tutor: {
        say: 'When one locus disagrees with the others, treat it as a finding, not noise to average away. Look at the genotypes: shared allele, stutter position, or a recipient allele that might have been lost.',
        do: ['In case 2, find the locus where a recipient allele is one repeat below a donor allele.', 'In case 5, spot the high locus before you average.'],
        ask: { q: 'Why not just average all informative loci, including the odd one?', a: 'An artifact such as stutter, or a locus with acquired copy-number change or instability, can pull the average away from the true mixture. The practice statements advise avoiding such loci, and the abnormal locus may itself signal residual cancer cells. [[TSENG14]]' },
        next: 'Now put it together: interpretation.'
      }
    },
    {
      key: 'interpret', label: 'Interpretation', title: 'Reading the number: thresholds and trends',
      body: '<p>Thresholds differ between studies. The review says the definition of mixed chimerism ranges from under 1% to 20% recipient across studies, and that the ASTCT guideline (as described) defines 5% recipient as the detection limit for complete donor chimerism in the lymphoid and myeloid lineages. That fits the 1 to 5% STR detection limits. [[MIURA24]] One review states that patients in complete remission generally should show 95 to 100% donor, called complete chimerism. [[LIACINI23]] The lab uses the same idea: a mean of 95% donor or more is labelled <strong>complete</strong> and a lower mean <strong>mixed</strong>. That label is my convention for the simulator.</p>' +
        '<p>Outcome associations reported in the review (all second-hand; primary studies were not read):</p>' +
        '<ul>' +
        '<li>In 688 patients with hematologic malignancies, whole-blood donor chimerism of 90% or less at day +100 was associated with more relapse and worse survival. [[MIURA24]]</li>' +
        '<li>For T cells, donor chimerism of 85% or less at days +90 to +120 was associated with increased progression in patients in apparent remission of acute myeloid leukemia or myelodysplastic syndrome. [[MIURA24]]</li>' +
        '<li>Complete myeloid donor chimerism (over 99.8% in CD33 cells) was associated with a lower relapse rate in acute myeloid leukemia. [[MIURA24]]</li>' +
        '<li>In aplastic anemia, stable mixed chimerism under 15% recipient did not progress to rejection in one report, while progressive rises did, even at under 10%. [[MIURA24]]</li>' +
        '<li>Required donor levels vary by disease; for example, one source says severe combined immunodeficiency needs almost complete donor T, B and natural killer cells whereas over 50% donor myeloid cells suffices in chronic granulomatous disease. [[MIURA24]]</li>' +
        '</ul>' +
        '<p>None of these is a reporting cut-off for your laboratory. They show why the same number is read differently by disease, lineage and trend. A falling donor percentage across serial samples matters more than one value, and sensitive methods or lineage-specific tests are reasonable next steps in malignant disease. [[MIURA24]]</p>',
      tutor: {
        say: 'Say what you see, then what you cannot say. For example: "the donor percentage fell from above 95% to 86% over three samples; this is a trend toward recipient cells; it does not tell us whether those cells are malignant." The next step belongs to the clinical team.',
        do: ['In case 4, read the three dates as a trend, not three separate results.'],
        ask: { q: 'Why do studies disagree on what counts as mixed chimerism?', a: 'Because methods have different detection limits and the cut-offs range from under 1% to 20% recipient across studies. A number from one method is not interchangeable with another. [[MIURA24]]' },
        next: 'Now the lab: five synthetic cases.'
      }
    },
    {
      key: 'lab', label: 'The lab', title: 'The lab: a chimerism calculator and reader', widget: 'h9lab', widgetFirst: true,
      body: '<p>Each case gives the pre-transplant genotypes and the post-transplant peak table for one or more samples. For every locus, classify it and decide whether to use it. The calculator shows the donor percentage for each sample and for the loci you chose. Then choose the interpretation and press <em>Check against the key</em>.</p>' +
        '<div class="callout"><strong>About this lab</strong>Everything here is invented: fictional loci, genotypes, peak areas and patients. Peak areas were generated from a chosen donor fraction, with a fixed 8% synthetic stutter. The formula, the 95% label and the 5-point flag are lesson conventions (see the earlier steps). The key is one defensible answer, not a laboratory rule. Real reports need your laboratory\'s validated procedure and a qualified reviewer.</div>',
      tutor: {
        say: 'Work each case in the same order: genotypes first, then which loci are usable, then the number, then the meaning. Commit to your answer before you check.',
        do: ['Case 1 shows the plain pipeline.', 'Case 2: watch for stutter position and a non-informative locus.', 'Case 3: read each sample on its own.', 'Case 4: read the three dates as a trend.', 'Case 5: look for the locus that disagrees.'],
        ask: { q: 'When your chosen loci give different donor percentages, what do you check first?', a: 'The genotypes of the odd locus: a shared allele, an allele one repeat from an allele of the other genome (stutter), or a recipient allele that may have been lost. Do not average it away. [[TSENG14]] [[LIACINI23]]' },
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
    { id: 'q1', obj: 0, q: 'Recipient genotype is 9, 12 and donor genotype is 9, 14 at one STR locus. How should this locus be labelled in this lesson?', opts: ['Fully informative, because the genotypes differ', 'Non-informative, because they share allele 9', 'Semi-informative: one shared allele, but each has an allele the other lacks', 'Unusable, because it is heterozygous'], correct: 2, why: 'A locus is informative when the genotypes differ and each person has an allele the other lacks (this lesson excludes one-sided loci). With one shared allele it is still informative, but the shared peak cannot be assigned, so only 12 (recipient) and 14 (donor) are used. The three labels are the lesson\'s vocabulary. [[LIACINI23]]' },
    { id: 'q2', obj: 0, q: 'At a fully informative locus (both heterozygous, one copy per allele) the donor-specific peaks average 3,000 and the recipient-specific peaks average 1,000. By the lesson\'s formula, what is the donor percentage?', opts: ['75%', '33%', '25%', '67%'], correct: 0, why: '3,000 ÷ (3,000 + 1,000) = 75%. The formula (peaks of specific alleles, divided by copy number) is the lesson\'s convention; the sources say quantification uses the ratio of donor and recipient informative peak areas. [[CLEMENTE17]]' },
    { id: 'q3', obj: 1, q: 'Which pairing matches the detection limits given in the review\'s method table?', opts: ['STR-PCR about 0.1%; qPCR 1 to 5%', 'STR-PCR 0.01 to 0.1%; digital PCR 1 to 5%', 'X/Y FISH 0.01%; NGS 5%', 'STR-PCR 1 to 5%; qPCR about 0.1%'], correct: 3, why: 'The review lists STR-PCR at 1 to 5% and qPCR at about 0.1%, with digital PCR at 0.01 to 0.1% and NGS at 0.01 to 1%. Limits depend on DNA amount and quality, and on the laboratory. [[MIURA24]]' },
    { id: 'q4', obj: 2, q: 'Whole blood is 93% donor, but sorted CD3 T cells are 60% donor and CD33 myeloid cells are 99% donor. What best describes this?', opts: ['A failed assay, because lineages must agree', 'Split chimerism: the lineages reconstituted differently, and whole blood hides the mixed T-cell compartment', 'Complete donor chimerism, because whole blood is above 90%', 'Proof of relapse'], correct: 1, why: 'Lineages can reconstitute differently (split chimerism), mixed chimerism is most often seen in T cells, and whole blood is a mixture that can hide it. Neither value alone shows relapse. [[MIURA24]]' },
    { id: 'q5', obj: 3, q: 'In a mixed-chimerism sample, a recipient-specific allele sits exactly one repeat below a donor allele. What is the main concern?', opts: ['Donor stutter peak may add to the recipient peak and inflate the recipient share', 'The locus becomes more informative', 'The donor percentage will be overestimated because the recipient peak is lost', 'There is no concern if the locus is heterozygous'], correct: 0, why: 'Stutter peaks sit about one repeat below a real allele, so they can add to a real peak there. STR assays are known for stutter, height imbalance, dropout and dye interference. How large stutter is depends on the assay; this lesson uses an invented 8%. The placement rule is a lesson convention. [[LIACINI23]] [[TAIRA15]]' },
    { id: 'q6', obj: 3, q: 'In a patient with leukemia, one locus reports a much higher donor percentage than three others. What does the guidance read here support?', opts: ['Average all four loci, since more loci are better', 'Use only the highest locus, because it is the most sensitive', 'Exclude it from the average and look at why; copy-number change or instability can mislead, and may itself indicate residual cancer cells', 'Report complete donor chimerism'], correct: 2, why: 'Practice statements advise avoiding loci on chromosomes with copy-number change, and microsatellite instability or length variation can mislead chimerism even with two or three loci while also providing evidence of residual cancer cells. [[TSENG14]]' },
    { id: 'q7', obj: 4, q: 'Which statement about the meaning of mixed chimerism is supported by the review?', opts: ['Mixed chimerism always means relapse', 'Stable mixed chimerism in non-malignant disease is usually not associated with poor outcomes, while recipient chimerism may foretell relapse in hematologic malignancy', 'Mixed chimerism is only seen in T cells', 'Complete donor chimerism excludes graft failure'], correct: 1, why: 'The review states stable mixed chimerism is usually not associated with poor outcomes in non-malignant disease, whereas recipient chimerism may foretell relapse of hematologic malignancy. Complete donor chimerism with cytopenias can reflect poor graft function. [[MIURA24]]' },
    { id: 'q8', obj: 4, q: 'A STR assay with a 5% detection limit reports complete donor chimerism (no recipient detected) on the first sample, then 93% and 87% donor on the next two. What is the most defensible description?', opts: ['Stable, because every value is above 85%', 'Relapse, because recipient cells rose', 'Complete donor chimerism, since STR cannot detect below 5%', 'A falling donor percentage: increasing recipient cells, cause not shown; recipient chimerism is less specific than relapse, so the next step is a clinical decision'], correct: 3, why: 'The trend is toward recipient cells. Recipient chimerism is associated with relapse but is less specific than that, because the recipient cells may be non-malignant; the numbers here are made up, and the cut-offs are lesson conventions. [[MIURA24]]' }
  ]
};
