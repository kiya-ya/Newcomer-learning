import { useEffect, useState } from "react";
import { PageMeta } from "@/components/common/PageMeta";
import { Action, Container } from "@/components/generated/brand-kit";
import { Mascot } from "@/components/generated/Mascot";
import { getPublishedCourses } from "@/data/courses";

export default function Home() {
  const [firstCourseSlug, setFirstCourseSlug] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getPublishedCourses().
    then((courses) => {
      if (cancelled) return;
      setFirstCourseSlug(courses[0]?.slug ?? null);
    }).
    catch(() => {
      if (!cancelled) setFirstCourseSlug(null);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <PageMeta
        title="点点开黑 · 新人学习中心"
        description="第一次来点点开黑？按顺序看两堂新人课程，了解平台和合作方式；看完前两堂后可填写入职申请，无需注册。"
        keywords={["点点开黑", "新人学习", "两堂课程", "平台了解", "入职申请"]} />


      <section className="relative isolate flex min-h-[calc(100svh-4.125rem)] items-center overflow-hidden py-10 md:py-14">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="comic-halftone-soft absolute inset-0 opacity-45" />
          <div className="absolute -right-20 top-12 h-64 w-64 rounded-full bg-brand-soft/35 blur-3xl" />
          <div className="absolute -left-24 bottom-10 h-56 w-56 rounded-full bg-sky-soft/45 blur-3xl" />
        </div>

        <Container className="flex flex-col items-center text-center">
          <h1
            data-font-role="hero-h1"
            className="comic-title max-w-[13em] text-[30px] leading-[1.14] tracking-[0.002em] text-content-hi sm:text-[46px] md:text-[56px] lg:text-[64px]">

            第一次来点点开黑？
            <span className="relative isolate mt-1 block text-brand">
              先看两堂课，再决定要不要加入
              <span
                aria-hidden="true"
                className="absolute inset-x-[8%] -bottom-2 -z-10 h-3 -rotate-1 rounded-full bg-sun/50 sm:h-4" />

            </span>
          </h1>

          <p className="mt-5 max-w-[31em] text-[15px] leading-[1.8] text-content-mid sm:text-[17px]">
            先按顺序了解平台，看完前两堂课程后可填写入职申请。
          </p>

          <div className="mt-7 flex w-full flex-col items-center">
            <Action
              to={firstCourseSlug ? `/courses/${firstCourseSlug}` : "/courses"}
              size="lg"
              className="w-full sm:w-auto sm:min-w-[220px]">

              从第一课开始
            </Action>
          </div>

          <div className="mt-10 flex flex-col items-center gap-2.5 sm:mt-12">
            <div className="relative h-28 w-28 sm:h-36 sm:w-36">
              <span
                aria-hidden="true"
                className="absolute inset-1 -rotate-3 rounded-[26px] border-2 border-content-hi/15 bg-white/70" />

              <div className="sticker-frame relative h-full w-full overflow-hidden rounded-[24px] bg-brand-soft/50">
                <Mascot variant="rainbow" priority fetchPriority="high" />
              </div>
            </div>
            
          </div>
        </Container>
      </section>
    </>);

}