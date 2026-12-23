import { supabase } from "@/lib/supabase";

/**
 * @table survey_questions
 * @rls anon: SELECT only (is_active = true AND is_deleted = false); authenticated: ALL
 * @write authenticated: INSERT, UPDATE, DELETE
 * @grant anon: SELECT; authenticated: SELECT, INSERT, UPDATE, DELETE
 */
export type SurveyQuestionType = "choice" | "text";

export interface SurveyQuestion {
  /** 题目ID / Question ID @format uuid */
  id: string;
  /** 题目内容 / Question Text */
  question_text: string;
  /** 题目类型 / Question Type */
  question_type: SurveyQuestionType;
  /** 选项列表 / Options（逗号分隔） */
  options: string;
  /** 帮助提示 / Help Text */
  help_text: string | null;
  /** 排序权重 / Sort Order */
  sort_order: number;
  /** 是否启用 / Is Active */
  is_active: boolean;
  /** 软删除 / Is Deleted */
  is_deleted: boolean;
  /** 创建时间 / Created At @format date-time */
  created_at: string;
  /** 更新时间 / Updated At @format date-time */
  updated_at: string;
}

export interface SurveyQuestionInput {
  question_text: string;
  question_type: SurveyQuestionType;
  options?: string;
  help_text?: string | null;
  sort_order?: number;
  is_active?: boolean;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 读取启用中的问卷题目，按 sort_order 升序（匿名可读） */
export async function getActiveSurveyQuestions(): Promise<SurveyQuestion[]> {
  const { data, error } = await supabase
    .from("survey_questions")
    .select("*")
    .eq("is_active", true)
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as SurveyQuestion[];
}

export async function getAllSurveyQuestions(): Promise<SurveyQuestion[]> {
  const { data, error } = await supabase
    .from("survey_questions")
    .select("*")
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as SurveyQuestion[];
}

export async function getSurveyQuestionById(id: string): Promise<SurveyQuestion | null> {
  if (!UUID_RE.test(id)) throw new Error("Invalid survey question id");
  const { data, error } = await supabase
    .from("survey_questions")
    .select("*")
    .eq("id", id)
    .eq("is_deleted", false)
    .maybeSingle();
  if (error) throw error;
  return (data as SurveyQuestion | null) ?? null;
}

export async function createSurveyQuestion(input: SurveyQuestionInput): Promise<SurveyQuestion> {
  const { data, error } = await supabase
    .from("survey_questions")
    .insert(input)
    .select("*")
    .single();
  if (error) throw error;
  return data as SurveyQuestion;
}

export async function updateSurveyQuestion(
  id: string,
  input: Partial<SurveyQuestionInput>,
): Promise<SurveyQuestion> {
  if (!UUID_RE.test(id)) throw new Error("Invalid survey question id");
  const { data, error } = await supabase
    .from("survey_questions")
    .update(input)
    .eq("id", id)
    .eq("is_deleted", false)
    .select("*")
    .single();
  if (error) throw error;
  return data as SurveyQuestion;
}

export async function deleteSurveyQuestion(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("Invalid survey question id");
  const { error } = await supabase
    .from("survey_questions")
    .update({ is_deleted: true })
    .eq("id", id)
    .eq("is_deleted", false);
  if (error) throw error;
}