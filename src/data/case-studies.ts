import { omitFields } from '../content/summaries';

export type CaseStudy = {
  slug: string;
  title: string;
  titleEn: string;
  excerpt: string;
  excerptEn: string;
  publishedAt: string;
  author: string;
  keywords: string[];
  keywordsEn: string[];
  category: string;
  categoryEn: string;
  status: 'draft' | 'published';
  cover: string;
  body: string;
  bodyEn: string;
};

export type CaseStudySummary = Omit<CaseStudy, 'body' | 'bodyEn'>;

export const toCaseStudySummary = (item: CaseStudy): CaseStudySummary => omitFields(item, 'body', 'bodyEn');

const caseStudies: CaseStudy[] = [
  {
    slug: 'google-colab-compute',
    title: '依托 Google Colab 算力平台开展全栈算法与大模型训练',
    titleEn: 'Full-Stack Algorithm and LLM Training Powered by Google Colab Compute',
    excerpt:
      '算法研发与大语言模型训练全部由 Google Colab 平台提供算力支撑，涵盖 NVIDIA RTX PRO 6000 Blackwell（96 GB 显存）及 H100、A100、L4、T4 等多型号 GPU 算力底座。',
    excerptEn:
      'All core algorithm R&D and large language model training are powered by Google Colab compute across NVIDIA RTX PRO 6000 Blackwell (96 GB VRAM), H100, A100, L4, and T4 GPUs.',
    publishedAt: '2026-12-17',
    author: '研发中心',
    keywords: ['Google Colab', '大模型训练', 'NVIDIA RTX PRO 6000', '96GB 显存', 'AI 算力'],
    keywordsEn: ['Google Colab', 'LLM Training', 'NVIDIA RTX PRO 6000', '96 GB VRAM', 'AI Compute'],
    category: '生态实践',
    categoryEn: 'Ecosystem Integration',
    status: 'published',
    cover: '/visuals/cases/google-colab-compute/cover.webp',
    body: `![依托 Google Colab 开展算法与大模型训练](/visuals/cases/google-colab-compute/cover-banner.webp)

我们研发团队在大模型微调、垂类智能体评测与核心算法研发中的**全部训练与实验算力均由谷歌旗下大模型训练与云端算力平台 Google Colab 提供**。依托 Google Colab 稳定、弹性且高度可复现的云端 GPU 运行时体系，研发团队无需自建高成本重资产机房，即可按任务阶段灵活调度从入门验证到超大显存旗舰卡的完整 NVIDIA GPU 算力梯队，支撑多条产品与研究线持续迭代。

## 算力底座与在用 NVIDIA 显卡型号

针对大模型预训练实验、全参数与 LoRA 微调、长上下文推理验证以及传统深度学习与多模态算法开发等不同计算密度场景，团队在 Google Colab 平台集中使用以下 NVIDIA GPU 型号矩阵：

- **NVIDIA RTX PRO 6000 Blackwell（96 GB 显存 · G4 运行时）**：团队目前进行大参数模型训练、长上下文微调与高显存智能体链路验证的核心主力显卡。高达 **96 GB 的单卡 GDDR7 超大显存** 使 30B+ 参数级开源权重模型、长序列 KV 缓存压力测试与高批量多模态训练得以在单卡显存域内直接完成加载与梯度更新，省去复杂多卡拆分与跨节点通信开销，大幅缩短关键实验的收敛周期。
- **NVIDIA H100（80 GB 显存）**：依托 Hopper 架构与第四代 Tensor Core，用于高吞吐 Transformer 模型训练、BF16 / FP8 混合精度加速试验以及底层量化与推理吞吐基准评测。
- **NVIDIA A100（80 GB / 40 GB 显存）**：承担大语言模型监督微调（SFT）、偏好对齐训练（DPO）以及企业知识库检索增强生成（RAG）重排模型的常规批量训练任务。
- **NVIDIA L4（24 GB 显存）**：服务于轻量级微调、视觉与图文多模态特征提取模型训练，以及面向生产部署前的低延迟推理验证。
- **NVIDIA T4（16 GB 显存）**：用于早期算法原型快速验证、数据清洗管道调试、小参数基线模型回归测试与自动化脚本校验。

## 为什么选择 Google Colab 作为全栈训练平台

将全部算法及大模型训练管线统一在 Google Colab 上运行，使团队把工程精力集中在模型架构、数据质量与业务验证本身，而不是繁琐的集群运维：

- **按需无缝切换多档显存规格**：开发调试期在 T4 与 L4 上快速试错，进入中大规模微调与高显存上下文实验时直接切换至 A100（40 GB / 80 GB）、H100（80 GB）乃至 **96 GB 显存的 NVIDIA RTX PRO 6000**，同一套训练脚本无需重写即可纵向平滑扩展。
- **代码、数据与检查点一体化复现**：结合云端存储挂载与标准化 Notebook / CLI 任务封装，每次训练的超参数配置、损失曲线、量化参数与权重检查点均可完整归档与一键复现，直接对接团队的 KV 缓存优化与低比特量化研究管线。
- **轻资产、高弹性研发节奏**：避免本地 GPU 机房空闲折旧与维护成本，配合团队在科研与商业项目上的波峰算力需求，随用随取、用完即释放，将算力投入精确匹配到每一次模型迭代。

## 面向研究与产业应用的持续协同

当前，团队围绕大语言模型推理效率、长上下文显存管理、模型安全评测及行业智能系统的研发仍在持续推进。Google Colab 提供的 96 GB 旗舰级 NVIDIA RTX PRO 6000 及多型号 GPU 算力支撑，已成为日常算法工程化落地与科研探索的固定基础设施。`,
    bodyEn: `![Full-stack algorithm and LLM training on Google Colab](/visuals/cases/google-colab-compute/cover-banner.webp)

**All core compute for our algorithm R&D, large language model fine-tuning, and agent evaluation is powered by Google Colab**, Google’s cloud platform for machine learning and large-model training. By relying on Google Colab’s elastic, reproducible GPU runtime tiers, our R&D team avoids heavy on-premise cluster overhead while scaling smoothly from lightweight prototyping to ultra-high-VRAM single-GPU training runs.

## Compute Matrix and NVIDIA GPU Models in Use

Across pre-training experiments, full-parameter and LoRA fine-tuning, long-context memory profiling, and multimodal algorithm development, the team provisions the following tiered NVIDIA GPU lineup on Google Colab:

- **NVIDIA RTX PRO 6000 Blackwell (96 GB VRAM · G4 Runtime)**: Our flagship workhorse for large-parameter training, long-context window tuning, and memory-intensive agent loops. With **96 GB of GDDR7 VRAM on a single GPU**, 30B+ open-weight models, long-sequence KV-cache stress tests, and larger batch workloads fit inside one unified device memory space—eliminating multi-GPU sharding overhead and accelerating iteration speed.
- **NVIDIA H100 (80 GB VRAM)**: Leveraged for high-throughput Transformer training experiments, BF16/FP8 mixed-precision kernels, and inference latency and quantization benchmarking.
- **NVIDIA A100 (80 GB / 40 GB VRAM)**: Powers routine supervised fine-tuning (SFT), preference alignment (DPO), and enterprise retrieval-reranking model training.
- **NVIDIA L4 (24 GB VRAM)**: Used for lightweight model adaptation, multimodal feature extraction, and pre-deployment inference efficiency checks.
- **NVIDIA T4 (16 GB VRAM)**: Supports early algorithm prototyping, data-pipeline debugging, compact baseline regression runs, and automated notebook validation.

## Why Google Colab Anchors Our Training Workflow

Standardizing all algorithm and LLM training pipelines on Google Colab lets the engineering team focus directly on model quality, quantization accuracy, and real-world system reliability rather than hardware maintenance:

- **Seamless Vertical Scaling Across VRAM Tiers**: Teams prototype quickly on T4 and L4 instances and switch directly to A100 (40 GB / 80 GB), H100 (80 GB), or the **96 GB NVIDIA RTX PRO 6000** for high-capacity training runs without rewriting training code.
- **End-to-End Reproducibility**: With mounted cloud storage and standardized training notebooks, hyperparameters, evaluation metrics, and checkpoints remain archived and reproducible across our KV-cache and low-bit quantization pipelines.
- **Elastic, Asset-Light Engineering Velocity**: Compute usage scales directly with active research milestones and customer delivery cycles, avoiding idle hardware depreciation while preserving access to enterprise Blackwell and Hopper silicon.

## Ongoing Synergy Across Research and Delivery

As our engineering team advances work in LLM inference efficiency, lifecycle-aware KV-cache management, model safety evaluation, and industrial AI systems, Google Colab’s 96 GB NVIDIA RTX PRO 6000 and multi-tier GPU infrastructure remain the foundational compute backbone behind every training run.`,
  },
  {
    slug: 'humite-fnos-launch',
    title: '开源藏书阁 Humite 首次上架飞牛 NAS（fnOS）应用市场',
    titleEn: 'Open-Source Digital Library Humite Launches on the fnOS NAS App Center',
    excerpt:
      '开源自托管家庭数字藏书阁与三维书楼系统 Humite（书林）首次发布至飞牛私有云（fnOS）应用市场，为家庭与个人 NAS 用户提供开箱即用的数字藏书管理与沉浸式阅读体验。',
    excerptEn:
      'The open-source, self-hosted family digital library and 3D pavilion Humite has launched for the first time on the fnOS NAS App Center, bringing turnkey collection management and immersive reading to NAS users.',
    publishedAt: '2026-12-16',
    author: '研发中心',
    keywords: ['Humite', '开源产品', '飞牛 NAS', '自托管', '应用市场'],
    keywordsEn: ['Humite', 'Open-Source Product', 'fnOS NAS', 'Self-Hosted', 'App Center'],
    category: '生态实践',
    categoryEn: 'Ecosystem Integration',
    status: 'published',
    cover: '/visuals/cases/humite-fnos-launch/cover.webp',
    body: `![Humite 首次发布至飞牛 NAS（fnOS）应用市场](/visuals/cases/humite-fnos-launch/cover-banner.webp)

宏翔商道-Elexvx 研发的开源自托管家庭数字藏书阁与三维书楼系统 Humite（书林）正式首次上架飞牛私有云（fnOS）应用市场。这也是 Humite 开源发布以来首次以应用商店原生分发形态登陆国产 NAS 生态，让更多家庭与个人用户无需手动配置命令行环境，即可在私有云上搭建属于自己的长期数字书房。

## 从容器编排到飞牛应用中心

对于许多家庭与个人用户而言，NAS 中往往长期沉淀了大量 EPUB 电子书与 PDF 文献资料，但文件分散在多层目录中，既缺乏统一的学科编目与封面展示，也难以满足多位家庭成员共同使用、各自保留阅读记录的需求。

此前，Humite 主要面向具备容器运维经验的开发者与自托管玩家，通过源码仓库与 Docker Compose 方式部署运行。此次登陆飞牛 NAS（fnOS）应用市场后，系统将 API 服务、异步入库 Worker、持久化数据库与内嵌三维场景资源整合进面向应用中心的标准分发包中，大幅降低了普通用户从下载、配置到进入阅读的门槛。

## 核心能力与面向 NAS 的设计

围绕「让好书相聚，让阅读归于自己」的产品理念，Humite 在设计之初即聚焦家庭 NAS 长期自托管场景，具备以下核心能力：

- **受控 NAS 书库纳管**：支持本地挂载书库目录扫描与流式上传，原生兼容 EPUB 与 PDF，集成 Thema 1.6 学科分类、SHA-256 文件去重校验与 2:3 封面规范裁切；所有写操作支持指纹预览与回滚保护，避免静默改写 NAS 原始藏书。
- **「观文藏阁」三维明式书楼**：基于 Three.js 打造二层明式木构虚拟书楼，将 NAS 中的真实馆藏按学科 1:1 映射上架，支持第一人称步行漫游、书架定位、四时晨昏天色切换与每日读书签抽取。
- **双引擎纸感阅读与文钞馆**：分别集成 epub.js 与 PDF.js 阅读器，支持自定义中文字体排版、阅读位置持久化、多色划线批注与独立笔记；内置网页文章剪藏「文钞馆」与全馆知识图谱网络，便于沉淀长期阅读脉络。
- **全家共享藏书，个人隐私隔离**：提供主人、管理员与成员三级权限体系，全家人可共览同一套典藏书目，而每个人的阅读进度、书签、划线与笔记均在数据库查询层按账号严格隔离，并配备支持 TOTP 二次验证的加密秘阁空间。

## 安装使用与开源共建

飞牛私有云（fnOS）用户现在可直接打开系统内置的应用市场，搜索并安装 Humite，在配置界面挂载本地书库目录后，即可通过浏览器访问完整书库后台、双引擎阅读器与「观文藏阁」三维空间。

作为开源项目，Humite 将持续围绕文档解析、阅读器体验与更多 NAS 平台适配迭代演进。欢迎社区用户与开发者前往项目仓库交流反馈、提交建议或参与共建。

[了解 Humite 产品详情与技术架构](/products/humite/)

[访问 Humite（Silvae）GitHub 开源仓库](https://github.com/johntao2004/Silvae)

[浏览飞牛私有云（fnOS）官网](https://www.fnnas.com/)`,
    bodyEn: `![Humite launches on the fnOS NAS App Center for the first time](/visuals/cases/humite-fnos-launch/cover-banner.webp)

Humite, the open-source, self-hosted family digital library and 3D pavilion developed by Hongxiang Shangdao-Elexvx, has officially launched for the first time on the fnOS NAS App Center. This marks Humite’s first native app-center distribution in a domestic NAS ecosystem since its open-source release, enabling households and individual readers to set up a long-term private digital study without manual command-line configuration.

## From Container Orchestration to the fnOS App Center

For many households and individuals, a NAS quietly accumulates large collections of EPUB e-books and PDF documents over time—often scattered across nested folders without unified subject cataloging, cover organization, or isolated reading records for different family members.

Previously, Humite primarily served developers and self-hosting enthusiasts experienced with containers via source builds and Docker Compose. By packaging the API server, asynchronous ingestion worker, persistent database, and embedded 3D pavilion assets into a standard package for the fnOS App Center, everyday NAS users can move from installation and storage mounting straight into reading with minimal setup friction.

## Core Capabilities Built for NAS Self-Hosting

Guided by the principle of bringing books together while keeping reading personal, Humite was engineered from day one for long-term NAS self-hosting with the following core capabilities:

- **Controlled NAS Archive Ingestion**: Supports scanning mounted NAS directories and streaming uploads with native EPUB and PDF compatibility, Thema 1.6 subject classification, SHA-256 deduplication, and standardized 2:3 cover cropping. Write operations preview fingerprints with rollback protection so original NAS files are never silently altered.
- **Guanwen Library 3D Ming Pavilion**: Powered by Three.js, this two-story Ming-style timber virtual pavilion maps real NAS holdings 1:1 onto shelves by subject, supporting first-person walking tours, shelf navigation, seasonal day-night atmosphere presets, and daily reading fortune cards.
- **Dual-Engine Reader & Article Clippings**: Integrates epub.js and PDF.js for reflowable and fixed-layout reading with custom Chinese typography, persistent progress, multi-color highlights, and independent notes, paired with offline web article clipping and a library-wide knowledge graph.
- **Shared Household Catalog, Private Per-Account Isolation**: Provides three-tier Owner, Admin, and Member permissions so families share one curated catalog while isolating reading progress, bookmarks, highlights, and notes per account at the query layer, complemented by an encrypted Vault protected with TOTP 2FA.

## Installation & Open-Source Collaboration

fnOS users can now open the built-in App Center, search for and install Humite, mount their local book directory during setup, and immediately access the full library workspace, dual-engine reader, and 3D Guanwen Library through the browser.

As an open-source project, Humite will continue evolving its document parsing, reading experience, and broader NAS platform support. Community members and developers are welcome to visit the repository to share feedback, report issues, or contribute.

[Explore Humite’s features and architecture](/products/humite/)

[Visit the Humite (Silvae) GitHub repository](https://github.com/johntao2004/Silvae)

[Visit the official fnOS website](https://www.fnnas.com/)`,
  },
];

export const publishedCaseStudies = caseStudies.filter((item) => item.status === 'published');
