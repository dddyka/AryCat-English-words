const exam=[
 [
  "翻译",
  "List nine bacterial translation factors and explain their functions.",
  "Initiation → Elongation → Termination",
  "IF1 blocks the A site, IF2 delivers fMet-tRNA and IF3 promotes correct start selection and prevents premature subunit joining. EF-Tu delivers charged tRNA, EF-Ts regenerates active EF-Tu by nucleotide exchange and EF-G drives translocation. RF1 reads UAA/UAG and RF2 reads UAA/UGA. Both promote peptide release. RF3 promotes their dissociation.",
  "起始时 IF1 占据 A 位，IF2 递送甲酰甲硫氨酰 tRNA，IF3 促进起始位点选择并阻止两亚基过早结合。延伸时 EF-Tu 递送氨酰 tRNA，EF-Ts 帮助 EF-Tu 交换核苷酸，EF-G 驱动移位。终止时 RF1 识别 UAA 和 UAG，RF2 识别 UAA 和 UGA，二者促进肽链释放。RF3 促进这两个因子解离。"
 ],
 [
  "翻译",
  "How does tmRNA rescue a stalled ribosome?",
  "Stalling → template switch → tagging → release",
  "When a ribosome reaches the end of a broken message without a stop codon, alanine-charged tmRNA and SmpB enter the A site. The nascent chain is transferred to alanine. Translation switches to the tmRNA reading frame, adds a degradation tag and reaches a stop codon, freeing the ribosome.",
  "无终止密码子的残缺 mRNA 会使核糖体停滞。携带丙氨酸的 tmRNA 与 SmpB 进入 A 位并接收新生肽链。核糖体改读 tmRNA 的编码区，给肽链加上降解标签，遇到终止密码子后释放肽链并回收核糖体。"
 ],
 [
  "RNA 加工",
  "Describe the two reactions of group II intron splicing.",
  "Branch A → lariat → exon ligation",
  "The 2′-OH of a branch-point adenosine attacks the 5′ splice site. A 2′–5′ linkage forms, leaving a free 3′-OH on exon 1. That hydroxyl attacks the 3′ splice site, joining the exons and releasing the intron lariat.",
  "分支点腺苷的 2′ 羟基先攻击 5′ 剪接位点，形成 2′–5′ 键和套索，同时释放上游外显子的 3′ 羟基。该羟基再攻击 3′ 剪接位点，使两个外显子相连并释放内含子套索。"
 ],
 [
  "转录",
  "Compare the two mechanisms of transcription termination in bacteria.",
  "Hairpin + U tract ↔ ATP-dependent Rho",
  "In intrinsic termination, a nascent RNA hairpin pauses the polymerase and a weak rU–dA hybrid favors release. In Rho-dependent termination, Rho binds exposed RNA, moves along it using ATP and disrupts a paused transcription complex.",
  "内在终止中，新生 RNA 发夹使聚合酶暂停，富含 U 的 RNA 与 DNA 模板结合较弱，转录复合物易解离。依赖 Rho 的终止中，Rho 结合裸露 RNA，利用 ATP 沿 RNA 追上暂停的聚合酶并促使复合物解离。"
 ],
 [
  "表达调控",
  "Predict lac operon expression for all four combinations of glucose and lactose.",
  "LacI gate → cAMP–CAP activation",
  "Without lactose, LacI represses transcription at either glucose level. With lactose, allolactose relieves repression. Low glucose then favors high cAMP and strong CAP-dependent activation. High glucose lowers cAMP, so expression is much weaker.",
  "没有乳糖时，无论葡萄糖多少，LacI 都抑制转录。有乳糖时，异乳糖解除 LacI 的阻遏。此时若葡萄糖低，cAMP 升高，CAP 强烈激活转录。若葡萄糖高，cAMP 较低，表达较弱。"
 ],
 [
  "表达调控",
  "Explain attenuation of the E. coli trp operon.",
  "Charged tRNA → ribosome position → RNA folding",
  "With abundant charged Trp-tRNA, the ribosome passes the two Trp codons and masks region 2. Regions 3 and 4 form a terminator. With little charged Trp-tRNA, the ribosome stalls in region 1. Regions 2 and 3 pair, preventing termination.",
  "充足的载荷型色氨酰 tRNA 让核糖体通过两个色氨酸密码子并遮住区域 2，区域 3 与 4 形成终止发夹。色氨酰 tRNA 不足时，核糖体停在区域 1，区域 2 与 3 配对，转录得以继续。该调节依赖转录与翻译偶联。"
 ],
 [
  "表达调控",
  "Explain siRNA-mediated RNA interference.",
  "Dicer → RISC → target recognition → cleavage",
  "Dicer processes long double-stranded RNA into small duplexes. Argonaute retains a guide strand in RISC. Extensive complementarity directs a cleavage-competent Argonaute to cut the target RNA, which is subsequently degraded.",
  "Dicer 将长双链 RNA 切成短双链。RISC 中的 Argonaute 保留引导链，引导链与靶 RNA 高度互补时，具有切割活性的 Argonaute 切开靶 RNA，随后靶 RNA 被降解。"
 ],
 [
  "RNA 加工",
  "What are the main steps of eukaryotic pre-mRNA processing?",
  "5′ capping · splicing · 3′ cleavage and polyadenylation",
  "A modified guanosine cap is attached to the 5′ end. The spliceosome removes introns and joins exons. A processing complex cleaves the 3′ region, and poly(A) polymerase adds adenosines to most mRNAs. Several steps can occur during transcription.",
  "新生转录本的 5′ 端加上修饰鸟苷帽，剪接体去除内含子并连接外显子。多数前体 mRNA 在 3′ 端特定位置被切开，再由多聚腺苷酸聚合酶加尾。部分加工可在转录时进行。"
 ],
 [
  "核酸与蛋白质",
  "Why does repetitive DNA reassociate faster than unique DNA?",
  "Copy number → effective concentration → Cot",
  "Repeated sequences have more complementary partners at a given total DNA concentration. They therefore reassociate at lower Cot values. Unique sequences typically form the slow component of the curve.",
  "在总 DNA 浓度相同时，重复序列的互补拷贝更多，有效浓度更高，因此在较低的 Cot 值就能复性。单拷贝序列相遇较慢，通常对应曲线中的慢复性组分。"
 ],
 [
  "分子技术",
  "Define subcloning and outline its logic.",
  "Existing clone → new vector → verification",
  "Subcloning transfers a previously cloned insert into a different vector. The insert and recipient must have compatible boundaries. The resulting construct is checked for insert identity and orientation.",
  "亚克隆指将已经克隆的插入片段转移到另一载体。关键在于片段与新载体的边界相容，并核对所得构建体中片段的身份和方向。"
 ],
 [
  "转录",
  "Compare RNA polymerases I, II and III in mammalian cells.",
  "I → major rRNAs · II → pre-mRNA · III → tRNA and 5S",
  "Pol I works mainly in the nucleolus and makes the precursor of 18S, 5.8S and 28S rRNAs. Pol II makes pre-mRNA and many noncoding RNAs. Pol III makes tRNAs, 5S rRNA and some small RNAs. Pol II is highly sensitive to α-amanitin, Pol III less so and Pol I relatively resistant.",
  "聚合酶Ⅰ主要在核仁合成 18S、5.8S 和 28S rRNA 的共同前体。Ⅱ合成前体 mRNA 及多种非编码 RNA。Ⅲ合成 tRNA、5S rRNA 和部分小 RNA。哺乳动物中，Ⅱ对 α-鹅膏蕈碱最敏感，Ⅲ次之，Ⅰ相对耐受。"
 ],
 [
  "损伤与重组",
  "Distinguish BER, NER and mismatch repair.",
  "Base damage ↔ bulky lesion ↔ mispair",
  "BER starts with a glycosylase that removes a damaged base. NER removes a short segment around a helix-distorting lesion. Mismatch repair corrects replication errors by directing removal to the newly synthesized strand.",
  "碱基切除修复先由糖基化酶移除异常碱基。核苷酸切除修复切除含有扭曲螺旋损伤的一小段核酸。错配修复则针对复制遗留的错误配对，通常选择新生链进行修正。"
 ],
 [
  "分子技术",
  "How do Southern, Northern and Western blots differ?",
  "DNA ↔ RNA ↔ protein",
  "Southern and Northern blots detect DNA and RNA respectively using complementary probes. Western blots typically detect proteins using antibodies. All three rely on separation, transfer and specific detection.",
  "三种印迹法都包括分离、转膜和特异性检测。Southern 用互补探针检测 DNA，Northern 用互补探针检测 RNA，Western 通常用抗体检测蛋白质。"
 ],
 [
  "DNA 复制",
  "Why is lagging-strand synthesis discontinuous?",
  "Antiparallel templates → 5′ to 3′ synthesis → fragments",
  "DNA polymerases extend a free 3′ end. Because the templates are antiparallel, one new strand grows toward the moving fork and the other grows away from it in short pieces. Primers are replaced and ligase joins the fragments.",
  "DNA 聚合酶只能在游离的 3′ 端延伸。两条模板反向平行，前导链可沿复制叉推进方向连续合成，滞后链只能背向复制叉分段合成。引物被替换后，连接酶封闭片段间的切口。"
 ],
 [
  "表达调控",
  "Distinguish a promoter from an operator and an enhancer.",
  "Initiation ↔ repressor binding ↔ activation",
  "A promoter directs transcription initiation. An operator is a site where a repressor can control transcription. An enhancer binds regulatory proteins and can stimulate transcription from a distance.",
  "启动子决定转录在哪里起始。操纵序列可结合阻遏蛋白，控制转录是否进行。增强子结合调控蛋白，可在相距较远处提高转录水平。三者都是 DNA 元件。"
 ],
 [
  "损伤与重组",
  "How do proofreading and mismatch repair differ?",
  "During synthesis ↔ after synthesis",
  "Proofreading removes a misincorporated nucleotide from the growing end during synthesis. Mismatch repair recognizes errors that escaped proofreading and replaces a segment of the new strand.",
  "校对在合成过程中发生，从新生链末端去掉刚掺入的错误核苷酸。错配修复处理逃过校对的错误，识别错误配对后在新生链上切除并重新合成一段 DNA。"
 ],
 [
  "核酸与蛋白质",
  "What stabilizes the DNA double helix in water?",
  "Stacking · pairing · ions",
  "Base stacking favors burial of aromatic surfaces. Hydrogen bonds support specific pairing, and counterions reduce repulsion between phosphates.",
  "碱基堆积减少芳香环表面与水的接触，是双螺旋稳定的重要因素。氢键有助于特异性配对，反离子还能减弱磷酸基团之间的排斥。"
 ],
 [
  "核酸与蛋白质",
  "Why does DNA absorb more UV light when it melts?",
  "Melting → unstacking → higher absorbance",
  "Melting disrupts base stacking. The exposed bases absorb more strongly at 260 nanometers, producing the hyperchromic effect.",
  "DNA 熔解使碱基堆积遭到破坏，碱基在 260 nm 处的吸光度升高。这一现象称为增色效应。"
 ],
 [
  "核酸与蛋白质",
  "What does DNase I hypersensitivity indicate?",
  "Accessibility ↔ protection",
  "Accessible chromatin is less protected from the nuclease. A hypersensitive region may contain regulatory DNA, but accessibility alone does not prove active transcription.",
  "染色质开放时，DNA 受到的保护较少，更易被 DNase I 切割。超敏区可能含有调控元件，仅凭超敏性还不能断定某个基因正在转录。"
 ],
 [
  "核酸与蛋白质",
  "How do type I and type II topoisomerases differ?",
  "One strand ↔ two strands",
  "Type I enzymes transiently cut one strand and usually work without ATP. Type II enzymes cut both strands, pass another duplex through the break and generally use ATP.",
  "Ⅰ型暂时切开一条链，多数无需 ATP。Ⅱ型暂时切开双链，使另一段双链穿过断口，通常需要 ATP。两类酶最终都重新封闭断口。"
 ],
 [
  "核酸与蛋白质",
  "What stabilizes an alpha helix and a beta sheet?",
  "Backbone hydrogen bonds",
  "Both rely on backbone hydrogen bonds. An alpha helix typically links residues four positions apart. A beta sheet links neighboring strands.",
  "两者主要依靠主链氢键稳定。α 螺旋中第 i 个与第 i+4 个残基形成氢键，β 折叠中的氢键则连接相邻的 β 链。"
 ],
 [
  "核酸与蛋白质",
  "How can two alleles differ at an SSLP locus?",
  "Repeat number → length",
  "Different numbers of tandem repeat units produce alleles of different lengths at the same locus.",
  "同一位点的简单序列串联重复次数不同，即使重复单元相同，也会形成长度不同的等位基因。这就是简单序列长度多态性。"
 ],
 [
  "DNA 复制",
  "How do theta, rolling-circle and D-loop replication differ?",
  "Bubble · displaced strand · third strand",
  "Theta replication forms a bubble in circular DNA. Rolling-circle replication extends a nicked strand while displacing its old end. A displacement loop contains a new strand paired to one parental strand and an exposed old strand.",
  "θ 复制在环状 DNA 上形成复制泡。滚环复制从切口处延伸并置换原链。D 环中，新链与一条亲代链配对，另一条亲代链被排开，局部呈三链结构。"
 ],
 [
  "DNA 复制",
  "Why can an RNA primer start DNA synthesis?",
  "Primase → free hydroxyl → extension",
  "Primase can begin synthesis without a preexisting primer. The resulting RNA supplies a paired three-prime hydroxyl that a DNA polymerase can extend. The primer is later replaced.",
  "引物酶能从头合成短 RNA。短 RNA 与模板配对并提供游离的 3′ 羟基，供 DNA 聚合酶延伸。引物之后被移除并由 DNA 替代。"
 ],
 [
  "DNA 复制",
  "How is high replication fidelity achieved?",
  "Selection → proofreading → mismatch repair",
  "Polymerases favor correct incoming nucleotides. Proofreading removes many errors at the growing end. Mismatch repair corrects many remaining errors in the new strand.",
  "聚合酶先选择与模板正确配对的核苷酸。校对活性再从新生链末端去除错误核苷酸。逃过校对的错误还可由错配修复纠正。"
 ],
 [
  "DNA 复制",
  "Compare replication in E. coli and in a eukaryotic nucleus.",
  "Shared chemistry · different origins",
  "Both use semiconservative replication and synthesize DNA in the same direction. The bacterial chromosome usually has one origin. Linear nuclear chromosomes use multiple licensed origins and require end maintenance.",
  "两者均为半保留复制，DNA 都沿 5′ 到 3′ 方向合成。大肠杆菌环状染色体通常只有一个起点，真核核染色体具有多个受许可机制控制的起点，并要维持线性末端。"
 ],
 [
  "DNA 复制",
  "Why do linear chromosome ends pose a problem? How does telomerase help?",
  "Terminal primer → gap → extension",
  "Removal of a terminal primer can leave a gap without an upstream end to extend. Telomerase uses its own RNA as a template to lengthen the chromosome’s three-prime end.",
  "最末端引物移除后，缺口旁可能没有可供延伸的上游 3′ 端。端粒酶以自身 RNA 为模板延长染色体的 3′ 端，为互补链合成提供额外模板。"
 ],
 [
  "DNA 复制",
  "How do helicase, SSB and topoisomerase cooperate at a fork?",
  "Unwind · stabilize · relieve strain",
  "Helicase separates the parental strands. Single-strand binding proteins prevent rapid reannealing. Topoisomerases relieve torsional stress ahead of the fork.",
  "解旋酶分开亲代双链，单链结合蛋白稳定已解开的单链并减少重新配对，拓扑异构酶则缓解复制叉前方积累的扭转应力。"
 ],
 [
  "DNA 复制",
  "How are Okazaki fragments joined in E. coli?",
  "Primer removal → gap filling → sealing",
  "DNA polymerase one removes RNA primers and replaces them with DNA. Ligase seals the remaining nick by forming a phosphodiester bond.",
  "DNA 聚合酶Ⅰ去除 RNA 引物并用 DNA 补齐缺口。连接酶催化形成磷酸二酯键，封闭相邻片段之间剩下的切口。"
 ],
 [
  "损伤与重组",
  "How does photoreactivation differ from excision repair?",
  "Direct reversal ↔ removal and replacement",
  "Photolyase uses light energy to reverse a specific photoproduct. Excision repair removes damaged material and replaces it using the intact strand.",
  "光裂合酶利用光能直接逆转特定光损伤。切除修复先去掉受损成分，再以完整链为模板补回缺失的核苷酸。"
 ],
 [
  "损伤与重组",
  "What distinguishes homologous from site-specific recombination?",
  "Extended similarity ↔ short sites",
  "Homologous recombination uses extended sequence similarity and strand exchange. Site-specific recombination depends on a recombinase recognizing particular short sites.",
  "同源重组依赖较长的相似序列完成配对和链交换。位点特异性重组依赖重组酶识别特定短序列，通常无需大片段同源区。"
 ],
 [
  "损伤与重组",
  "What is the role of a Holliday junction in recombination?",
  "Four arms → migration → resolution",
  "The four-way junction connects two DNA duplexes. Branch migration can change the length of the exchanged tract. Resolution can yield crossover or noncrossover products.",
  "霍利迪结是连接两段 DNA 双链的四臂中间体。分支迁移可改变链交换区长度。交叉结以不同方式解离，可产生交换型或非交换型产物。"
 ],
 [
  "损伤与重组",
  "What happens when a stop codon becomes a sense codon?",
  "Stop loss → extended reading frame",
  "Translation can continue past the original stop until another in-frame stop is encountered. The product may have an extended carboxyl terminus or trigger quality control.",
  "原终止密码子变为有义密码子后，核糖体可能继续翻译至下一个同框终止密码子，导致蛋白质羧基端延长，也可能触发质量控制机制。"
 ],
 [
  "损伤与重组",
  "What features define a simple bacterial insertion sequence?",
  "Transposase · terminal repeats",
  "A typical insertion sequence encodes a transposase flanked by short inverted repeats. The terminal sequences mark the boundaries of the mobile element.",
  "典型插入序列含转座酶基因，两侧是短的反向重复序列。这些末端序列标志着可移动元件的边界。"
 ],
 [
  "转录",
  "Does asymmetric transcription mean the same DNA strand is always copied?",
  "One template per transcript",
  "For each transcript only one strand serves as template. Genes in opposite orientations can use opposite strands. The RNA matches the coding strand apart from uracil replacing thymine.",
  "每个转录本只以一条 DNA 链为模板。基因方向不同，所用模板链也可不同。初级转录本序列与编码链对应，只是 U 代替 T。"
 ],
 [
  "转录",
  "What is the Pribnow box and why is it rich in A and T?",
  "Minus ten → promoter opening",
  "It is the minus-ten element of many bacterial promoters. Sigma recognizes this region, and its base composition favors local strand separation during initiation.",
  "它是许多细菌启动子中位于起始点上游约 10 个碱基处的元件。σ 因子参与识别，其富含 AT 的特点有利于起始时局部解链。"
 ],
 [
  "转录",
  "What does sigma contribute to a bacterial RNA polymerase holoenzyme?",
  "Core enzyme + sigma → promoter choice",
  "The core enzyme catalyzes RNA synthesis. Sigma confers promoter specificity and supports opening. Its contacts often weaken when the polymerase escapes the promoter.",
  "核心酶催化 RNA 合成，σ 因子赋予启动子识别特异性并帮助打开双链。聚合酶离开启动子后，σ 因子与其接触常会减弱。"
 ],
 [
  "转录",
  "How do TFIIF and TFIIH differ during transcription initiation?",
  "Recruitment ↔ opening and phosphorylation",
  "TFIIF accompanies polymerase two to the promoter. TFIIH helps open promoter DNA and phosphorylates the polymerase tail to support the transition into elongation.",
  "TFIIF 伴随 RNA 聚合酶Ⅱ进入起始复合物。TFIIH 促进启动子 DNA 打开，并使聚合酶羧基末端结构域磷酸化，帮助转入延伸阶段。"
 ],
 [
  "转录",
  "What changes in the polymerase II CTD as transcription begins?",
  "Low phosphorylation → changing phosphorylation patterns",
  "A relatively unphosphorylated tail favors recruitment to the promoter. Changes in phosphorylation accompany promoter escape and help recruit processing factors.",
  "磷酸化水平较低的 CTD 有利于聚合酶被招募到启动子。随着聚合酶离开启动子，CTD 的磷酸化模式变化，有助于招募 RNA 加工因子。"
 ],
 [
  "转录",
  "What is the role of TBP in transcription initiation?",
  "Promoter recognition → assembly",
  "TBP can recognize and bend TATA DNA. It also participates in distinct initiation complexes for the three nuclear RNA polymerases, including at many promoters that lack a TATA box.",
  "TBP 可识别 TATA 框并弯曲 DNA，帮助起始复合物组装。三种核内 RNA 聚合酶均有含 TBP 的起始复合物，许多不含 TATA 框的启动子也可利用它。"
 ],
 [
  "表达调控",
  "How do the two regions of a bZIP protein cooperate?",
  "Zipper → dimer · basic region → DNA",
  "The leucine zipper promotes dimer formation through a coiled coil. The adjacent basic regions of the two partners contact specific DNA sequences.",
  "亮氨酸拉链形成卷曲螺旋，促使两个亚基二聚。两条相邻的碱性区与特定 DNA 序列接触，完成识别。"
 ],
 [
  "表达调控",
  "How does a classical C2H2 zinc finger recognize DNA?",
  "Zinc coordination → stable fold → recognition",
  "Two cysteines and two histidines coordinate a zinc ion. This stabilizes a compact fold whose recognition helix can contact bases in the major groove.",
  "两个半胱氨酸和两个组氨酸配位结合一个锌离子，稳定紧凑的折叠。识别螺旋可伸入 DNA 大沟，接触特定碱基。"
 ],
 [
  "表达调控",
  "How can RNA folding regulate bacterial translation initiation?",
  "Hairpin ↔ accessible binding site",
  "A stem-loop can hide a ribosome-binding site. When the site becomes accessible, the small subunit can bind more easily and initiation can increase.",
  "茎环可遮住核糖体结合位点，使小亚基难以结合。结构改变使该位点暴露后，小亚基更易结合，翻译起始效率可能上升。"
 ],
 [
  "RNA 加工",
  "How do group I and group II introns initiate self-splicing?",
  "External guanosine ↔ branch adenosine",
  "Group one uses the three-prime hydroxyl of an external guanosine. Group two typically uses the two-prime hydroxyl of an internal adenosine, generating a lariat.",
  "Ⅰ类通常以外源鸟苷的 3′ 羟基发动第一次亲核进攻。Ⅱ类通常使用内含子分支点腺苷的 2′ 羟基，因此形成套索。"
 ],
 [
  "RNA 加工",
  "How can a gene produce several mature mRNAs?",
  "Splice choice · choice of ends",
  "Alternative splice sites, exon skipping and intron retention change the exon content. Alternative cleavage and polyadenylation can change the three-prime end independently.",
  "选择不同剪接位点、跳过外显子或保留内含子可改变成熟 RNA 的组成。选择不同的切割和加尾位点还可改变 3′ 端，这属于可变加工。"
 ],
 [
  "RNA 加工",
  "What creates the mature three-prime end of most mammalian mRNAs?",
  "Recognition → cleavage → tail addition",
  "Processing factors recognize the signal and downstream sequence. An endonuclease cuts the RNA. Poly(A) polymerase then extends the new end without a template.",
  "加工因子识别加尾信号和下游序列，内切酶先切开 RNA。多聚腺苷酸聚合酶再以非模板依赖方式在新末端添加腺苷酸残基。"
 ],
 [
  "RNA 加工",
  "How are the ends of a precursor tRNA matured?",
  "Leader removal · trimming · CCA",
  "RNase P removes the five-prime leader. The three-prime trailer is removed, and a CCA-adding enzyme supplies the terminal sequence when needed. The last adenosine carries the amino acid.",
  "RNase P 切去 5′ 前导序列，3′ 多余序列也被移除。必要时由 CCA 添加酶补上末端 CCA，最后一个腺苷是氨基酸连接位置。"
 ],
 [
  "RNA 加工",
  "Why can RNA act as an enzyme? Give two examples.",
  "Folding → catalytic site",
  "RNA can fold into a precise three-dimensional structure that positions substrates for reaction. Self-splicing introns and the catalytic RNA of bacterial RNase P are examples.",
  "RNA 可以折叠成特定三维结构，在活性部位定位底物并促进反应。自剪接内含子和细菌 RNase P 中的催化性 RNA 都是例子。"
 ],
 [
  "翻译",
  "How is a start codon selected in bacteria versus eukaryotes?",
  "Base pairing ↔ scanning",
  "Many bacterial messages pair a Shine–Dalgarno sequence with small-subunit ribosomal RNA. In typical cap-dependent eukaryotic initiation, the small subunit scans from the five-prime end for an AUG in a favorable context.",
  "许多细菌 mRNA 的 SD 序列与 16S rRNA 配对，使起始密码子就位。典型的真核帽依赖起始中，小亚基从 5′ 端扫描，在合适的 Kozak 序列环境中识别 AUG。"
 ],
 [
  "翻译",
  "How does wobble reduce the number of tRNAs needed?",
  "Third codon base ↔ first anticodon base",
  "Pairing is more flexible between the third codon base and the first anticodon base. A single transfer RNA may therefore recognize more than one synonymous codon.",
  "密码子的第 3 位与反密码子 5′ 端第 1 位之间允许较灵活的配对。因此一种 tRNA 可识别多个同义密码子，所需 tRNA 种类减少。"
 ],
 [
  "翻译",
  "Trace the movement of tRNAs through the ribosomal sites.",
  "A → P → E",
  "An incoming charged transfer RNA enters the A site. Peptide transfer moves the chain onto it. During translocation it moves to the P site, while the empty transfer RNA moves to the E site and exits.",
  "延伸时氨酰 tRNA 进入 A 位，肽链转移到它所携带的氨基酸上。移位后肽酰 tRNA 进入 P 位，原先的空载 tRNA 移至 E 位并离开。"
 ],
 [
  "翻译",
  "Where does the energy for peptide bond formation come from?",
  "Charging → activated ester → peptide bond",
  "An aminoacyl transfer RNA synthetase uses ATP to charge a transfer RNA. The resulting ester linkage supplies energy for peptide transfer. GTP supports delivery and translocation.",
  "氨酰 tRNA 合成酶消耗 ATP 完成装载，形成高能酯键。肽链转移利用该酯键中储存的能量。GTP 则参与递送和移位等过程。"
 ],
 [
  "翻译",
  "How do eIF4E, eIF4G and eIF4A support initiation?",
  "Cap · scaffold · helicase",
  "The E subunit binds the cap, the G subunit acts as a scaffold, and the A subunit helps unwind RNA structures during scanning.",
  "eIF4E 识别 5′ 帽，eIF4G 充当连接其他因子的支架，eIF4A 利用 ATP 帮助解除 RNA 二级结构，便于扫描。"
 ],
 [
  "翻译",
  "How does nonsense-mediated decay limit truncated proteins?",
  "Premature stop → surveillance → decay",
  "A premature stop may leave a downstream exon junction complex on a mammalian message. Surveillance factors promote degradation, reducing further production of truncated proteins.",
  "在哺乳动物中，提前终止可使下游仍保留外显子连接复合物。监控因子由此促进异常 mRNA 降解，减少截短蛋白继续产生。"
 ],
 [
  "翻译",
  "How is a polyprotein different from a polysome?",
  "One precursor ↔ multiple ribosomes",
  "A polyprotein is one polypeptide precursor that can be cleaved into several proteins. A polysome consists of several ribosomes translating the same message simultaneously.",
  "多聚蛋白是一条可被切割成多种蛋白质的前体多肽。多聚核糖体指同时翻译同一条 mRNA 的多个核糖体。"
 ],
 [
  "分子技术",
  "Why does a cDNA library differ from a genomic library?",
  "Expressed RNA ↔ genomic DNA",
  "A complementary DNA library reflects the sampled RNA population and depends on tissue and time. A genomic library represents genomic regions including introns and intergenic DNA.",
  "cDNA 文库反映取样时的 RNA 组成，受组织和时间影响。基因组文库代表基因组 DNA，包含内含子和基因间区等序列。"
 ],
 [
  "分子技术",
  "What different questions do RT-PCR and qPCR answer?",
  "Template origin ↔ measurement",
  "Reverse transcription makes DNA from RNA before amplification. Quantitative PCR follows signal during amplification to estimate starting quantity. The two principles can be combined.",
  "RT-PCR 说明模板来自 RNA 逆转录形成的 DNA。qPCR 通过扩增过程中的信号估计初始模板量。两者可以组合用于 RNA 定量。"
 ],
 [
  "分子技术",
  "What distinguishes restriction enzymes from DNA ligase?",
  "Cleavage ↔ sealing",
  "Restriction enzymes recognize particular sequences and cleave DNA. Ligase forms phosphodiester bonds between adjacent DNA ends, restoring backbone continuity.",
  "限制酶识别特定序列并切开 DNA。连接酶催化相邻 DNA 末端形成磷酸二酯键，恢复骨架的连续性。"
 ]
];
