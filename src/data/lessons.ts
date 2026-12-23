import { supabase } from "@/lib/supabase";

/**
 * @table lessons
 * @rls anon: SELECT WHERE is_deleted = false AND parent course is_published = true; authenticated: ALL
 * @write authenticated
 * @grant anon: SELECT; authenticated: SELECT, INSERT, UPDATE, DELETE
 */
export interface Lesson {
  /** 课时ID / Lesson ID @format uuid */
  id: string;
  /** 课程ID / Course ID @format uuid */
  course_id: string;
  /** 课时标题 / Title */
  title: string;
  /** 课时时长 / Duration @format duration */
  duration: string | null;
  /** 视频地址 / Video URL @format video */
  video_url: string | null;
  /** 排序 / Sort Order */
  sort_order: number;
  /** 软删除 / Is Deleted */
  is_deleted: boolean;
  /** 创建时间 / Created At @format date-time */
  created_at: string;
  /** 更新时间 / Updated At @format date-time */
  updated_at: string;
}

export interface LessonInput {
  course_id: string;
  title: string;
  duration?: string | null;
  video_url?: string | null;
  sort_order?: number;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getLessonsByCourse(courseId: string): Promise<Lesson[]> {
  if (!UUID_RE.test(courseId)) throw new Error("Invalid course id");
  const { data, error } = await supabase
    .from("lessons")
    .select("*")
    .eq("course_id", courseId)
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Lesson[];
}

export async function getAllLessonsAdmin(): Promise<Lesson[]> {
  const { data, error } = await supabase
    .from("lessons")
    .select("*")
    .eq("is_deleted", false)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Lesson[];
}

export async function getLessonById(id: string): Promise<Lesson | null> {
  if (!UUID_RE.test(id)) throw new Error("Invalid lesson id");
  const { data, error } = await supabase
    .from("lessons")
    .select("*")
    .eq("id", id)
    .eq("is_deleted", false)
    .maybeSingle();
  if (error) throw error;
  return (data as Lesson) ?? null;
}

export async function createLesson(input: LessonInput): Promise<Lesson> {
  const { data, error } = await supabase
    .from("lessons")
    .insert(input)
    .select("*")
    .single();
  if (error) throw error;
  return data as Lesson;
}

export async function updateLesson(id: string, input: Partial<LessonInput>): Promise<Lesson> {
  if (!UUID_RE.test(id)) throw new Error("Invalid lesson id");
  const { data, error } = await supabase
    .from("lessons")
    .update(input)
    .eq("id", id)
    .eq("is_deleted", false)
    .select("*")
    .single();
  if (error) throw error;
  return data as Lesson;
}

export async function deleteLesson(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("Invalid lesson id");
  const { error } = await supabase
    .from("lessons")
    .update({ is_deleted: true })
    .eq("id", id)
    .eq("is_deleted", false);
  if (error) throw error;
}