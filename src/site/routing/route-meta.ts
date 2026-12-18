import type { ArticleSection } from '../../data/article-categories';
import { translateEnglish } from '../translation';

export type RouteMeta = {
  title: string;
  description: string;
  titleEn?: string;
  descriptionEn?: string;
  image?: string;
  robots?: 'index,follow' | 'noindex,nofollow';
  openGraphType?: 'website' | 'article';
  publishedAt?: string;
  updatedAt?: string;
  author?: string;
};

export type ArticleMetaSource = {
  title: string;
  titleEn?: string;
  excerpt: string;
  excerptEn?: string;
  body?: string;
  cover?: string;
  publishedAt: string;
  updatedAt?: string;
  author: string;
};

const plainBodyText = (body: string) =>
  body
    .replace(/!\[[^\]]*\]\([^)]*\)/gu, ' ')
    .replace(/^#{1,6}\s+.*$/gmu, ' ')
    .replace(/^>\s?/gmu, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/gu, '$1')
    .replace(/[*_`~]+/gu, '')
    .replace(/\s+/gu, ' ')
    .trim();

export const buildArticleDescription = (excerpt: string, body: string, minimumLength = 115): string => {
  const base = excerpt.trim();
  if (base.length >= minimumLength) return base;
  const sentences = plainBodyText(body)
    .split(/(?<=[。！？])/u)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length >= 8 && !base.includes(sentence));
  let combined = base;
  for (const sentence of sentences) {
    if (combined.length >= minimumLength) break;
    combined =
      combined.endsWith('。') || combined.endsWith('！') || combined.endsWith('？')
        ? `${combined}${sentence}`
        : `${combined}。${sentence}`;
  }
  return combined;
};

export const latestContentDate = (items: ReadonlyArray<{ publishedAt: string; updatedAt?: string }>) =>
  items
    .map((item) => item.updatedAt || item.publishedAt)
    .sort()
    .at(-1);

export const articleMeta = (item: ArticleMetaSource): RouteMeta => ({
  title: item.title,
  ...(item.titleEn ? { titleEn: item.titleEn } : {}),
  description: item.body ? buildArticleDescription(item.excerpt, item.body) : item.excerpt,
  descriptionEn: item.excerptEn ?? translateEnglish(item.excerpt),
  image: item.cover,
  openGraphType: 'article',
  publishedAt: item.publishedAt,
  ...(item.updatedAt ? { updatedAt: item.updatedAt } : {}),
  author: item.author,
});

export const CATEGORY_META_DESCRIPTIONS: Record<
  Exclude<ArticleSection, 'news'>,
  Record<string, Record<'zh-CN' | 'en', string>>
> = {
  research: {
    'chip-architecture': {
      'zh-CN':
        '汇总 Elexvx Research 在芯片架构与多芯粒互连方向的研究文章，聚焦面向 MoE 推理的 Chiplet 专家复用（CoMoE-Chip）与内存中心化架构演进等系统技术分析。',
      en: 'Research papers from Elexvx Research on chiplet architectures and interconnects, including CoMoE-Chip expert reuse for MoE inference and memory-centric system scaling.',
    },
    'inference-systems': {
      'zh-CN':
        '汇总 Elexvx Research 在大模型推理系统方向的研究文章，涵盖连续潜空间测试时推理的雅可比谱熵控制（JSE-Exact/JSE-Lite）、面向原生稀疏注意力的语义分页与低秩状态重计算调度（SAP-CSR），以及混合专家大模型的双尺度亲和度预取与无辅助损失容量弹性路由（DSAP-CER）。',
      en: 'Research papers from Elexvx Research on LLM inference systems, covering Jacobian spectral entropy control (JSE-Exact/JSE-Lite), semantic-aware paging and low-rank state recomputation for native sparse attention (SAP-CSR), and dual-scale prefetching with auxiliary-loss-free elastic routing for MoE models (DSAP-CER).',
    },
    'quantization-compilation': {
      'zh-CN':
        '汇总 Elexvx Research 在模型量化与编译优化方向的研究文章，聚焦推测解码草稿模型超低位宽后训练量化的海森迹混合比特分配、离群激活抑制与接受率自适应校准机制（HT-MBQ+AdaptG）。',
      en: 'Research papers from Elexvx Research on quantization and compilation, covering Fisher-Hessian mixed-bit post-training quantization, outlier suppression, and adaptive acceptance calibration for speculative decoding draft models (HT-MBQ+AdaptG).',
    },
    'model-training-merging': {
      'zh-CN':
        '汇总 Elexvx Research 在大模型分布式微调与无训练模型融合方向的研究文章，涵盖异构联邦低秩适应的子空间正交对齐与陈旧度弹性聚合（SORA-Async）及多专家大模型的格拉斯曼流形奇异子空间对齐与费雪谱曲率加权融合（GSSA-SCW）。',
      en: 'Research papers from Elexvx Research on distributed fine-tuning and training-free model merging, covering subspace orthogonal alignment with staleness-resilient aggregation for federated LoRA (SORA-Async) and Grassmannian subspace alignment with spectral-curvature weighting (GSSA-SCW).',
    },
    'llm-safety': {
      'zh-CN':
        '汇总 Elexvx Research 在大模型安全与内容溯源方向的研究文章，涵盖面向检索增强生成协同知识投毒的谱图平滑度检测与影响函数子集净化防御（SGS-IGS），以及基于语义局部敏感哈希与球面高斯联结对偶传输的无损抗重述水印机制（SLDT-WM）。',
      en: 'Research papers from Elexvx Research on LLM safety and provenance, covering spectral graph smoothness detection and influence-function subset sanitization against RAG corpus poisoning (SGS-IGS), and distortion-free dual-transport watermarking with paraphrase-resilient detection (SLDT-WM).',
    },
  },
  activities: {
    'technical-exchange': {
      'zh-CN':
        '记录 Elexvx 参与的技术交流与教学实践现场，涵盖 2026 年南京市 AIGC 数字营销师资能力提升班课堂讲解、生成式工作流现场演示、教研团队多方研讨以及人工智能工具在教学与日常协作中的落地实践观察。',
      en: 'Event reports from Elexvx technical exchanges and classroom workshops, including the 2026 Nanjing AIGC digital marketing teacher development program.',
    },
    roadshows: {
      'zh-CN':
        '记录 Elexvx 参与的创业路演与项目评议活动，涵盖锦兮创见企业家精品路演中围绕学生资源运营、宠物文旅、AI 数字营销、跨境电商与健康管理五个创业项目的现场展示、财务剖析与专家点评问答全过程。',
      en: 'Recaps from Elexvx entrepreneurship roadshows and expert reviews, featuring project presentations across AI marketing, cross-border commerce, and digital platforms.',
    },
    'entrepreneur-exchanges': {
      'zh-CN':
        '汇集集米荟企业家交流、青奥模数空间分享会与南京本地企业家沙龙纪要，记录陶锦程、龚凯瑞等团队与创业代表围绕企业 IP 建设、创始人个人品牌、企业合规治理、产业协同与跨行业资源互补的深度对话与合作讨论。',
      en: 'Summaries of Jimihui and Qingao Moshu Space entrepreneur meetups featuring Tao Jincheng and Gong Kairui on brand identity, compliance, and cross-industry collaboration.',
    },
  },
};

export const NEWS_CATEGORY_META: Record<string, Record<'zh-CN' | 'en', string>> = {
  all: {
    'zh-CN':
      '集中发布宏翔商道-Elexvx 官方公司公告、历年对外股权投资与撤资退出信息披露、核心管理层人事任免与共青团组织公示、国家知识产权局商标代理机构备案信息、起重设备工业物联网研发纪实，以及江苏保安在线微信小程序报名与保安员证申领办事指南。',
    en: 'Official announcements, governance and investment disclosures, trademark registration milestones, R&D reports, and Jiangsu security officer exam guides from Hongxiang Shangdao-Elexvx.',
  },
  updates: {
    'zh-CN':
      '汇总宏翔商道（南京）科技发展有限公司历年发布的企业对外股权投资与退出公告、共青团支部书记任前公示、官网功能与业务站下线升级通知、国家商标代理机构备案消息，以及起重机械智能安全管理系统研发纪实等公司官方动态。',
    en: 'Official company updates from Hongxiang Shangdao covering equity investments, personnel notices, platform changes, trademark agency filing, and industrial safety R&D stories.',
  },
  guides: {
    'zh-CN':
      '系统整理江苏保安在线微信小程序个人注册、实名认证、在线缴费、考试报名与准考证查询实操指南，以及保安员证报考年龄与学历条件、江苏省报名所需材料清单、各地市考试收费标准、免试豁免规则与电子证照申领使用说明。',
    en: 'Step-by-step Jiangsu Security Online WeChat registration and security officer certificate guides covering eligibility, required documents, exam fees, and digital credentials.',
  },
};

export const TEAM_DESCRIPTIONS_EN: Record<string, string> = {
  taojincheng:
    'Tao Jincheng, General Manager and Party Branch Secretary of Hongxiang Shangdao (Nanjing) Technology Development, investor at Elexvx Capital Inc, and university entrepreneurship mentor.',
  mengxiaohua:
    'Meng Xiaohua, Chief Financial Officer and Director of Hongxiang Shangdao-Elexvx, leading corporate financial planning, cost control, and risk management since joining the workforce in 1995.',
  gongkairui:
    'Gong Kairui, Partner and Vice President at Accel Capital, overseeing domestic equity investments, post-investment incubation, and early-stage deals across hard tech, biotech, and consumer sectors.',
  shihaoyu:
    'Shi Haoyu, Executive Director of Tonggu Jiyu (Nanjing) Technology Development, specializing in LLM security governance, prompt-injection defense (PTDCoreBase), and open-source AstrBot tooling.',
  songhaosheng:
    'Song Haosheng, Executive Director of Nanjing Linxi Zhijue Technology and Investment Manager at Jiasu Capital, focused on HarmonyOS app development, technology transfer, and early-stage investments.',
  qiuziye:
    'Qiu Ziye, R&D Department Lead at Elexvx managing the Zhiheng trustworthy enterprise agent execution project, coordinating verifiable tool calls, field-level lineage, and cross-team delivery.',
  liwenhuai:
    'Li Wenhuai, Medical LLM Training Specialist at Elexvx, combining Traditional Chinese Medicine rehabilitation training from Nanjing University of Chinese Medicine with cross-disciplinary research and end-to-end TCM-tech project execution.',
};

export const DIRECTION_DESCRIPTIONS_EN: Record<string, string> = {
  'ai-data':
    'AI & Data Intelligence at Elexvx Research: exploring data collection and governance, model design and evaluation, and human-AI feedback loops that turn recorded data into actionable workflows.',
  'industrial-intelligence':
    'Industrial Intelligence & Safety at Elexvx Research: multi-sensor fusion, edge-cloud industrial protocols, and predictive risk maintenance for continuous monitoring of equipment and sites.',
  'llm-ai-safety':
    'LLM & AI Safety at Elexvx Research: studying safety boundaries, observability, evaluation benchmarks, and engineering infrastructure to keep large-model applications controllable and traceable.',
};

export const BUSINESS_DESCRIPTIONS: Record<string, Record<'zh-CN' | 'en', string>> = {
  'human-resources': {
    'zh-CN':
      '宏翔商道人力资源服务围绕成长型与中大型企业组织发展及用工需求，依法提供职业中介、持证劳务派遣经营许可服务、岗前背景核查、用工风险合规评估与人才发展平台支持，构建稳健且灵活的一站式企业人力协作生态。',
    en: 'Hongxiang Shangdao Human Resources provides licensed labor dispatch, career placement, background verification, and talent development platforms for compliant enterprise workforce operations.',
  },
  'intellectual-property': {
    'zh-CN':
      '宏翔商道已完成国家知识产权局正规商标代理机构备案，面向科技企业与技术研发团队提供涵盖软件著作权与作品登记、商标注册、实用新型与发明专利申请及品牌合规维权的全链路知识产权代理服务，将研发成果沉淀为可防御资产。',
    en: 'Hongxiang Shangdao is a registered trademark agency offering end-to-end copyright registration, trademark filing, patent prosecution, and brand protection services for enterprise IP assets.',
  },
  'supply-chain': {
    'zh-CN':
      '宏翔商道供应链服务聚焦企业级商贸流通与生产制造业务场景，打通原料寻源采购、精细化仓储调拨与多式联运物流履约全链路，通过数字化实时数据看板与交付风险预警机制，协助客户实现采购成本、履约时效与合规稳健的最优平衡。',
    en: 'Hongxiang Shangdao Supply Chain integrates procurement, warehousing, and logistics fulfillment with digital dashboards and risk alerts to balance cost, lead time, and operational compliance.',
  },
};
