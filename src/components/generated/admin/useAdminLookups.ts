import { useEffect, useMemo, useState } from "react";
import { getCourseCategories, type CourseCategory } from "@/data/courseCategories";
import { getCourses, type Course } from "@/data/courses";
import type { AdminEntityConfig, AdminField, AdminOption, AdminRenderContext } from "./adminTypes";

export function useAdminLookups(config: AdminEntityConfig) {
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    let active = true;
    const tasks: Promise<void>[] = [];

    if (config.lookup?.categories) {
      tasks.push(
        getCourseCategories().then((data) => {
          if (active) setCategories(data);
        }),
      );
    }

    if (config.lookup?.courses) {
      tasks.push(
        getCourses().then((data) => {
          if (active) setCourses(data);
        }),
      );
    }

    if (tasks.length > 0) {
      Promise.all(tasks).catch(() => undefined);
    }

    return () => {
      active = false;
    };
  }, [config]);

  const categoryMap = useMemo(() => new Map(categories.map((item) => [item.id, item.name])), [categories]);
  const courseMap = useMemo(() => new Map(courses.map((item) => [item.id, item.title])), [courses]);

  const context = useMemo<AdminRenderContext>(
    () => ({
      categoryName: (id) => (id ? categoryMap.get(String(id)) ?? "—" : "—"),
      courseTitle: (id) => (id ? courseMap.get(String(id)) ?? "—" : "—"),
    }),
    [categoryMap, courseMap],
  );

  const options = useMemo<Record<string, AdminOption[]>>(
    () => ({
      categories: categories.map((item) => ({ label: item.name, value: item.id })),
      courses: courses.map((item) => ({ label: item.title, value: item.id })),
    }),
    [categories, courses],
  );

  const optionsFor = (field: AdminField): AdminOption[] => {
    if (field.optionsKey) return options[field.optionsKey] ?? [];
    return field.options ?? [];
  };

  return { categories, courses, context, optionsFor };
}