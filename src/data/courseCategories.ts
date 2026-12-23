import { supabase } from "@/lib/supabase";

/**
 * @table course_categories
 * @rls anon: SELECT WHERE is_deleted = false; authenticated: ALL
 * @write authenticated
 * @grant anon: SELECT; authenticated: SELECT, INSERT, UPDATE, DELETE
 */
export interface CourseCategory {
  /** 分类ID / Category ID @format uuid */
  id: string;
  /** 分类名称 / Name */
  name: string;
  /** 分类标识 / Slug */
  slug: string;
  /** 分类描述 / Description */
  description: string | null;
  /** 排序 / Sort Order */
  sort_order: number;
  /** 软删除 / Is Deleted */
  is_deleted: boolean;
  /** 创建时间 / Created At @format date-time */
  created_at: string;
  /** 更新时间 / Updated At @format date-time */
  updated_at: string;
}

export interface CourseCategoryInput {
  name: string;
  slug: string;
  description?: string | null;
  sort_order?: number;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getCourseCategories(): Promise<CourseCategory[]> {
  const { data, error } = await supabase
    .from("course_categories")
    .select("*")
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as CourseCategory[];
}

export async function getCourseCategoryById(id: string): Promise<CourseCategory | null> {
  if (!UUID_RE.test(id)) throw new Error("Invalid course category id");
  const { data, error } = await supabase
    .from("course_categories")
    .select("*")
    .eq("id", id)
    .eq("is_deleted", false)
    .maybeSingle();
  if (error) throw error;
  return (data as CourseCategory) ?? null;
}

export async function createCourseCategory(input: CourseCategoryInput): Promise<CourseCategory> {
  const { data, error } = await supabase
    .from("course_categories")
    .insert(input)
    .select("*")
    .single();
  if (error) throw error;
  return data as CourseCategory;
}

export async function updateCourseCategory(
  id: string,
  input: Partial<CourseCategoryInput>,
): Promise<CourseCategory> {
  if (!UUID_RE.test(id)) throw new Error("Invalid course category id");
  const { data, error } = await supabase
    .from("course_categories")
    .update(input)
    .eq("id", id)
    .eq("is_deleted", false)
    .select("*")
    .single();
  if (error) throw error;
  return data as CourseCategory;
}

export async function deleteCourseCategory(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("Invalid course category id");
  const { error } = await supabase
    .from("course_categories")
    .update({ is_deleted: true })
    .eq("id", id)
    .eq("is_deleted", false);
  if (error) throw error;
}