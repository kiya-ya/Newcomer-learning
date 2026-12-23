export interface SiteInfo {
  brand: string;
  tagline: string;
  description: string;
  contactNote: string;
  serviceHours: string;
  responseNote: string;
}

export interface PolicySection {
  id: string;
  title: string;
  summary: string;
  paragraphs: string[];
  points: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const siteInfo: SiteInfo = {
  brand: "点点开黑",
  tagline: "先了解，再一起开黑",
  description:
    "点点开黑新人学习中心：用短视频课程和清楚的说明，帮助你了解平台与合作方式，再决定是否填写入职申请。",
  contactNote: "官方客服与社群入口以点点开黑 App 内公布为准。",
  serviceHours: "以官方客服公告为准",
  responseNote: "入职申请按提交顺序查看，请保持联系方式畅通。",
};

const policyUpdatedAt = "2026 年 12 月";

export const siteContact = siteInfo;

const policySections: PolicySection[] = [
  {
    id: "company",
    title: "公司简介",
    summary: "我们是做什么的，以及这个学习中心能帮你了解什么",
    paragraphs: [
      "点点开黑面向游戏玩家，围绕开黑组队、陪练服务与玩家社区提供支持。我们希望用清晰的规则和稳定的服务，让每一次组队都更轻松。",
      "这个学习中心面向刚接触点点开黑的新用户。你可以先看课程、读政策，再决定是否继续了解或填写入职申请。",
    ],
    points: [
      "专注游戏开黑与玩家服务场景",
      "以真实、尊重、守约为基本要求",
      "重要规则统一通过官方渠道发布",
    ],
  },
  {
    id: "account",
    title: "内容与账号安全",
    summary: "账号、验证码与发布内容的安全要求",
    paragraphs: [
      "账号和验证码只属于你本人。不要共享账号、验证码或支付信息；发现异常登录、内容被篡改等情况，应立即修改密码并通过官方渠道反馈。",
      "发布内容前，请确认信息来源真实、表达合规，不传播未经核实的消息，不使用侵犯他人权益的素材。",
    ],
    points: [
      "不向任何人透露验证码",
      "发布内容前确认真实与合规",
      "不传播未经核实的信息",
      "停止合作时按流程交接账号",
    ],
  },
  {
    id: "cooperation",
    title: "合作与结算",
    summary: "合作方式与费用相关的注意事项",
    paragraphs: [
      "合作方式、结算周期与考核标准以双方确认的正式协议和官方通知为准。任何要求向个人账户转账、收取押金或承诺固定收益的说法，都需要谨慎核实。",
      "如果对费用、结算或合作条款有疑问，请先通过官方渠道确认，不要依据非官方截图或口头承诺做决定。",
    ],
    points: [
      "以正式协议与官方通知为准",
      "不通过非官方渠道收款或转账",
      "对异常要求先核实再处理",
      "有问题及时向官方反馈",
    ],
  },
  {
    id: "support",
    title: "支持与反馈",
    summary: "遇到问题时可以怎么做",
    paragraphs: [
      "如果你在学习、入职申请或服务过程中遇到问题，可以先查看常见问题；仍未解决时，请通过点点开黑 App 内的官方客服或你所在社群的官方管理员反馈。",
      "反馈时尽量说明课程名称、问题发生时间和联系方式，便于工作人员定位与回复。",
    ],
    points: [
      "课程问题：记录课程名称与时间点",
      "入职申请问题：保留提交编号与联系方式",
      "账号安全：第一时间修改密码",
      "其他建议：通过官方渠道提交",
    ],
  },
];

const faqs: FaqItem[] = [
  {
    id: "f1",
    question: "课程需要付费吗？",
    answer: "学习中心的课程免费开放，不需要购买或开通会员。",
  },
  {
    id: "f2",
    question: "看课程需要注册登录吗？",
    answer: "不需要。你可以直接浏览课程和观看视频，填写入职申请也不需要注册账号。",
  },
  {
    id: "f3",
    question: "入职申请收集的信息用来做什么？",
    answer:
      "入职申请信息仅用于了解你的基本情况和入职意愿，方便工作人员与你沟通。我们不会将其用于无关用途。",
  },
  {
    id: "f4",
    question: "提交入职申请就代表可以加入吗？",
    answer:
      "不是。入职申请只是表达入职意愿的入口，后续还需要双方进一步沟通，具体以工作人员确认为准。",
  },
  {
    id: "f5",
    question: "视频无法播放怎么办？",
    answer:
      "可以先检查网络并刷新页面，或更换浏览器再试。如果仍然无法播放，请通过官方渠道反馈课程名称与问题时间。",
  },
  {
    id: "f6",
    question: "政策内容以哪个版本为准？",
    answer:
      "页面内容为面向新用户的政策概览，具体条款以公司正式发布的制度文件和双方确认的协议为准。",
  },
];

export const policySectionList = policySections;

export const faqList = faqs;

export const gameExperienceOptions = ["无", "1 年以内", "1–3 年", "3 年以上"];

export const interestOptions = ["游戏陪练", "内容运营", "用户服务", "主播", "其他"];

export const availabilityOptions = ["全职", "兼职", "周末", "待定"];

export const willingnessOptions = ["愿意", "考虑中", "暂不愿意"] as const;

export async function getSiteInfo(): Promise<SiteInfo> {
  return siteInfo;
}

export async function getPolicySections(): Promise<PolicySection[]> {
  return policySections;
}

export async function getFaqs(): Promise<FaqItem[]> {
  return faqs;
}

export const policyVersion = policyUpdatedAt;