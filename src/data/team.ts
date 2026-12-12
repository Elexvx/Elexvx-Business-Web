export type TeamGroup = 'executive' | 'partners';

interface Leader {
  id: string;
  group: TeamGroup;
  name: string;
  position: string;
  image: string;
  bio: string;
  sections?: { title: string; paragraphs: string[]; list?: boolean }[];
}

export type ServiceProvider = {
  id: string;
  href?: string;
  zh: { company: string; service: string };
  en: { company: string; service: string };
};

export const serviceProviders: ReadonlyArray<ServiceProvider> = [
  {
    id: 'jiangsu-jishu',
    zh: { company: '江苏集数财务管理咨询有限公司', service: '代理记账服务' },
    en: { company: 'Jiangsu Jishu Financial Management Consulting Co., Ltd.', service: 'Bookkeeping services' },
  },
  {
    id: 'qingao-modular-space',
    zh: { company: '南京市建邺区双闸街道青奥模数空间', service: '创业园区' },
    en: { company: 'Qingao Modular Space, Shuangzha Subdistrict, Jianye District, Nanjing', service: 'Startup park' },
  },
  {
    id: 'linxi-zhijue',
    href: 'https://linxizhijue.com/',
    zh: { company: '南京林汐智觉科技有限公司', service: 'AI智能视觉与数字化服务' },
    en: { company: 'Nanjing Linxi Zhijue Technology Co., Ltd.', service: 'AI vision and digital services' },
  },
  {
    id: 'fangsheng-yunji',
    zh: { company: '南京方升允济科技有限公司', service: '新媒体服务' },
    en: { company: 'Nanjing Fangsheng Yunji Technology Co., Ltd.', service: 'New media services' },
  },
  {
    id: 'tongu-jiyu',
    href: 'https://www.tongujiyu.cn/',
    zh: { company: '桐谷霁屿（南京）科技发展有限公司', service: '软件开发与游戏娱乐' },
    en: {
      company: 'Tongu Jiyu (Nanjing) Technology Development Co., Ltd.',
      service: 'Software development and gaming entertainment',
    },
  },
  {
    id: 'tongu-jiyu-jurong',
    href: 'https://www.tongujiyu.cn/',
    zh: { company: '桐谷霁屿（句容）数字科技有限公司', service: '数字科技创新发展' },
    en: {
      company: 'Tongu Jiyu (Jurong) Digital Technology Co., Ltd.',
      service: 'Digital technology innovation and development',
    },
  },
];

