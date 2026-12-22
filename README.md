# 自旋电子学专题交互网站（Spintronics Atlas）

本目录为课程期末作业——**自旋电子学（Spintronics）离线多页面交互专题网站**。项目采用纯原生 HTML5 / CSS3 / JavaScript 与 HTML5 Canvas 构建，**零外部网络/CDN 依赖**，支持在任意现代浏览器中直接双击 `index.html` 离线打开运行。

## 1. 运行方式

- **直接离线打开**：双击本目录下的 `index.html` 即可在 Chrome / Edge / Firefox / Safari 中完整访问所有页面与实时物理仿真（已针对 `file://` 协议避免 ES Module 与本地 CORS 限制）。
- **主题切换**：点击右上角 `深色示波 / 浅色学术` 按钮可实时切换浅色期刊风格与深色示波器风格，Canvas 仿真绘图会同步适配配色。
- **术语速查**：任意页面点击顶部 `术语表` 按钮，即可展开支持中英文检索的专业术语侧边抽屉。

## 2. 目录结构

```text
自旋电子学_期末网站/
├── index.html              # 总览首页（期刊头版式导览 + 实时布洛赫球交互主图 + 四模块入口）
├── physics.html            # 物理机理（自旋极化、莫特双通道 GMR、晶体 MgO-TMR、LLG 方程、SHE 与 DMI）
├── lab.html                # 交互物理仿真实验台（三套实时 Canvas 物理求解器）
├── devices.html            # 器件与前沿（STT/SOT-MRAM 单元剖析、6类存储器性能对标、四大前沿方向）
├── history.html            # 发展历程、经典参考文献与 8 题交互式知识自测
├── css/
│   ├── base.css            # 设计变量、学术排版、浅/深主题与打印样式
│   ├── layout.css          # 顶栏导航、论文式侧边目录与响应式栅格
│   └── components.css      # 公式框、图表框、仿真实验台、柱状图、时间轴与自测组件
├── js/
│   ├── data.js             # 结构化知识库（术语、存储器基准、年表、自测题、参考文献）
│   ├── main.js             # 主题切换、进度条、术语抽屉、目录联动、对标图表、筛选与判分
│   ├── sim-precession.js   # 实验 01：LLG + Slonczewski STT 四阶龙格-库塔 (RK4) 数值求解器
│   ├── sim-gmr-tmr.js      # 实验 02：GMR/TMR 双通道输运与 R(θ) 曲线实时模拟器
│   └── sim-she.js          # 实验 03：重金属自旋霍尔效应 (SHE) 与三端 SOT 翻转演示
└── README.md               # 项目说明文档
```

## 3. 核心物理模型说明

1. **LLG + STT 动力学求解器 (`sim-precession.js`)**：采用经典 4 阶 Runge–Kutta (RK4) 方法实时数值积分包含拉莫尔进动、吉尔伯特阻尼（$\alpha$）及类阻尼自旋转移力矩（$a_J$）的 Landau–Lifshitz–Gilbert 方程，同步输出三维布洛赫球轨迹与 $(m_x, m_y, m_z)$ 实时示波波形。
2. **GMR / TMR 输运模拟 (`sim-gmr-tmr.js`)**：结合 Jullière 公式 $\text{TMR} = 2P_1 P_2 / (1 - P_1 P_2)$、Slonczewski 角度依赖电导 $G(\theta) = G_P \cos^2(\theta/2) + G_{AP}\sin^2(\theta/2)$ 与莫特双通道电阻模型，可视化不同磁化夹角下自旋向上/向下电子的透射与散射差异。
3. **SHE 与 SOT 演示 (`sim-she.js`)**：基于 $\mathbf{J}_s = \theta_{\text{SH}} (\hbar/2e)(\mathbf{J}_c \times \boldsymbol{\sigma})$，支持对比 Pt（$\theta_{\text{SH}}>0$）、$\beta$-W 与 $\beta$-Ta（$\theta_{\text{SH}}<0$）在正反向电荷流驱动下的界面自旋积累与三端读写分离机制。
