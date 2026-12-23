import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCheck,
  FaListOl,
  FaPlay,
  FaUser,
} from "react-icons/fa6";
import { PageMeta } from "@/components/common/PageMeta";
import {
  Action,
  Container,
  Eyebrow,
  SectionHead,
  Tag,
} from "@/components/generated/brand-kit";
import { CourseCard } from "@/components/generated/CourseCard";
import { CourseVideo } from "@/components/generated/CourseVideo";
import { getCourseCategories, type CourseCategory } from "@/data/courseCategories";
import {
  getCourseBySlug,
  getPublishedCourses,
  splitCommaList,
  type Course,
} from "@/data/courses";
import { getLessonsByCourse, type Lesson } from "@/data/lessons";
import {
  countCompletedCourses,
  hasCompletedCourse,
  hasCompletedCourses,
  markCourseCompleted,
  REQUIRED_COURSE_COUNT,
} from "@/lib/courseProgress";

function JoinCta({
  className = "",
  unlocked,
  completedCount,
}: {
  className?: string;
  unlocked: boolean;
  completedCount: number;
}) {
  return (
    <div
      className={`rounded-[16px] border-2 border-content-hi bg-gradient-to-br from-brand-soft/60 via-base-raised to-base p-5 shadow-[4px_4px_0_rgba(61,39,51,0.9)] ${className}`}
    >
      <p className="text-[18px] leading-[1.4] text-content-hi">
        {unlocked ? "了解之后，想加入？" : "再看完前两堂课程，就能填写"}
      </p>
      <p className="mt-1 text-small leading-[1.7] text-content-mid">
        {unlocked ?
        "填写一份简短的入职申请，告诉我们你的基本情况和入职意愿。" :
        `已完成 ${completedCount} / ${REQUIRED_COURSE_COUNT}。按顺序看完第一课和第二课，入职申请会自动开放。`}
      </p>
      <Action to={unlocked ? "/survey" : "/courses"} className="mt-4 w-full">
        {unlocked ? "填写入职申请" : "继续学习"}
        <FaArrowRight className="h-3 w-3" />
      </Action>
    </div>
  );
}

