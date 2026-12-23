const STORAGE_KEY = "wxz:completed-courses";

export const REQUIRED_COURSE_COUNT = 2;

function readCompletedSlugs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string" && item.length > 0);
  } catch {
    return [];
  }
}

export function getCompletedCourseSlugs(): string[] {
  return readCompletedSlugs();
}

export function hasCompletedCourse(slug: string | null | undefined): boolean {
  if (!slug) return false;
  return readCompletedSlugs().includes(slug);
}



export function countCompletedCourses(slugs: string[]): number {
  if (slugs.length === 0) return 0;
  const completed = new Set(readCompletedSlugs());
  return slugs.filter((slug) => completed.has(slug)).length;
}

export function hasCompletedCourses(slugs: string[]): boolean {
  if (slugs.length === 0) return false;
  return countCompletedCourses(slugs) === slugs.length;
}

export function markCourseCompleted(slug: string | null | undefined): void {
  if (!slug || typeof window === "undefined") return;
  try {
    const completed = new Set(readCompletedSlugs());
    completed.add(slug);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
  } catch {
    return;
  }
}
