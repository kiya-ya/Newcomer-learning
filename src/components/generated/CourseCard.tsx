import { Link } from "react-router-dom";
import { FaArrowRight, FaCheck, FaPlay } from "react-icons/fa6";
import type { Course } from "@/data/courses";

export function CourseCard({
  course,
  categoryName,
  sequenceLabel,
  completed = false,
}: {
  course: Course;
  categoryName?: string;
  sequenceLabel?: string;
  completed?: boolean;
}) {
  const displayTitle = sequenceLabel
    ? `${sequenceLabel}：${course.title.replace(/^新人第[一二三四五六七八九十]+课[:：]\s*/, "")}`
    : course.title;

  return (
    <Link
      to={`/courses/${course.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[18px] border-2 border-content-hi bg-white shadow-[5px_5px_0_rgba(61,39,51,0.88)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[7px_7px_0_rgba(61,39,51,0.88)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    >
      <div className="relative aspect-video overflow-hidden bg-base-raised">
        {course.cover_url ? (
          <img
            src={course.cover_url}
            alt={course.title}
            width={960}
            height={540}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,#FFE0CC,#FFD8E6_52%,#DDF1FF)]">
            <span className="text-[40px] leading-none text-brand/35">点</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#3D2733]/35 via-transparent to-transparent" />
        <span className="absolute left-3 top-3 inline-flex -rotate-2 items-center rounded-[5px] border-2 border-content-hi bg-white px-2.5 py-0.5 text-micro text-content-hi shadow-[2px_2px_0_#3D2733]">
          {categoryName ?? "课程"}
        </span>
        {completed ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-[5px] border-2 border-content-hi bg-trust px-2 py-0.5 text-[11px] text-white shadow-[2px_2px_0_#3D2733]">
            <FaCheck className="h-2.5 w-2.5" />
            已完成
          </span>
        ) : null}
        {course.duration ? (
          <span className="absolute bottom-3 right-3 rounded-[5px] border-2 border-content-hi bg-white px-2.5 py-0.5 text-micro text-content-hi shadow-[2px_2px_0_rgba(61,39,51,0.85)]">
            {course.duration}
          </span>
        ) : null}
        <span className="sticker-frame absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-brand transition-colors duration-200 group-hover:bg-brand group-hover:text-white">
          <FaPlay className="ml-0.5 h-3.5 w-3.5" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 md:p-5">
        <h3 className="line-clamp-2 text-[16px] leading-[1.45] text-content-hi transition-colors duration-200 group-hover:text-brand md:text-[17px]">
          {displayTitle}
        </h3>
        <p className="mt-2 line-clamp-2 text-small leading-[1.7] text-content-mid">
          {course.summary}
        </p>
        <span className="mt-auto inline-flex items-center gap-2 pt-4 text-micro text-content-low transition-colors duration-200 group-hover:text-brand">
          {completed ? "再看一遍" : "开始学习"}
          <FaArrowRight className="h-2.5 w-2.5 transition-transform duration-200 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}