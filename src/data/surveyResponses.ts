import { supabase } from "@/lib/supabase";

/**
 * @table survey_responses
 * @rls anon: INSERT only (consent = true AND name(UID) not blank AND wechat not blank); authenticated: SELECT, UPDATE, DELETE
 * @write anon: INSERT; authenticated: UPDATE, DELETE
 * @grant anon: INSERT; authenticated: SELECT, UPDATE, DELETE
 */
export type SurveyWillingness = "愿意" | "考虑中" | "暂不愿意";

/** 单条题目答案快照 */
export interface SurveyAnswer {
  /** 题目ID / Question ID（可为空，兼容自由填写） */
  question_id: string | null;
  /** 题目文字 / Question */
  question: string;
  /** 用户答案 / Answer */
  answer: string;
}

export interface SurveyResponse {
  /** 问卷ID / Response ID @format uuid */
  id: string;
  /** 点点开黑UID / DianDian UID */
  name: string;
  /** 联系电话 / Phone（已不再收集，保留兼容历史数据，可为空） */
  phone: string | null;
  /** 微信二维码图片地址 / WeChat QR code image URL（必填） */
  wechat: string;
  /** 所在城市 / City */
  city: string | null;
  /** 游戏经验 / Game Experience */
  game_experience: string | null;
  /** 意向方向 / Interest Areas（逗号分隔的文本列表） */
  interest_areas: string;
  /** 可投入时间 / Availability */
  availability: string | null;
  /** 加入意愿 / Willingness */
  willingness: SurveyWillingness;
  /** 留言 / Message */
  message: string | null;
  /** 同意提交 / Consent */
  consent: boolean;
  /** 来源 / Source */
  source: string;
  /** 答案快照 / Answers Snapshot */
  answers: string;
  /** 状态 / Status */
  status: string;
  /** 软删除 / Is Deleted */
  is_deleted: boolean;
  /** 创建时间 / Created At @format date-time */
  created_at: string;
  /** 更新时间 / Updated At @format date-time */
  updated_at: string;
}

export interface SurveyResponseInput {
  /** 点点开黑UID / DianDian UID */
  name: string;
  /** 联系电话 / Phone（已不再收集，保留兼容历史数据，可为空） */
  phone?: string | null;
  /** 微信二维码图片地址 / WeChat QR code image URL（必填） */
  wechat: string;
  city?: string | null;
  game_experience?: string | null;
  interest_areas?: string;
  availability?: string | null;
  willingness: SurveyWillingness;
  message?: string | null;
  consent: boolean;
  source?: string;
  reference?: string;
  answers?: SurveyAnswer[];
}

export interface SurveyReceiptInput {
  reference?: string;
  name: string;
  wechat: string;
  willingness: SurveyWillingness;
  message?: string | null;
  answers: SurveyAnswer[];
}

export interface SurveyResponseAdminUpdate {
  status?: string;
  is_deleted?: boolean;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 将逗号分隔的文本拆成数组 */
export function splitCommaList(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function formatSurveyReceipt(input: SurveyReceiptInput): string {
  const submittedAt = new Date().toLocaleString("zh-CN", {
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  const lines = [
    "点点开黑入职申请回执",
    `提交编号：${input.reference?.trim() || "未提供"}`,
    `提交时间：${submittedAt}`,
    "",
    `点点开黑UID：${input.name.trim() || "未填写"}`,
    `微信二维码：${input.wechat.trim() ? "已上传" : "未上传"}`,
    `加入意愿：${input.willingness}`,
    `补充说明：${input.message?.trim() || "无"}`,
    "",
    "资格确认",
    ...input.answers.map(
      (item, index) => `${index + 1}. ${item.question}\n答：${item.answer.trim() || "未填写"}`,
    ),
  ];
  return lines.join("\n");
}

/**
 * 匿名提交问卷。anon 仅有 INSERT 权限且没有 SELECT，
 * 因此不请求返回行（不带 select/RETURNING），避免权限错误。
 */
export async function createSurveyResponse(input: SurveyResponseInput): Promise<void> {
  const { answers, reference, ...rest } = input;
  const receipt = formatSurveyReceipt({
    reference,
    name: rest.name,
    wechat: rest.wechat,
    willingness: rest.willingness,
    message: rest.message,
    answers: answers ?? [],
  });
  const { error } = await supabase
    .from("survey_responses")
    .insert({ ...rest, answers: receipt });
  if (error) throw error;
}

/** 后台读取全部问卷提交（需登录） */
export async function getSurveyResponses(): Promise<SurveyResponse[]> {
  const { data, error } = await supabase
    .from("survey_responses")
    .select("*")
    .eq("is_deleted", false)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as SurveyResponse[];
}

export async function getSurveyResponseById(id: string): Promise<SurveyResponse | null> {
  if (!UUID_RE.test(id)) throw new Error("Invalid survey response id");
  const { data, error } = await supabase
    .from("survey_responses")
    .select("*")
    .eq("id", id)
    .eq("is_deleted", false)
    .maybeSingle();
  if (error) throw error;
  return (data as SurveyResponse | null) ?? null;
}

export async function updateSurveyResponse(
  id: string,
  input: SurveyResponseAdminUpdate,
): Promise<SurveyResponse> {
  if (!UUID_RE.test(id)) throw new Error("Invalid survey response id");
  const { data, error } = await supabase
    .from("survey_responses")
    .update(input)
    .eq("id", id)
    .eq("is_deleted", false)
    .select("*")
    .single();
  if (error) throw error;
  return data as SurveyResponse;
}

export async function deleteSurveyResponse(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("Invalid survey response id");
  const { error } = await supabase
    .from("survey_responses")
    .update({ is_deleted: true })
    .eq("id", id)
    .eq("is_deleted", false);
  if (error) throw error;
}