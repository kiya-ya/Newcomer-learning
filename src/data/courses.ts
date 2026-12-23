import { supabase } from "@/lib/supabase";

/**
 * @table courses
 * @rls anon: SELECT WHERE is_published = true AND is_deleted = false; authenticated: ALL
 * @write authenticated
 * @grant anon: SELECT; authenticated: SELECT, INSERT, UPDATE, DELETE
 */
export interface Course {
  /** 课程ID / Course ID @format uuid */
  id: string;
  /** 课程标题 / Title */
  title: string;
  /** 课程标识 / Slug */
  slug: string;
  /** 分类ID / Category ID @format uuid */
  category_id: string | null;
  /** 课程摘要 / Summary */
  summary: string;
  /** 课程详情 / Description */
  description: string | null;
  /** 课程要点 / Key Points（逗号分隔的文本列表） */
  key_points: string;
  /** 适合人群 / Suitable For */
  suitable_for: string | null;
  /** 封面图 / Cover URL @format image */
  cover_url: string | null;
  /** 视频地址 / Video URL @format video */
  video_url: string | null;
  /** 课程时长 / Duration @format duration */
  duration: string | null;
  /** 讲师 / Instructor */
  instructor: string | null;
  /** 排序 / Sort Order */
  sort_order: number;
  /** 是否上架 / Is Published */
  is_published: boolean;
  /** 软删除 / Is Deleted */
  is_deleted: boolean;
  /** 创建时间 / Created At @format date-time */
  created_at: string;
  /** 更新时间 / Updated At @format date-time */
  updated_at: string;
}

export interface CourseInput {
  title: string;
  slug: string;
  category_id?: string | null;
  summary: string;
  description?: string | null;
  key_points?: string;
  suitable_for?: string | null;
  cover_url?: string | null;
  video_url?: string | null;
  duration?: string | null;
  instructor?: string | null;
  sort_order?: number;
  is_published?: boolean;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 将逗号分隔的文本拆成数组，便于前端渲染要点列表 */
export function splitCommaList(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

/** 前台读取已上架课程（可按分类过滤） */
export async function getPublishedCourses(categoryId?: string): Promise<Course[]> {
  let query = supabase
    .from("courses")
    .select("*")
    .eq("is_published", true)
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });
  if (categoryId) {
    if (!UUID_RE.test(categoryId)) throw new Error("Invalid category id");
    query = query.eq("category_id", categoryId);
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Course[];
}

/** 后台读取全部课程 */
export async function getCourses(): Promise<Course[]> {
  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Course[];
}

export async function getCourseBySlug(slug: string): Promise<Course | null> {
  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .eq("is_deleted", false)
    .maybeSingle();
  if (error) throw error;
  return (data as Course) ?? null;
}

export async function getCourseById(id: string): Promise<Course | null> {
  if (!UUID_RE.test(id)) throw new Error("Invalid course id");
  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("id", id)
    .eq("is_deleted", false)
    .maybeSingle();
  if (error) throw error;
  return (data as Course) ?? null;
}

export async function createCourse(input: CourseInput): Promise<Course> {
  const { data, error } = await supabase
    .from("courses")
    .insert(input)
    .select("*")
    .single();
  if (error) throw error;
  return data as Course;
}

export async function updateCourse(id: string, input: Partial<CourseInput>): Promise<Course> {
  if (!UUID_RE.test(id)) throw new Error("Invalid course id");
  const { data, error } = await supabase
    .from("courses")
    .update(input)
    .eq("id", id)
    .eq("is_deleted", false)
    .select("*")
    .single();
  if (error) throw error;
  return data as Course;
}

export async function deleteCourse(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("Invalid course id");
  const { error } = await supabase
    .from("courses")
    .update({ is_deleted: true })
    .eq("id", id)
    .eq("is_deleted", false);
  if (error) throw error;
}