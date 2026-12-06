/* D3 Genome browser skills: real variant or artifact. Lesson content. Demo prototype.
   DRAFT: not yet reviewed by faculty. Every [[ID]] is a reference in LESSON.refs; numbering is by first appearance.
   Reference checks: PubMed records read 5 December 2026, abstract level only (see refs for what each supports).
   All reads shown in the viewer are synthetic. No patient data. */
window.LESSON = {
  meta: {
    id: 'D3', learner: 'Alex', learnerKey: 'alex', group: 'Data', kicker: 'Data · D3 · Simulator lesson',
    title: 'Real variant or artifact?',
    lede: 'Read a pileup the way a reviewer does: look at the strands, the base changes, the repeats and the mapping, then decide whether to believe the call.',
    minutes: 40,
    objectives: [
      'Name four patterns that can make a false variant (strand bias, DNA damage, homopolymer errors, misalignment from homologous sequence) and the feature each leaves in a pileup.',
      'Use strand balance, the type of base change and mapping quality to judge a call.',
      'Say what to do when the pileup alone cannot settle the question.',
      'Explain why more depth may not remove a systematic artifact (reasoning from how errors arise, with direct support only for one class of homopolymer errors).'
    ],
    lastReviewed: '5 December 2026 (draft)',
    reviewedBy: 'not yet reviewed by faculty; draft written with AI assistance; an independent AI fact-check was run in December 2026 and its findings were applied',
    verifiedOn: '5 December 2026',
    versions: [
      'AMP/CAP recommendations for validating NGS bioinformatics pipelines: 2018 (17 consensus recommendations)',
      'Highly homologous gene resource for clinical NGS: 2016 catalog; check your laboratory\'s own current list of problem regions',
      'IGV variant review overview: 2017; the software has since been updated'
    ]
  },

  refs: {
    ROBINSON17: { title: 'Variant Review with the Integrative Genomics Viewer', authors: 'Robinson JT, Thorvaldsdóttir H, Wenger AM, Zehir A, Mesirov JP.', journal: 'Cancer Research', year: '2017', status: 'Overview of a widely used tool; not a guideline', pmid: '29092934', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5678989/', open: true, supports: 'Manual review of aligned reads is an important step for confirming and interpreting variant calls and can reduce false positives' },
    LI08: { title: 'Mapping short DNA sequencing reads and calling variants using mapping quality scores', authors: 'Li H, Ruan J, Durbin R.', journal: 'Genome Research', year: '2008', status: 'Source of the mapping-quality concept', pmid: '18714091', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2577856/', open: true, supports: 'Mapping quality as the confidence that a read comes from the position where it was aligned' },
    GUO12: { title: 'The effect of strand bias in Illumina short-read sequencing data', authors: 'Guo Y, Li J, Li CI, Long J, Samuels DC, Shyr Y.', journal: 'BMC Genomics', year: '2012', status: 'Primary study (exome data, small sample)', pmid: '23176052', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3532123/', open: true, supports: 'Definition of strand bias; extreme strand bias indicates a potentially high false-positive rate for SNPs (conclusion rested on Ti/Tv and novel-SNP counts, not on chip concordance; 22 breast-cancer exomes, one GAIIx instrument); bias unlikely to be an alignment artifact' },
    DO15: { title: 'Sequence artifacts in DNA from formalin-fixed tissues: causes and strategies for minimization', authors: 'Do H, Dobrovic A.', journal: 'Clinical Chemistry', year: '2015', status: 'Mini-review', pmid: '25421801', url: 'https://doi.org/10.1373/clinchem.2014.223040', open: false, supports: 'Fragmentation, cytosine deamination and abasic sites in FFPE DNA as sources of artifacts; artifacts hard to tell from true mutations; orthogonal validation' },
    DO12: { title: 'Dramatic reduction of sequence artefacts from DNA isolated from formalin-fixed cancer biopsies by treatment with uracil-DNA glycosylase', authors: 'Do H, Dobrovic A.', journal: 'Oncotarget', year: '2012', status: 'Primary study', pmid: '22643842', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3388184/', open: true, supports: 'C>T (and G>A) artifacts in FFPE DNA and their reduction by uracil-DNA glycosylase treatment' },
    COSTELLO13: { title: 'Discovery and characterization of artifactual mutations in deep coverage targeted capture sequencing data due to oxidative DNA damage during sample preparation', authors: 'Costello M, Pugh TJ, Fennell TJ, et al.', journal: 'Nucleic Acids Research', year: '2013', status: 'Primary study', pmid: '23303777', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3616734/', open: true, supports: 'Low-fraction C>A/G>T artifacts from 8-oxoguanine made during DNA shearing; read orientation and presence in tumor and normal pointed to a non-biological cause' },
    LOMAN12: { title: 'Performance comparison of benchtop high-throughput sequencing platforms', authors: 'Loman NJ, Misra RV, Dallman TJ, et al.', journal: 'Nature Biotechnology', year: '2012', status: 'Primary comparison (bacterial genome, older instruments)', pmid: '22522955', url: 'https://doi.org/10.1038/nbt.2198', open: false, supports: 'Homopolymer-associated indel errors on the Ion Torrent PGM and 454 GS Junior but not the MiSeq, in that comparison' },
    YEO12: { title: 'Improving indel detection specificity of the Ion Torrent PGM benchtop sequencer', authors: 'Yeo ZX, Chan M, Yap YS, et al.', journal: 'PLoS ONE', year: '2012', status: 'Primary study (older instrument)', pmid: '23029247', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3446914/', open: true, supports: 'Homopolymer-associated indel errors in PGM data; a class of them rose with read depth in the BRCA datasets, and the authors concluded depth cannot remove them' },
    LAEHN16: { title: 'Denoising DNA deep sequencing data: high-throughput sequencing errors and their correction', authors: 'Laehnemann D, Borkhardt A, McHardy AC.', journal: 'Briefings in Bioinformatics', year: '2016', status: 'Review', pmid: '26026159', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4719071/', open: true, supports: 'Error profiles differ by sequencing platform; telling true variation from technical artifacts is a recognized step in variant calling' },
    MANDELKER16: { title: 'Navigating highly homologous genes in a molecular diagnostic setting: a resource for clinical next-generation sequencing', authors: 'Mandelker D, Schmidt RJ, Ankala A, et al.', journal: 'Genetics in Medicine', year: '2016', status: 'Resource; check for newer lists', pmid: '27228465', url: 'https://doi.org/10.1038/gim.2016.58', open: false, supports: 'Highly homologous regions, including known pseudogenes, can cause false-positive and false-negative errors with short-read sequencing' },
    ROY18: { title: 'Standards and Guidelines for Validating Next-Generation Sequencing Bioinformatics Pipelines: A Joint Recommendation of the Association for Molecular Pathology and the College of American Pathologists', authors: 'Roy S, Coldren C, Karunamurthy A, et al.', journal: 'Journal of Molecular Diagnostics', year: '2018', status: 'Current guideline as of its date; check for updates', pmid: '29154853', url: 'https://doi.org/10.1016/j.jmoldx.2017.11.003', open: false, supports: 'Consensus recommendations (17) for designing, validating and operating clinical NGS bioinformatics pipelines' }
  },

  steps: [
    {
      key: 'welcome', label: 'Welcome', title: 'Welcome: believing a variant call',
      body: '<p>A variant caller gives you a list. Your job is to decide which lines on that list are real. Genome browsers exist for this: you look at the aligned reads yourself. [[ROBINSON17]]</p>' +
        '<p>By the end of this lesson you will be able to look at a synthetic pileup and spot four things that make false variants: reads from one strand only, damaged DNA, repeats that confuse the instrument, and reads that came from somewhere else in the genome.</p>' +
        '<div class="keyrow"><div><b>About 40 min</b><span>in seven short steps, sources last</span></div><div><b>Six practice loci</b><span>a synthetic pileup viewer</span></div><div><b>Five questions</b><span>with an explanation for each</span></div></div>' +
        '<div class="callout"><strong>Everything shown is synthetic</strong>Every read in the viewer is generated by the page. There is no patient data and no real gene. The patterns are simplified to teach the idea.</div>',
      tutor: {
        say: 'Hi {name}. Think of this as sitting beside a reviewer at the screen. I will point at what to look for, and ask you to commit to an answer before I show mine. A wrong answer here costs nothing.',
        do: ['Read the four goals as you go; the Check step tests each one.', 'Press the ? button at the top any time to replay the quick tour.'],
        ask: { q: 'A variant caller reports a change with a high quality score. Is that enough to trust it?', a: 'Not by itself. Manual review of the aligned reads is described as an important step because looking at the reads can reduce false positives and help characterize complex events. [[ROBINSON17]]' },
        next: 'Next, how to read a pileup, and the four patterns.'
      }
    },
    {
      key: 'idea', label: 'Learn', title: 'Reading a pileup, and four ways it fools you',
      body: '<p>In a pileup each row is one sequencing read, stacked over the reference. A read shows a colored letter where its base differs from the reference. Reads from the two DNA strands can be shown in two colors, and every read carries a <strong>mapping quality</strong>, which is the confidence that it came from the place where it was aligned. [[LI08]]</p>' +
        '<h3>1. Strand bias</h3><p>Strand bias, as defined in the study cited here, is a disagreement between the genotype inferred from forward-strand reads and the one inferred from reverse-strand reads (for example, one looks homozygous and the other heterozygous). The pileup in this lesson shows a simplified version of the idea: the alternate allele appears on one strand only. In 22 breast-cancer exomes from one instrument, extreme strand bias indicated a potentially high false-positive rate for SNPs. [[GUO12]] The comparison with SNP-chip genotypes did not show lower concordance for these SNPs, and the authors note that this subset was small; the conclusion rested mainly on transition/transversion ratios and counts of novel non-synonymous SNPs. [[GUO12]] In that study the bias fell at random positions and was seen with two different aligners, so it was unlikely to be an alignment artifact. [[GUO12]] Treat it as a warning sign, not a verdict.</p>' +
        '<h3>2. DNA damage</h3><p>DNA from formalin-fixed tissue is fragmented and carries lesions, including cytosine deamination and abasic sites, that produce sequence artifacts that can be hard to tell from true mutations. [[DO15]] Deamination shows up as C&gt;T (and G&gt;A) changes, and treating the DNA with uracil-DNA glycosylase reduced them in one amplicon-based study, although changes at CpG sites were not repaired by it. [[DO12]] Damage can also arise in the laboratory: in targeted capture data, low-fraction C&gt;A/G&gt;T artifacts came from oxidation of guanine (8-oxoguanine) during DNA shearing. [[COSTELLO13]] A read-1 versus read-2 orientation pattern across many calls, and presence in both tumor and normal samples, pointed to a non-biological source. [[COSTELLO13]]</p>' +
        '<h3>3. Homopolymer errors</h3><p>In a comparison of three benchtop instruments, the Ion Torrent PGM and the 454 GS Junior produced homopolymer-associated indel errors and the MiSeq did not. [[LOMAN12]] In PGM data from BRCA1 and BRCA2, one class of these errors became more frequent with deeper reads, which the authors took to mean that depth cannot remove them. [[YEO12]] Error profiles differ by platform, so ask which platform made the data. [[LAEHN16]]</p>' +
        '<h3>4. Homologous sequence and pseudogenes</h3><p>Short reads from highly homologous regions, including known pseudogenes, can cause both false-positive and false-negative results. [[MANDELKER16]] A read from a paralog may be placed on the wrong gene. Mapping quality is the measure of how sure the aligner is about that placement. [[LI08]]</p>' +
        '<div class="callout"><strong>No single rule</strong>None of these features proves a call false, and none of them proves it true. This lesson gives no numeric cutoffs because it has no source for one; your laboratory\'s validated pipeline sets those. [[ROY18]]</div>',
      tutor: {
        say: 'Keep four questions in your head for every locus: are both strands there, what is the base change, is this a repeat, and how well do the reads map? Most calls are settled by one of those four.',
        do: ['Match each of the four headings to the one thing you would look at in the pileup.', 'Note which pattern is about the DNA, which is about the instrument, and which is about alignment.'],
        ask: { q: 'Which of the four problems would not get better if you simply sequenced the same sample twice as deep?', a: 'In principle, the systematic ones: extra reads from the same damaged or mis-mapped templates, or from a platform with a homopolymer error profile, can repeat the same error. That is the lesson\'s own reasoning, not a sourced finding for each problem. The direct evidence covers one case: in the PGM study, one class of homopolymer-associated indel errors was not reduced by greater depth. [[YEO12]]' },
        next: 'Next you look at your first two loci.'
      }
    },
    {
      key: 'try', label: 'Try it', title: 'Try it: a real call and a suspicious one',
      widget: 'pileupTour', widgetFirst: true,
      body: '<p>Two loci. Use the switches to color the reads by strand and to show the counts, then give your verdict. You choose between three answers: likely real, likely artifact, or cannot tell from this view.</p>' +
        '<div class="callout"><strong>About this viewer</strong>The reads are random draws from simple rules, with a little background noise. Real pileups are messier. The viewer draws a read that maps with confidence zero as an empty outline, which is a choice made in this viewer.</div>',
      tutor: {
        say: 'Before you open the counts, look at the colors. Turn on color by strand and ask where the colored letters are. Make your call, then check it against the counts.',
        do: ['Turn on Color reads by strand.', 'Count roughly how many changed letters sit on each color.', 'Choose a verdict, then read the explanation.'],
        ask: { q: 'If the alternate allele is on forward reads only, but the reference allele is on both strands, what should you think first?', a: 'That the call is suspicious. Extreme strand bias indicated a potentially high false-positive rate in published exome data. [[GUO12]] It is a reason to look further, not an automatic rejection.' },
        next: 'Next, four harder loci with less obvious clues.'
      }
    },
    {
      key: 'explore', label: 'Explore', title: 'Explore: damage, oxidation, a repeat and a pseudogene',
      widget: 'pileupRounds', widgetFirst: true,
      body: '<p>Four more loci, one for each remaining pattern. Some cannot be settled from the pileup. When that is true, the best answer is to say so, and to say what you would do next.</p>' +
        '<p>Two of these clues come from published work. In FFPE tissue, the suggested approach is careful attention to each workflow step, plus validation by experimental design or by an orthogonal method. [[DO15]] The matched-normal clue in the oxidation locus follows the finding that, across many sites, the same artifact appeared in both tumor and normal samples. [[COSTELLO13]] That study also warned that real somatic mutations occur at similar or lower fractions and that no universal threshold works, so one shared low-level site is only a clue.</p>',
      tutor: {
        say: 'Slow down on the ones where the picture looks clean. A damage artifact can have a perfectly good mapping quality and sit on both strands. That is exactly why it is dangerous.',
        do: ['Do the four loci in order, committing to a verdict each time.', 'For any you miss, turn on the other views and see which one would have told you.', 'Note which locus you answered as "cannot tell" and what the explanation says to do next.'],
        ask: { q: 'A low-level C&gt;T change sits on both strands, with good mapping quality, in a formalin-fixed sample. Can the pileup settle it?', a: 'No. Deamination artifacts are hard to tell from true mutations, so the suggested approach is careful workflow design and confirmation by an orthogonal method. [[DO15]]' },
        next: 'Now check yourself.'
      }
    },
    {
      key: 'check', label: 'Check', title: 'Check yourself', widget: 'quiz',
      body: '<p>Answer each question. After a wrong answer you can read the explanation and try again. Your first answer is the one that counts towards the score.</p>',
      tutor: {
        say: 'Take your time. If you miss one, go back to the viewer and find the locus that shows it. The goals at the bottom fill in as you answer.',
        do: ['Answer all five questions.', 'For any you miss, reproduce the case in Try it or Explore.'],
        next: 'After this, one step on what a reviewer does next.'
      }
    },
    {
      key: 'deeper', label: 'Go deeper', title: 'Go deeper: from review to a decision',
      body: '<h3>What manual review can and cannot do</h3><p>Visual review can increase confidence in a call, reduce the risk of false positives and help characterize complex events. [[ROBINSON17]] It does not replace a validated pipeline. The AMP and CAP joint recommendation gives 17 consensus recommendations for designing, validating and operating clinical NGS bioinformatics pipelines. [[ROY18]]</p>' +
        '<h3>When the pileup cannot settle it</h3><ul>' +
        '<li>Confirm by an orthogonal method. This is the suggestion for variants from damaged FFPE DNA. [[DO15]]</li>' +
        '<li>Treat a variant in a known homologous region with caution. Check your laboratory\'s list of problem regions, and know which genes it covers. [[MANDELKER16]]</li>' +
        '<li>Know the platform. Error profiles differ, so a pattern that is routine on one instrument may be rare on another. [[LAEHN16]]</li>' +
        '<li>Use the matched sample, with care. A low-fraction change that recurs at many sites in tumor and normal, with a read-1/read-2 orientation pattern, in samples prepared the same way, points to a technical cause. [[COSTELLO13]] A single shared low-level site is only a clue: mosaicism, clonal hematopoiesis and tumor-in-normal contamination can look the same.</li></ul>' +
        '<h3>Limits of this lesson</h3><p>The reads are synthetic and the patterns simplified. Several cited studies used older instruments (the PGM, 454 and GAIIx), so the size of each effect on current chemistries may differ. Real artifacts also overlap: one locus can show more than one at once. Which filters and thresholds apply is set by your laboratory\'s validation. [[ROY18]]</p>',
      tutor: {
        say: 'The skill is not only spotting the artifact. It is knowing what to do next. Notice that most of the suggestions below are about confirming, not about deciding on the spot.',
        do: ['Read the four bullets and pick the one that fits a variant in a gene with a known pseudogene.', 'Think of one clue from the viewer for each bullet.'],
        ask: { q: 'A caller reports an indel in a long run of one base, from semiconductor-type data. What would you want to know before believing it?', a: 'The platform and the run length. Homopolymer-associated indel errors are known on some platforms, and extra depth may not remove them. [[LOMAN12]] [[YEO12]] Confirmation by another method is the safe next step.' },
        next: 'The last step lists every source behind the lesson.'
      }
    },
    {
      key: 'sources', label: 'Sources', title: 'Sources and review status', widget: 'sources', body: ''
    }
  ],

  quiz: [
    { id: 'q1', obj: 0, q: 'A SNV is supported by alternate-allele reads that all sit on the forward strand, while the reference allele appears on both strands. Which is the best first reading?', opts: ['A real heterozygous variant, because reads on one strand are enough', 'Alignment error, because strand bias is always caused by the aligner', 'Suspicious: extreme strand bias has been linked to false positives', 'Safe to ignore, because strand never matters in clinical sequencing'], correct: 2, why: 'In exome data, extreme strand bias indicated a potentially high false-positive rate for SNPs, and it was unlikely to be an alignment artifact. It is a warning sign and a reason to look further, not proof. [[GUO12]]' },
    { id: 'q2', obj: 2, q: 'In a formalin-fixed sample a low-level C>T change appears on both strands, with good mapping quality. What is the most reasonable conclusion?', opts: ['The pileup cannot settle it; consider confirming by another method', 'It is real, because reads on both strands support the change', 'It is an artifact, because formalin-fixed DNA always produces C>T changes', 'It is real, because the mapping quality of the reads is high'], correct: 0, why: 'Deamination artifacts in FFPE DNA can be hard to tell from true mutations. Balanced strands and good mapping do not rule them out. Validation by an orthogonal method should be considered. [[DO15]] [[DO12]]' },
    { id: 'q3', obj: 3, q: 'A one-base deletion in a run of identical bases appears in about one read in ten on a semiconductor platform. Why might sequencing the sample twice as deep not fix this?', opts: ['Deeper sequencing always lowers the variant frequency', 'The extra reads add noise that hides the variant', 'Mapping quality falls as depth rises', 'The error is systematic, so the extra reads can repeat it'], correct: 3, why: 'Homopolymer-associated indel errors were reported for the PGM and 454 but not the MiSeq. In one PGM study a class of these errors rose with depth, which the authors took to mean depth alone cannot remove them. Such false indels are typically at a low fraction, and the study showed they can be filtered. [[LOMAN12]] [[YEO12]]' },
    { id: 'q4', obj: 1, q: 'In a gene with a known pseudogene, the reads carrying a variant all have mapping quality near zero, and they also share several extra mismatches nearby. What is the best explanation?', opts: ['A true complex variant that makes the aligner lose confidence in the read placement', 'Reads from a homologous sequence, such as a pseudogene, placed on the wrong locus', 'A heterozygous germline variant that has strong support from many reads', 'Damage in formalin-fixed DNA, which is why mapping quality is always low'], correct: 1, why: 'Short reads from highly homologous regions, including known pseudogenes, cause false positives. Mapping quality expresses how sure the aligner is that a read belongs where it was placed, so low values plus shared neighbouring differences point to misplacement. High mapping quality does not exclude it. [[MANDELKER16]] [[LI08]]' },
    { id: 'q5', obj: 1, q: 'Across many positions in a hybrid-capture run, the same low-fraction C>A (G>T) change appears in both tumor and matched normal libraries made with the same DNA shearing protocol, and the supporting reads show a read-1 versus read-2 orientation pattern. What does that most suggest?', opts: ['A germline variant, because it is present in both samples', 'Tumor DNA that has contaminated the matched normal sample', 'Oxidative damage during preparation', 'A real somatic variant that is present in both samples by chance'], correct: 2, why: 'Low-fraction C>A/G>T artifacts from oxidation of guanine during shearing appeared at many sites in both tumor and normal samples and showed a read-orientation pattern, which pointed to a non-biological cause. [[COSTELLO13]] The pattern across many sites is what carries the weight. One shared low-level change at a single site is only a clue, because mosaicism, clonal hematopoiesis or tumor contamination of the normal can look the same, and real somatic mutations also occur at low fractions.' }
  ]
};
