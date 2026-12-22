/* ==========================================================================
   data.js — 自旋电子学结构化知识库（术语表、历史年表、器件对标、自测题库、参考文献）
   采用 window.Spintronics 命名空间，兼容本地 file:// 协议直接离线运行
   ========================================================================== */
(function (global) {
  "use strict";

  var Spintronics = (global.Spintronics = global.Spintronics || {});

  /* 1. 专业术语表（全局速查抽屉使用） */
  Spintronics.GLOSSARY = [
    {
      term: "自旋极化率 (Spin Polarization, P)",
      en: "Spin Polarization",
      desc: "费米能级附近自旋向上与自旋向下电子态密度之差与总态密度之比：P = (N↑ - N↓) / (N↑ + N↓)。在普通非磁金属中 P = 0，而在铁磁过渡金属（Fe, Co, Ni）中 P ≈ 0.35–0.50，半金属（Half-metal）理论上可达 100%。"
    },
    {
      term: "巨磁阻效应 (GMR)",
      en: "Giant Magnetoresistance",
      desc: "由铁磁层/非磁金属间隔层/铁磁层（如 Co/Cu/Co）组成的多层膜体系，其电阻强烈依赖于相邻铁磁层磁化方向的相对取向（平行态低阻、反平行态高阻）。1988 年由 Fert 与 Grünberg 独立发现，获 2007 年诺贝尔物理学奖。"
    },
    {
      term: "隧穿磁阻效应 (TMR) 与磁隧道结 (MTJ)",
      en: "Tunnel Magnetoresistance / Magnetic Tunnel Junction",
      desc: "在两层铁磁电极之间夹入纳米级超薄绝缘势垒（如晶体 MgO）构成的结构。电子以量子力学隧穿方式越过势垒，其隧穿电导由两侧同自旋态的相干态密度乘积决定，室温 TMR 可达 600% 以上，是现代 MRAM 的核心存储单元。"
    },
    {
      term: "自旋转移力矩 (STT)",
      en: "Spin-Transfer Torque",
      desc: "1996 年由 Slonczewski 与 Berger 预言。当自旋极化电流穿过铁磁自由层时，电子自旋与局域磁矩发生 s-d 交换作用，将横向自旋角动量转移给自由层磁矩，从而无需外磁场即可实现纯电学磁化翻转。"
    },
    {
      term: "自旋轨道力矩 (SOT)",
      en: "Spin-Orbit Torque",
      desc: "利用强自旋轨道耦合重金属（如 Pt、β-W、Ta）中的自旋霍尔效应或界面 Rashba 效应，将面内电荷流转化为垂直注入铁磁层的纯自旋流，进而驱动磁化翻转。其读写通道物理分离，写入更快、耐久性更高。"
    },
    {
      term: "自旋霍尔角 (θ_SH)",
      en: "Spin Hall Angle",
      desc: "衡量材料将纵向电荷流 Jc 转化为横向自旋流 Js 效率的无量纲系数：θ_SH = (2e/ħ)(Js / Jc)。典型值如 Pt 约 +0.07~+0.15，β-W 可达 -0.30~-0.40，拓扑绝缘体界面等效值可超过 1。"
    },
    {
      term: "吉尔伯特阻尼系数 (α)",
      en: "Gilbert Damping Constant",
      desc: "LLG 方程中描述磁化矢量进动能量耗散速率的无量纲参数。低阻尼（如 YIG 约 10⁻⁴，CoFeB 约 0.005–0.01）有利于降低 STT 临界翻转电流密度与延长自旋波传播距离。"
    },
    {
      term: "自旋扩散长度 (λ_s)",
      en: "Spin Diffusion Length",
      desc: "非平衡自旋积累在材料中由于自旋翻转散射而衰减至 1/e 所经历的特征扩散距离。在 Cu、Al 等轻金属中可达数百纳米，而在强自旋轨道耦合重金属（如 Pt）中通常仅数纳米。"
    },
    {
      term: "Dzyaloshinskii–Moriya 相互作用 (DMI)",
      en: "Antisymmetric Exchange Interaction",
      desc: "存在于空间反演对称破缺且具有强自旋轨道耦合体系中的反对称交换作用：H_DMI = -D_ij · (S_i × S_j)。与偏好共线排列的海森堡交换竞争，稳定手性磁畴壁与磁性斯格明子。"
    },
    {
      term: "磁性斯格明子 (Magnetic Skyrmion)",
      en: "Topological Spin Texture",
      desc: "一种受拓扑整数电荷（Q = ±1）保护的纳米级涡旋状磁矩织构。尺寸可小至数纳米，且能被比传统磁畴壁低数个数量级的极小电流密度驱动，被视为高密度赛道存储器的有力候选。"
    },
    {
      term: "交变磁体 (Altermagnet)",
      en: "Altermagnetism",
      desc: "近年确立的第三类共线磁有序相：实空间中具有类似反铁磁体的零净磁矩（无杂散场），但在动量空间中因晶体旋转对称性破缺而展现出类似铁磁体的显著非相对论自旋能带劈裂。"
    },
    {
      term: "概率比特 (p-bit)",
      en: "Probabilistic Bit",
      desc: "利用低势垒超顺磁磁隧道结在室温热涨落下的高速随机翻转特性构建的硬件概率单元，输出在 0 与 1 之间依可控偏置概率跳动，可用于伊辛机组合优化与贝叶斯推理加速。"
    }
  ];

  /* 2. 器件性能对标数据（devices.html 图表与对比表使用） */
  Spintronics.MEMORY_BENCHMARKS = [
    {
      name: "SRAM",
      type: "cmos",
      nonVolatile: "否（易失）",
      writeNs: "0.3 – 1 ns",
      writeScore: 98,
      endurance: "> 10¹⁶",
      enduranceScore: 98,
      cellSize: "120 – 150 F²",
      densityScore: 18,
      standbyPower: "较高（漏电流）",
      powerScore: 30,
      role: "CPU L1/L2 高速缓存"
    },
    {
      name: "DRAM",
      type: "cmos",
      nonVolatile: "否（需刷新）",
      writeNs: "10 – 20 ns",
      writeScore: 72,
      endurance: "> 10¹⁵",
      enduranceScore: 94,
      cellSize: "6 – 8 F²",
      densityScore: 86,
      standbyPower: "高（周期性刷新）",
      powerScore: 25,
      role: "计算机主存"
    },
    {
      name: "STT-MRAM",
      type: "spin",
      nonVolatile: "是（非易失）",
      writeNs: "3 – 20 ns",
      writeScore: 76,
      endurance: "10¹² – 10¹⁵",
      enduranceScore: 88,
      cellSize: "15 – 40 F²",
      densityScore: 68,
      standbyPower: "极低（近零静态功耗）",
      powerScore: 94,
      role: "嵌入式非易失存储 / 末级缓存 (LLC)"
    },
    {
      name: "SOT-MRAM",
      type: "sot",
      nonVolatile: "是（非易失）",
      writeNs: "0.3 – 2 ns",
      writeScore: 94,
      endurance: "> 10¹⁵",
      enduranceScore: 96,
      cellSize: "30 – 60 F²",
      densityScore: 52,
      standbyPower: "极低（读写分离）",
      powerScore: 96,
      role: "超高速低功耗缓存（替代 L1/L2 SRAM）"
    },
    {
      name: "RRAM / PCM",
      type: "emerging",
      nonVolatile: "是（非易失）",
      writeNs: "20 – 100 ns",
      writeScore: 46,
      endurance: "10⁶ – 10⁹",
      enduranceScore: 45,
      cellSize: "4 – 12 F²",
      densityScore: 82,
      standbyPower: "极低",
      powerScore: 90,
      role: "存内计算模拟权重 / 存储级内存"
    },
    {
      name: "NAND Flash",
      type: "cmos",
      nonVolatile: "是（非易失）",
      writeNs: "10⁵ – 10⁶ ns",
      writeScore: 10,
      endurance: "10⁴ – 10⁵",
      enduranceScore: 18,
      cellSize: "< 4 F² (3D堆叠)",
      densityScore: 98,
      standbyPower: "极低",
      powerScore: 92,
      role: "大容量固态硬盘 (SSD)"
    }
  ];

  /* 3. 发展历程时间轴（history.html） */
  Spintronics.TIMELINE = [
    {
      year: "1922",
      cat: "theory",
      catLabel: "理论奠基",
      title: "施特恩–格拉赫实验（Stern–Gerlach Experiment）",
      authors: "Otto Stern, Walther Gerlach",
      desc: "银原子束穿过非均匀磁场后分裂为两条分立束斑，首次直接证实原子角动量的空间量子化，为电子内禀自旋概念奠定实验基石。"
    },
    {
      year: "1925–1928",
      cat: "theory",
      catLabel: "理论奠基",
      title: "电子自旋假说与狄拉克相对论方程",
      authors: "G. Uhlenbeck, S. Goudsmit; P. A. M. Dirac",
      desc: "1925 年提出电子具有半整数内禀自旋 s = 1/2；1928 年狄拉克方程在结合量子力学与狭义相对论的框架中自然导出电子自旋与 g = 2 旋磁比。"
    },
    {
      year: "1936",
      cat: "theory",
      catLabel: "理论奠基",
      title: "过渡金属莫特双通道导电模型",
      authors: "Nevill F. Mott",
      desc: "提出铁磁金属在低温下自旋向上与自旋向下电子可视为两个独立并联导电通道，且 s–d 散射率强烈依赖自旋取向，成为后来解释 GMR 的核心理论框架。"
    },
    {
      year: "1975",
      cat: "mr",
      catLabel: "磁阻突破",
      title: "首次观测隧穿磁阻（TMR）与 Jullière 模型",
      authors: "Michel Jullière",
      desc: "在 4.2 K 液氦温度下的 Fe/Ge-O/Co 隧道结中观测到约 14% 的磁电阻变化，并建立经典 Jullière 公式：TMR = 2P₁P₂ / (1 - P₁P₂)。"
    },
    {
      year: "1988",
      cat: "mr",
      catLabel: "磁阻突破",
      nobel: true,
      title: "巨磁阻效应（GMR）的独立发现",
      authors: "Albert Fert (法国) & Peter Grünberg (德国)",
      desc: "分别在 Fe/Cr 超晶格多层膜（低温 4.2 K 下电阻变化近 50%）与 Fe/Cr/Fe 三层膜中独立发现巨磁阻效应，标志着现代自旋电子学的正式诞生。"
    },
    {
      year: "1995",
      cat: "mr",
      catLabel: "磁阻突破",
      title: "室温大隧穿磁阻效应的实现",
      authors: "J. S. Moodera et al. & T. Miyazaki et al.",
      desc: "利用高质量非晶 Al₂O₃ 绝缘势垒，在室温下首次获得超过 10%–18% 的 TMR，使磁性隧道结迈向实用化存储器件。"
    },
    {
      year: "1996",
      cat: "device",
      catLabel: "存储器件",
      title: "自旋转移力矩（STT）理论预言",
      authors: "John C. Slonczewski & Luc Berger",
      desc: "独立预言自旋极化电流可直接通过角动量转移诱导纳米磁体磁化翻转或激发高频进动，彻底突破传统磁场写入的微缩功耗瓶颈。"
    },
    {
      year: "1997",
      cat: "device",
      catLabel: "存储器件",
      title: "商业 GMR 硬盘读头问世",
      authors: "IBM (Stuart Parkin 等)",
      desc: "基于自旋阀（Spin Valve）结构的 GMR 读头率先实现产业化，短短数年内将硬盘面存储密度提升百倍以上，直接支撑了互联网大数据基础设施。"
    },
    {
      year: "2001–2004",
      cat: "mr",
      catLabel: "磁阻突破",
      title: "晶体 MgO(001) 相干隧穿巨 TMR 突破",
      authors: "W. H. Butler (理论); S. Yuasa & S. S. P. Parkin (实验)",
      desc: "理论预言 Δ₁ 对称性自旋滤波机制，随后实验在 CoFeB/MgO/CoFeB 结中实现室温 200% 以上 TMR（2008 年 Ikeda 等推进至 604%），奠定现代 STT-MRAM 材料基石。"
    },
    {
      year: "2007",
      cat: "mr",
      catLabel: "磁阻突破",
      nobel: true,
      title: "诺贝尔物理学奖授予巨磁阻发现者",
      authors: "Albert Fert & Peter Grünberg",
      desc: "瑞典皇家科学院表彰二人发现巨磁阻效应对纳米科技与信息存储产业的革命性推动，自旋电子学成为凝聚态物理与微电子交叉核心学科。"
    },
    {
      year: "2012",
      cat: "device",
      catLabel: "存储器件",
      title: "重金属自旋霍尔效应驱动 SOT 翻转",
      authors: "Luqiao Liu, Robert Buhrman, Daniel Ralph 等",
      desc: "实验证明 β-Ta、Pt 等重金属中的巨自旋霍尔效应可高效产生自旋轨道力矩（SOT），实现读写分离的三端超快磁化翻转。"
    },
    {
      year: "2018–2026",
      cat: "frontier",
      catLabel: "前沿探索",
      title: "先进工艺嵌入式 STT-MRAM 量产与前沿拓展",
      authors: "全球晶圆代工与凝聚态前沿团队",
      desc: "22nm/28nm 乃至更先进节点的嵌入式 STT-MRAM 投入汽车电子与物联网量产；学术前沿加速向磁性斯格明子、二维范德华磁性异质结、交变磁体（Altermagnets）与自旋概率计算（p-bit）拓展。"
    }
  ];

  /* 4. 经典参考文献（history.html） */
  Spintronics.REFERENCES = [
    {
      id: 1,
      text: "M. N. Baibich, J. M. Broto, A. Fert, F. Nguyen Van Dau, F. Petroff, P. Etienne, G. Creuzet, A. Friederich, and J. Chazelas, \"Giant Magnetoresistance of (001)Fe/(001)Cr Magnetic Superlattices,\" Phys. Rev. Lett., vol. 61, pp. 2472–2475, 1988."
    },
    {
      id: 2,
      text: "G. Binasch, P. Grünberg, F. Saurenbach, and W. Zinn, \"Enhanced magnetoresistance in layered magnetic structures with antiferromagnetic interlayer exchange,\" Phys. Rev. B, vol. 39, pp. 4828–4830, 1989."
    },
    {
      id: 3,
      text: "M. Jullière, \"Tunneling between ferromagnetic films,\" Phys. Lett. A, vol. 54, no. 3, pp. 225–226, 1975."
    },
    {
      id: 4,
      text: "J. C. Slonczewski, \"Current-driven excitation of magnetic multilayers,\" J. Magn. Magn. Mater., vol. 159, no. 1–2, pp. L1–L7, 1996."
    },
    {
      id: 5,
      text: "I. Žutić, J. Fabian, and S. Das Sarma, \"Spintronics: Fundamentals and applications,\" Rev. Mod. Phys., vol. 76, pp. 323–410, 2004."
    },
    {
      id: 6,
      text: "S. Ikeda, J. Hayakawa, Y. Ashizawa, Y. M. Lee, K. Miura, H. Hasegawa, M. Tsunoda, F. Matsukura, and H. Ohno, \"Tunnel magnetoresistance of 604% at 300 K by suppression of Ta diffusion in CoFeB/MgO/CoFeB pseudo-spin-valves annealed at high temperature,\" Appl. Phys. Lett., vol. 93, 082508, 2008."
    },
    {
      id: 7,
      text: "J. Sinova, S. O. Valenzuela, J. Wunderlich, C. H. Back, and T. Jungwirth, \"Spin Hall effects,\" Rev. Mod. Phys., vol. 87, pp. 1213–1260, 2015."
    },
    {
      id: 8,
      text: "B. Dieny, I. L. Prejbeanu, K. Garello, P. Gambardella, P. Freitas, R. Lehndorff, W. Raberg, U. Ebels, S. O. Demokritov, J. Akerman, et al., \"Opportunities and challenges for spintronics in the microelectronics industry,\" Nature Electronics, vol. 3, pp. 446–459, 2020."
    },
    {
      id: 9,
      text: "L. Šmejkal, J. Sinova, and T. Jungwirth, \"Emerging Research Landscape of Altermagnetism,\" Phys. Rev. X, vol. 12, 040501, 2022."
    }
  ];

  /* 5. 交互式知识自测题库（history.html） */
  Spintronics.QUIZ = [
    {
      q: "1. 根据莫特（Mott）双通道模型，在 GMR 自旋阀结构中，当两层铁磁层的磁化方向处于何种构型时，器件整体呈现低电阻状态？",
      options: [
        "平行排列（Parallel, P 态）",
        "反平行排列（Antiparallel, AP 态）",
        "严格垂直排列（90° 正交态）",
        "电阻与磁化相对取向无关"
      ],
      answer: 0,
      explain: "平行态（P 态）下，多数自旋电子在两层铁磁体中均只遭受微弱散射，形成一条低阻短路通道，将总并联电阻拉低；而反平行态（AP 态）下两种自旋都会在其中一层遭遇强散射，总电阻升高。"
    },
    {
      q: "2. 若一个对称磁性隧道结（MTJ）两电极的有效自旋极化率均为 P₁ = P₂ = 0.5，按照经典 Jullière 公式估算，其理论 TMR 比值约为多少？",
      options: [
        "25.0%",
        "50.0%",
        "66.7%",
        "100.0%"
      ],
      answer: 2,
      explain: "由 Jullière 公式 TMR = 2P₁P₂ / (1 - P₁P₂)，代入 P₁ = P₂ = 0.5 得 2×0.25 / (1 - 0.25) = 0.5 / 0.75 ≈ 66.7%。"
    },
    {
      q: "3. 相较于早期非晶 AlOₓ 势垒，晶体 MgO(001) 势垒能使 CoFeB/MgO/CoFeB 隧道结在室温下获得数百百分比 TMR 的核心物理机制是？",
      options: [
        "MgO 的禁带宽度远小于 AlOₓ，导致欧姆导通",
        "基于波函数对称性（Δ₁ 态）的相干自旋滤波隧穿",
        "MgO 自身在室温下具有极强的铁磁性",
        "MgO 完全消除了电子的吉尔伯特阻尼"
      ],
      answer: 1,
      explain: "在晶体 bcc-Fe(CoFe)/MgO(001) 异质结中，具有 Δ₁ 对称性的多数自旋布洛赫波在 MgO 势垒内衰减率远低于 Δ₂、Δ₅ 态，产生高效的相干自旋滤波效应。"
    },
    {
      q: "4. 在描述磁化矢量动力学的 Landau–Lifshitz–Gilbert (LLG) 方程中，当吉尔伯特阻尼系数 α = 0 且无外加自旋力矩时，偏离有效磁场 H_eff 方向的磁矩将如何运动？",
      options: [
        "立即沿 H_eff 方向停止不动",
        "绕 H_eff 轴做等倾角的持续拉莫尔进动",
        "迅速翻转到与 H_eff 反平行的方向",
        "磁矩模长 |m| 随时间指数衰减为零"
      ],
      answer: 1,
      explain: "无阻尼（α = 0）时能量守恒，方程退化为 dm/dt = -γ(m × H_eff)，磁矩 m 保持模长和与 H_eff 的夹角不变，以拉莫尔角频率 ω_L = γH_eff 持续进动。"
    },
    {
      q: "5. 与两端式 STT-MRAM 相比，三端式 SOT-MRAM 最突出的器件架构优势是什么？",
      options: [
        "无需任何磁性材料即可存储数据",
        "存储单元面积比 3D NAND Flash 更小",
        "读电流与写电流路径物理分离，避免大写入电流击穿 MgO 势垒并实现亚纳秒翻转",
        "只能在液氦超低温下工作，热稳定性无穷大"
      ],
      answer: 2,
      explain: "SOT-MRAM 写入电流流经底层重金属沟道而非穿过超薄 MgO 隧穿势垒，显著延长了器件读写耐久性并消除读写干扰，同时避免了 STT 翻转的初始孕育延迟。"
    },
    {
      q: "6. 在自旋霍尔效应（SHE）中，当沿 x 方向向重金属薄膜施加电荷流 J_c 时，垂直于膜面（z 方向）注入相邻铁磁层的自旋流其极化方向 σ 满足什么几何关系？",
      options: [
        "J_c、J_s 与自旋极化方向 σ 三者互相垂直（正交右手/左手关系）",
        "J_s 与 J_c 方向严格平行",
        "自旋极化方向 σ 与 J_s 方向始终共线",
        "SHE 只能在强外磁场下才会发生"
      ],
      answer: 0,
      explain: "由自旋霍尔关系 J_s = θ_SH (ħ/2e)(J_c × σ) 可知，电荷流方向、横向自旋流方向与自旋极化矢量三者两两正交，且无需外磁场。"
    },
    {
      q: "7. 磁性斯格明子（Magnetic Skyrmion）之所以能够在室温下作为稳定纳米粒子存在并抵抗微小缺陷扰动，主要归因于哪种物理相互作用与机制？",
      options: [
        "库仑静电屏蔽与欧姆热效应",
        "海森堡交换与反对称 DMI 相互作用竞争，并受非平庸整数拓扑荷（Q = ±1）保护",
        "超导迈斯纳效应排斥外部磁场",
        "核磁共振中的塞曼分裂"
      ],
      answer: 1,
      explain: "在对称性破缺体系中，DMI 倾向于使相邻自旋呈现手性垂直倾角，与偏好平行排列的海森堡交换竞争形成涡旋结构，其整数拓扑数赋予其对连续形变的拓扑保护。"
    },
    {
      q: "8. 相较于传统铁磁体，反铁磁体（Antiferromagnets）在下一代超高速自旋电子器件中被寄予厚望，其典型动力学本征共振频率处于哪个频段？",
      options: [
        "千赫兹（kHz）级",
        "兆赫兹（MHz）级",
        "吉赫兹（GHz）级（与铁磁体相同）",
        "太赫兹（THz）级，且无宏观杂散场干扰"
      ],
      answer: 3,
      explain: "反铁磁体子晶格间存在极强的交换场（数百特斯拉量级），其本征共振频率由交换场与各向异性场的几何平均决定，可达 THz 量级（比铁磁体 GHz 快 2–3 个数量级），且净磁矩为零。"
    }
  ];
})(window);