export default function CourseDetail() {
  const { slug } = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [related, setRelated] = useState<Course[]>([]);
  const [publishedCourses, setPublishedCourses] = useState<Course[]>([]);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [completed, setCompleted] = useState(() => hasCompletedCourse(slug));

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      if (!slug) {
        setLoadError("课程不存在或已下架。");
        setLoading(false);
        return;
      }
      setLoading(true);
      setLoadError("");
      setCourse(null);
setLessons([]);
        setRelated([]);
        setPublishedCourses([]);
        try {
        const courseRow = await getCourseBySlug(slug);
        if (cancelled) return;
        if (!courseRow) {
          setLoadError("课程不存在或已下架。");
          return;
        }
        setCourse(courseRow);
        const [lessonRows, categoryRows, courseRows] = await Promise.all([
          getLessonsByCourse(courseRow.id),
          getCourseCategories(),
          getPublishedCourses(),
        ]);
        if (cancelled) return;
        setLessons(lessonRows);
        setActiveLessonId(lessonRows[0]?.id ?? null);
        setCategories(categoryRows);
        setPublishedCourses(courseRows);
        setRelated(
          courseRows
            .filter((item) => item.id !== courseRow.id)
            .sort((a, b) => {
              const aMatch = a.category_id === courseRow.category_id ? 0 : 1;
              const bMatch = b.category_id === courseRow.category_id ? 0 : 1;
              return aMatch - bMatch;
            })
            .slice(0, 4),
        );
      } catch {
        if (!cancelled) setLoadError("课程加载失败，请稍后重试。");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    setCompleted(hasCompletedCourse(slug));
  }, [slug]);

  const handleCompleted = () => {
    if (!slug) return;
    markCourseCompleted(slug);
    setCompleted(true);
  };

  const requiredSlugs = useMemo(
    () => publishedCourses.slice(0, REQUIRED_COURSE_COUNT).map((item) => item.slug).filter(Boolean),
    [publishedCourses],
  );
  const completedRequiredCount = countCompletedCourses(requiredSlugs);
  const joinUnlocked =
    requiredSlugs.length >= REQUIRED_COURSE_COUNT && hasCompletedCourses(requiredSlugs);
  const currentCourseIndex = publishedCourses.findIndex((item) => item.slug === course?.slug);
  const nextCourse = currentCourseIndex >= 0 && currentCourseIndex < publishedCourses.length - 1
    ? publishedCourses[currentCourseIndex + 1]
    : null;
  const nextCourseIndex = nextCourse ? currentCourseIndex + 1 : -1;
  const nextCourseLabel = nextCourseIndex >= 0
    ? ["第一课", "第二课", "第三课", "第四课"][nextCourseIndex] ?? `第${nextCourseIndex + 1}课`
    : "";
  const showJoinCta = currentCourseIndex > 0;

  const categoryName = useMemo(() => {
    if (!course?.category_id) return "课程";
    return categories.find((item) => item.id === course.category_id)?.name ?? "课程";
  }, [categories, course]);

  const activeLesson = lessons.find((item) => item.id === activeLessonId) ?? lessons[0] ?? null;
  const activeIndex = activeLesson ? lessons.findIndex((item) => item.id === activeLesson.id) : -1;
  const keyPoints = splitCommaList(course?.key_points);
  const videoSrc = activeLesson?.video_url || course?.video_url || null;
  const videoPoster = course?.cover_url ?? null;

  const scrollToPlayer = () => {
    document.getElementById("course-player")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (loading) {
    return (
      <Container className="py-section-sm md:py-section">
        <div className="h-3 w-40 animate-pulse rounded bg-brand-soft/55" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            <div className="aspect-video animate-pulse rounded-card bg-brand-soft/55" />
            <div className="mt-6 h-8 w-3/4 animate-pulse rounded bg-brand-soft/55" />
            <div className="mt-4 h-4 w-full animate-pulse rounded bg-brand-soft/55" />
          </div>
          <div className="h-72 animate-pulse rounded-card bg-brand-soft/55" />
        </div>
      </Container>
    );
  }

  if (!course || loadError) {
    return (
      <>
        <PageMeta
          title="课程未找到 · 点点开黑"
          description="该课程不存在或已下架，可以返回学习中心重新选择。"
          noindex
        />
        <Container className="py-section-sm md:py-section">
          <div className="rounded-[20px] border-[3px] border-content-hi bg-white px-6 py-16 text-center shadow-[7px_7px_0_rgba(61,39,51,0.9)]">
            <h1 className="text-[28px] leading-[1.2] text-content-hi md:text-[40px]">
              没有找到这节课程
            </h1>
            <p className="mx-auto mt-3 max-w-[42ch] text-body text-content-mid">
              {loadError || "链接可能已经变更，回到学习中心重新选择即可。"}
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Action to="/courses">返回学习中心</Action>
              <Action to="/survey" tone="ghost">
                填写入职申请
              </Action>
            </div>
          </div>
        </Container>
      </>
    );
  }

  return (
    <>
      <PageMeta
        title={`${course.title} · 学习中心 · 点点开黑`}
        description={`${course.summary} 观看点点开黑课程视频，了解课程要点与课时安排。`}
        keywords={["点点开黑课程", course.title, categoryName, "新用户学习"]}
      />

      <div className="pt-8 md:pt-10">
        <Container>
          <nav className="flex flex-wrap items-center gap-2 text-micro text-content-low">
            <Link to="/" className="transition-colors hover:text-brand">
              首页
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/courses" className="transition-colors hover:text-brand">
              学习中心
            </Link>
            <span aria-hidden="true">/</span>
            <span className="line-clamp-1 text-content-mid">{course.title}</span>
          </nav>

          <div className="mt-6 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex -rotate-2 items-center rounded-[5px] border-2 border-content-hi bg-sun/60 px-2.5 py-0.5 text-micro text-content-hi shadow-[2px_2px_0_#3D2733]">
                {categoryName}
              </span>
              {course.duration ? <Tag>{course.duration}</Tag> : null}
              {course.instructor ? <Tag>{course.instructor}</Tag> : null}
            </div>
            <h1
              data-font-role="page-h1"
              className="comic-title mt-4 text-[28px] leading-[1.2] tracking-[-0.01em] text-content-hi md:text-[46px]"
            >
              {course.title}
            </h1>
            <p className="mt-4 text-[16px] leading-[1.8] text-content-mid md:text-[17px]">
              {course.summary}
            </p>
          </div>
        </Container>
      </div>

      <Container className="pb-section-sm pt-8 md:pb-section">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-10">
          <div className="min-w-0">
            <div id="course-player" className="scroll-mt-24">
              <CourseVideo
                key={videoSrc ?? "placeholder"}
                src={videoSrc}
                poster={videoPoster}
                title={activeLesson?.title ?? course.title}
                onCompleted={handleCompleted}
              />
              <p className={completed ? "mt-3 text-small text-trust" : "mt-3 text-small text-content-low"}>
                {!videoSrc
                  ? "本节视频正在准备中，可先观看其他课程。"
                  : completed
                    ? nextCourse
                      ? "已看完本节，继续看下一堂。"
                      : joinUnlocked
                        ? "已看完本节，前两堂课程已完成，可以填写入职申请。"
                        : "已看完本节。"
                    : "完整观看本节视频后会记录完成；前两堂都完成后可填写入职申请。"}
              </p>
              {completed && nextCourse ? (
                <div className="mt-3">
                  <Action to={`/courses/${nextCourse.slug}`}>
                    继续{nextCourseLabel}
                  </Action>
                </div>
              ) : null}
            </div>

            {lessons.length > 1 ? (
              <div className="mt-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (activeIndex <= 0) return;
                    setActiveLessonId(lessons[activeIndex - 1].id);
                    scrollToPlayer();
                  }}
                  disabled={activeIndex <= 0}
                  className="inline-flex h-8 items-center gap-2 rounded-[7px] border-2 border-content-hi bg-brand px-3 text-micro text-white transition-colors hover:bg-brand-deep hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FaArrowLeft className="h-2.5 w-2.5" />
                  上一节
                </button>
                <span className="text-micro text-content-low">
                  {activeIndex + 1} / {lessons.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (activeIndex >= lessons.length - 1) return;
                    setActiveLessonId(lessons[activeIndex + 1].id);
                    scrollToPlayer();
                  }}
                  disabled={activeIndex >= lessons.length - 1}
                  className="inline-flex h-8 items-center gap-2 rounded-[7px] border-2 border-content-hi bg-brand px-3 text-micro text-white transition-colors hover:bg-brand-deep hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  下一节
                  <FaArrowRight className="h-2.5 w-2.5" />
                </button>
              </div>
            ) : null}

            <section className="mt-10">
              <Eyebrow>课程说明</Eyebrow>
              <h2
                data-font-role="section-h2"
                className="comic-title mt-3 text-[24px] leading-[1.3] tracking-[-0.005em] text-content-hi md:text-[30px]"
              >
                这节课会讲到什么
              </h2>
              {course.description ? (
                <p className="mt-4 max-w-[62ch] text-body leading-[1.85] text-content-mid">
                  {course.description}
                </p>
              ) : null}

              {keyPoints.length > 0 ? (
                <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {keyPoints.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 rounded-[10px] border-2 border-content-hi/20 bg-white px-4 py-3 text-small leading-[1.7] text-content-mid shadow-[2px_2px_0_rgba(61,39,51,0.12)]"
                    >
                      <FaCheck className="mt-1 h-3 w-3 shrink-0 text-brand" />
                      {point}
                    </li>
                  ))}
                </ul>
              ) : null}

              {course.suitable_for ? (
                <div className="mt-6 flex items-start gap-3 rounded-[12px] border-2 border-content-hi/25 bg-sun/15 p-4">
                  <FaUser className="mt-1 h-3.5 w-3.5 shrink-0 text-content-low" />
                  <div>
                    <p className="text-micro text-content-low">适合谁看</p>
                    <p className="mt-1 text-small leading-[1.7] text-content-hi">
                      {course.suitable_for}
                    </p>
                  </div>
                </div>
              ) : null}
            </section>

            <section className="mt-10 lg:hidden">
              <div className="flex items-center gap-2">
                <FaListOl className="h-3.5 w-3.5 text-brand" />
                <h2 className="text-[18px] leading-[1.4] text-content-hi">课时列表</h2>
                <span className="text-micro text-content-low">{lessons.length} 节</span>
              </div>
              <div className="mt-3 divide-y-2 divide-content-hi/10 border-y-2 border-content-hi/15">
                {lessons.map((lesson, index) => {
                  const active = lesson.id === activeLesson?.id;
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => {
                        setActiveLessonId(lesson.id);
                        scrollToPlayer();
                      }}
                      className="flex w-full items-center gap-3 py-3.5 text-left transition-colors hover:bg-white/70"
                    >
                      <span
                        className={
                          active
                            ? "flex h-7 w-7 shrink-0 -rotate-3 items-center justify-center rounded-[5px] border-2 border-content-hi bg-brand text-white"
                            : "flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] border-2 border-content-hi/25 text-micro text-content-low"
                        }
                      >
                        {active ? <FaPlay className="ml-0.5 h-2.5 w-2.5" /> : index + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={active ? "block text-small text-brand" : "block text-small text-content-hi"}>
                          {lesson.title}
                        </span>
                      </span>
                      {lesson.duration ? (
                        <span className="text-micro text-content-low">{lesson.duration}</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
              {showJoinCta ? (
                <JoinCta className="mt-5" unlocked={joinUnlocked} completedCount={completedRequiredCount} />
              ) : null}
            </section>
          </div>

          <aside className="h-fit space-y-4 lg:sticky lg:top-24">
            <div className="hidden rounded-[16px] border-2 border-content-hi bg-white p-5 shadow-[4px_4px_0_rgba(61,39,51,0.9)] lg:block">
              <div className="flex items-center gap-2">
                <FaListOl className="h-3.5 w-3.5 text-brand" />
                <p className="text-small text-content-hi">课时列表</p>
                <span className="ml-auto text-micro text-content-low">{lessons.length} 节</span>
              </div>
              <div className="mt-3 divide-y-2 divide-content-hi/10">
                {lessons.map((lesson, index) => {
                  const active = lesson.id === activeLesson?.id;
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => {
                        setActiveLessonId(lesson.id);
                        scrollToPlayer();
                      }}
                      className="flex w-full items-center gap-3 py-3 text-left transition-colors hover:text-brand"
                    >
                      <span
                        className={
                          active
                            ? "flex h-6 w-6 shrink-0 -rotate-3 items-center justify-center rounded-[5px] border-2 border-content-hi bg-brand text-white"
                            : "flex h-6 w-6 shrink-0 items-center justify-center rounded-[5px] border-2 border-content-hi/25 text-micro text-content-low"
                        }
                      >
                        {active ? <FaPlay className="ml-0.5 h-2 w-2" /> : index + 1}
                      </span>
                      <span className={active ? "min-w-0 flex-1 text-small text-brand" : "min-w-0 flex-1 text-small text-content-mid"}>
                        {lesson.title}
                      </span>
                      {lesson.duration ? (
                        <span className="shrink-0 text-micro text-content-low">{lesson.duration}</span>
                      ) : null}
                    </button>
                  );
                })}
                {lessons.length === 0 ? (
                  <p className="py-3 text-small text-content-low">课时正在整理中</p>
                ) : null}
              </div>
            </div>
            {showJoinCta ? (
              <JoinCta className="hidden lg:block" unlocked={joinUnlocked} completedCount={completedRequiredCount} />
            ) : null}
          </aside>
        </div>

        {related.length > 0 ? (
          <section
            className={
              currentCourseIndex === 0
                ? "mt-10 border-t-2 border-content-hi/10 pt-10 md:mt-12"
                : "mt-16 border-t-2 border-content-hi/10 pt-10"
            }
          >
            <SectionHead
              eyebrow="相关课程"
              title="学完这节，可以继续看"
              description="同一主题或相近方向的课程，按顺序看更容易建立完整认识。"
            />
            <div className="mt-6 grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <CourseCard
                  key={item.id}
                  course={item}
                  completed={hasCompletedCourse(item.slug)}
                  categoryName={
                    item.category_id
                      ? categories.find((category) => category.id === item.category_id)?.name
                      : undefined
                  }
                />
              ))}
            </div>
          </section>
        ) : null}
      </Container>

    </>
  );
}