import { useEffect, useMemo, useState } from "react";
import { PageMeta } from "@/components/common/PageMeta";
import { Action, Container, PageHead } from "@/components/generated/brand-kit";
import { CourseCard } from "@/components/generated/CourseCard";
import { getCourseCategories, type CourseCategory } from "@/data/courseCategories";
import { getPublishedCourses, type Course } from "@/data/courses";
import {
  countCompletedCourses,
  hasCompletedCourse,
  REQUIRED_COURSE_COUNT,
} from "@/lib/courseProgress";

const sequenceLabels = ["第一课", "第二课", "第三课", "第四课", "第五课", "第六课"];

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [courseRows, categoryRows] = await Promise.all([
      getPublishedCourses(),
      getCourseCategories()]
      );
      setCourses(courseRows);
      setCategories(categoryRows);
    } catch {
      setLoadError("课程加载失败，请稍后重试。");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((item) => map.set(item.id, item.name));
    return map;
  }, [categories]);

  const completedCount = useMemo(() => {
    const requiredSlugs = courses.slice(0, REQUIRED_COURSE_COUNT).map((course) => course.slug);
    return countCompletedCourses(requiredSlugs);
  }, [courses]);

  return (
    <>
      <PageMeta
        title="学习中心 · 点点开黑"
        description="按顺序浏览点点开黑新人学习视频，从第一课开始了解平台和合作方式。完成前两堂课程后可填写入职申请，三门课程均可在手机和电脑上直接观看。"
        keywords={["点点开黑课程", "新人入门", "两堂课程", "岗位了解", "学习视频"]} />


      <PageHead
        eyebrow="学习中心"
        title="从第一课开始看"
        description="课程已按顺序排列，建议从第一课开始。完成前两堂课程后可填写入职申请，课程免费，不需要注册。" />


      <Container className="py-8 md:py-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border-2 border-content-hi/10 bg-white/70 px-4 py-3">
          <div className="min-w-0">
            <p className="text-small text-content-mid">完成前两堂课程后解锁入职申请</p>
            <p className="mt-0.5 text-micro text-content-low">
              {loading ? "正在加载课程…" : `已完成 ${completedCount} / ${REQUIRED_COURSE_COUNT}`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-2 w-24 overflow-hidden rounded-full bg-brand-soft">
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${Math.min(100, (completedCount / REQUIRED_COURSE_COUNT) * 100)}%` }}
              />
            </div>
            <p className="text-micro text-content-low">
              {loading ? "" : `共 ${courses.length} 节课`}
            </p>
          </div>
        </div>

        {loading ?
        <div className="grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) =>
          <div
            key={index}
            className="overflow-hidden rounded-[18px] border-2 border-content-hi bg-white shadow-[5px_5px_0_rgba(61,39,51,0.85)]">

                <div className="aspect-video animate-pulse bg-brand-soft/60" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-4/5 animate-pulse rounded bg-brand-soft/60" />
                  <div className="h-3 w-full animate-pulse rounded bg-brand-soft/50" />
                  <div className="h-3 w-2/3 animate-pulse rounded bg-brand-soft/50" />
                </div>
              </div>
          )}
          </div> :
        loadError ?
        <div className="rounded-[18px] border-2 border-magenta bg-white px-6 py-14 text-center shadow-[5px_5px_0_rgba(61,39,51,0.9)]">
            <p className="text-body text-content-hi">{loadError}</p>
            <div className="mt-5 flex justify-center">
              <Action onClick={() => void loadData()}>重新加载</Action>
            </div>
          </div> :
        courses.length > 0 ?
        <div className="grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 lg:grid-cols-3">
            {courses.map((course, index) =>
          <CourseCard
            key={course.id}
            course={course}
            sequenceLabel={sequenceLabels[index] ?? `第${index + 1}课`}
            completed={hasCompletedCourse(course.slug)}
            categoryName={course.category_id ? categoryNameById.get(course.category_id) : undefined} />

          )}
          </div> :

        <div className="rounded-[18px] border-2 border-content-hi bg-white px-6 py-14 text-center shadow-[5px_5px_0_rgba(61,39,51,0.9)]">
            <p className="text-body text-content-hi">课程正在整理中</p>
            <p className="mt-2 text-small text-content-mid">稍后刷新页面，即可看到最新课程。</p>
            <div className="mt-5 flex justify-center">
              <Action onClick={() => void loadData()}>重新加载</Action>
            </div>
          </div>
        }
      </Container>
    </>);

}