export const leadersData: Record<string, Leader> = {
  taojincheng: {
    id: 'taojincheng',
    group: 'executive',
    name: '陶锦程',
    position: '总经理、支部书记',
    image: '/team/taojincheng-cutout.png',
    bio: '陶锦程，男，2004年1月生，汉族，江苏南京人，2020年10月加入中国共青团，2023年参加工作。现任美国 Elexvx Capital Inc 投资人、宏翔商道（南京）科技发展有限公司总经理、支部书记。为中国人工智能协会会员、长江经济技术协会会员。\n\n长期深度参与高校与青年创业生态，担任中央民族大学创新创业导师、青岛大学创新创业导师、沈阳市人社局创新创业导师、南京市建邺区韶华工坊大学生创业园创新创业导师、琴澳青年创新创业发展协会琴澳青年创业导师、山东现代创新发展促进中心第三批创新发展专家库入库专家，并被评为全国应用型人才培养工程管理办公室、高校毕业生就业协会校企合作委员会产业教授，兼任白城大学生双创园创新创业导师、华创创业导师、江苏联合职业技术学院南京工程分院创新创业导师、全国大学生智能应用开发大赛组织委员会副主任、全国大学生创新创业实践大赛组委会副主席、梧桐商会青年工作委员会副主席。\n\n受聘2026年“华创之星”全国创新创业大赛初赛评委，2026年阿里魔搭社区智汇金陵·AI开源人才峰会暨 AI Hackathon Tour 2026 高校联赛决赛评委，AdventureX 黑客松2026决赛评委。2026年南京中医药大学文矩学术项目组指导教师。',
    sections: [
      {
        title: '投资经历',
        list: true,
        paragraphs: [
          '2026年6月投资设立江苏函九科技有限公司，全国大学生智能应用开发大赛主办单位。',
          '2025年11月投资孵化“桃李乡音——乡村创新型教育学习平台”，成立桐谷霁屿（南京）科技发展有限公司。',
          '2025年12月以自有资金收购“林零林电竞游戏俱乐部”，成立南京林汐智觉科技有限公司，投资完成后将持有该公司10%的股权，并进一步完善项目治理结构与投后管理体系。已于2026年6月作不良资产剥离。',
          '2026年2月以自有资金对南京方升允济科技有限公司进行股权投资。投资完成后，本公司将持有标的公司10%股权。拟从事摄影、信息技术服务等相关业务。',
          '2024年12月投资900万元设立江苏宏翔商道劳务服务有限公司，为政府招标库入库企业，从事演唱会安保服务。',
          '2024年11月创立宏翔商道（南京）科技发展有限公司，主营大语言模型算法设计、调优、训练，软件设计、软件开发、云基础设施开发。',
        ],
      },
      {
        title: '科研能力',
        paragraphs: [
          '2024年为江苏联合职业技术学院南京工程分院 AIGC 技能应用比赛命题人。持有中国信息安全测评中心国家信息安全水平证书（一级）（编号：CNITSEC2021NISPⅠ05014）、国家信息安全水平证书（二级）（编号：CNITSEC2025NISP II 03418）、阿里巴巴认证初级数字化会计师证书（编号：CDA0049622082910007）、阿里云 Apsara Clouder 专项技能认定（编号：CLDC15230501291544）、ATA 网络管理局域网管理（linux）高级（编号：2432063010803300169）。江苏省2024年第一届人工智能未来应用大赛一等奖（第二位）。在校曾作为产品经理带领团队为学校编写科研管理系统。',
          '知乎，五级博主，发表关于创业、企业管理、信息技术、法律相关文章81篇；CSDN，6年码龄，总访问量154,267，代码片获得2,286次分享，获得207次点赞，获得637次收藏；在校组织、编写、发表创赛指南教程，被学校内部指定为指导材料。',
          '2023年6月19日发表起重设备智能监测预警集成系统（苏作登字-2023-A-00142580）；2023年10月6日发表生成型人工智能在绘本创作中的应用：文本与图像的融合技术探究（苏作登字-2023-A-00242935）；2024年4月10日发表智升科技起重设备智能监测预警服务的实践者（苏作登字-2024-A-00085962）。',
          '2022年12月30日起重设备智能一体化监控系统 V1.0（软著登字第10586386号）；2023年6月29日服务器资源在线管理系统 v1.0（软著登字第11342228号）；2026年3月27日起重机械工业物联网预警运维平台（2026SR0501747）。',
          '2026年1月26日提交编号为2026200816889的一种港口起重设备磁吸传感器固定装置实用新型专利。',
        ],
      },
      {
        title: '社会兼职',
        list: true,
        paragraphs: [
          '2024年3月18日至今于句容市宝华镇奥瑞芯商贸中心任经理。',
          '2025年12月19日至2025年12月31日于江苏宏翔商道劳务服务有限公司任监事。',
          '2026年4月至今于海南词元人工智能科技中心任主任。',
        ],
      },
    ],
  },
  mengxiaohua: {
    id: 'mengxiaohua',
    group: 'executive',
    name: '孟小华',
    position: '首席财务官、董事',
    image: '/team/mengxiaohua-cutout.png',
    bio: '孟小华，女，1976年10月生，汉族，江苏南京人，1995年10月参加工作。\n\n孟小华女士拥有丰富的财务管理经验，担任首席财务官和副经理职务。她负责公司的财务规划、成本控制和风险管理，为公司的稳健发展提供了坚实的财务保障。',
  },
  gongkairui: {
    id: 'gongkairui',
    group: 'partners',
    name: '龚凯瑞',
    position: '加速资本合伙人兼副总裁',
    image: '/team/gongkairui-cutout.png',
    bio: '龚凯瑞，现任加速资本合伙人兼副总裁，依托Accel Capital全球风投资源，统筹国内股权投资、投后孵化、产业资源链接与募资落地，主导搭建本土化早期投资体系与投孵一体化机制。作为核心业务负责人参与公司2025年10月OTC挂牌（ACEL）前标的梳理、投资组合搭建与国内资产打包规划。深耕硬科技、数字服务、生物科技、消费产业等早期投资，累计主导项目涉及融资规模超亿元，代表项目包括汽震商城、官禾科技、沐禾晨商管、种润数字、春鉴生物科技等，擅长尽调、投后赋能与海内外科创资源对接。',
  },
  shihaoyu: {
    id: 'shihaoyu',
    group: 'partners',
    name: '施浩宇',
    position: '桐谷霁屿执行董事',
    image: '/team/shihaoyu-cutout.png',
    bio: '施浩宇，男，2007年4月生，汉族，江苏淮安人。现任桐谷霁屿（南京）科技发展有限公司执行董事。\n\n在人工智能与大模型安全治理领域拥有深厚造诣与前瞻性布局，曾作为核心架构师自主研发并开源了基于 PTDCoreBase 高性能内核的 AI 安全防御基础设施；该系统创新性地融合了启发式检测算法与动态对抗策略，有效解决了大语言模型在开放网络环境下面临的提示词注入与逻辑越狱难题。\n\n相关技术成果不仅定义了新一代智能体（Agent）交互的安全合规标准，更作为核心安全组件深度集成于知名的 AstrBot (https://astrbot.app/) 生态体系中，在开源社区获得了广泛关注并经受了大规模用户场景的落地验证。\n\n不仅具备构建高可用、高并发技术底座的实战能力，更擅长打造追求卓越的工程师文化，致力于通过构建具备“防御深度”与“商业弹性”的技术体系，为企业在 AI 时代的持续创新与市场突围构建坚实的护城河。',
  },
  songhaosheng: {
    id: 'songhaosheng',
    group: 'partners',
    name: '宋昊晟',
    position: '林汐智觉执行董事',
    image: '/team/songhaosheng-cutout.png',
    bio: '宋昊晟，现任南京林汐智觉科技有限公司执行董事、加速资本（江苏）有限公司投资经理，长期从事应用研发、科技成果转化与早期科技项目投资工作，兼具技术研发、产品管理与资本运作的复合背景。主导研发的两款应用已通过华为应用市场正式发布，累计用户数千名。依托加速资本（江苏）有限公司平台，工作聚焦于早期科技型企业的项目筛选、尽职调查与投资决策。已取得国家技术转移初级技术经纪人资格，先后入选国家科技专家库投资专家、上海市科技管理信息系统科技专家及全国大学生创新创业实践大赛专家库专家，持续参与科技项目的评审与论证工作。2023年自陆军退役后，转入技术研发与创业领域。现持有华为开发者高级认证（HarmonyOS 应用开发者）与 ATA Linux 中级职业技能认证，多项作品著作权及计算机软件著作权在册。2026年受邀出席华为 HDD 开发者活动，并担任杭州 AdventureX 黑客松评委。\n\n现面向 AI 应用、开发者工具及科技成果转化领域的机构与企业，开放项目合作、投资对接与评审邀约。',
  },
  qiuziye: {
    id: 'qiuziye',
    group: 'executive',
    name: '邱子枼',
    position: '研发部负责人',
    image: '/team/qiuziye-likeness-cutout.png',
    bio: '邱子枼现任 Elexvx “执衡”项目负责人，负责公司“执衡”企业智能体可信执行项目的组织与推进，统筹阶段目标、任务分工、资源协调和进度复核，衔接研究、产品与技术成员的协作。\n\n执衡面向高风险企业智能体，研究多工具调用中的字段级数据血缘、语义授权与可验证执行，首个验证场景为通信网络运维中的配置变更。项目旨在建立数据来源、证据、结论、执行动作与外部结果之间的关联，让关键操作有据可查、权限可核验、结果可追踪。\n\n在项目推进中，邱子枼负责将研究目标拆解为阶段任务，组织需求梳理与跨专业沟通，协调文献调研、原型设计、测试反馈和材料编写。围绕项目拟研究的带证工具调用、影子执行、人工审批与统一审计等机制，配合技术成员整理验证需求、跟进问题处理，并保留阶段评审与交付记录。\n\n邱子枼就读于西南石油大学俄语专业，已通过英语四级（CET-4），具备外文资料查阅、文档整理与团队沟通能力。持续学习 AI 与基础开发知识，可协助开展页面原型、基础调试和接口测试，将资料分析与组织协调能力用于公司创新项目的研究支持和实施推进。',
  },
  liwenhuai: {
    id: 'liwenhuai',
    group: 'executive',
    name: '李文淮',
    position: '医学大模型训练专家',
    image: '/team/liwenhuai-cutout.png',
    bio: '李文淮，2004年10月26日生，甘肃白银人，南京中医药大学中医康复学专业。积累跨领域创新创业、学术项目运营、大型活动组织经验，深度掌握中医药领域行业规则与全链路项目落地逻辑，可精准研判行业发展趋势，为项目方向把控提供专业支撑。\n\n主导多项校级及以上竞赛、科研、创业项目，具备扎实的科研攻坚能力，可高效完成跨部门资源协调与团队统筹管理，过往主导项目均按节点达成预期落地目标，形成可复用的项目推进经验。\n\n兼具中医药专业素养与商业运营思维，可独立完成中医药+科技交叉领域的项目方案策划、全流程运营管控与落地执行，可快速适配交叉领域复合型岗位需求，为项目落地提供全链条支撑。',
  },
};

export const teamMembers = Object.values(leadersData);
