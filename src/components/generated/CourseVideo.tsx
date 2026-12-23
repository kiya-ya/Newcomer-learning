import { Suspense, lazy } from "react";
import { FaPlay } from "react-icons/fa6";

const VideoPlayer = lazy(() =>
  import("./VideoPlayer").then((module) => ({ default: module.VideoPlayer })),
);

export function CourseVideo({
  src,
  poster,
  title,
  onCompleted,
}: {
  src?: string | null;
  poster?: string | null;
  title: string;
  onCompleted?: () => void;
}) {
  if (src) {
    return (
      <div className="comic-video overflow-hidden rounded-[18px] border-[3px] border-content-hi bg-[#23161f] shadow-[6px_6px_0_rgba(61,39,51,0.9)]">
        <Suspense fallback={<div className="aspect-video w-full bg-[#23161f]" />}>
          <VideoPlayer
            sources={[{ src, type: "video/mp4" }]}
            poster={poster ?? undefined}
            ariaLabel={title}
            onEnded={onCompleted}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="comic-noise relative aspect-video overflow-hidden rounded-[18px] border-[3px] border-content-hi bg-[linear-gradient(135deg,#FFE0CC,#FFD8E6_52%,#DDF1FF)] shadow-[6px_6px_0_rgba(61,39,51,0.9)]">
      {poster ? (
        <img
          src={poster}
          alt={title}
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover opacity-55"
        />
      ) : null}
      <div className="absolute inset-0 bg-white/25" />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <span className="sticker-frame flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white">
          <FaPlay className="ml-0.5 h-4 w-4" />
        </span>
        <p className="mt-4 text-[16px] text-content-hi md:text-[18px]">本节视频正在准备中</p>
        <p className="mt-1.5 text-small text-content-mid">
          可以先阅读下方的课程要点与课时说明
        </p>
      </div>
    </div>
  );
}