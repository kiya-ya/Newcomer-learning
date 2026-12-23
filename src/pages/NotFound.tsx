import { PageMeta } from "@/components/common/PageMeta";
import { Action, Container } from "@/components/generated/brand-kit";
import { Mascot } from "@/components/generated/Mascot";

export default function NotFound() {
  return (
    <>
      <PageMeta
        title="页面走丢了 · 点点开黑"
        description="你访问的页面不存在或已移动，可以返回首页、学习中心或直接填写入职申请。"
        noindex
      />
      <section className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="absolute -right-20 top-0 h-[420px] w-[420px] rounded-full bg-brand-soft/70 blur-[100px]" />
          <div className="absolute -left-24 bottom-0 h-[360px] w-[360px] rounded-full bg-sky/30 blur-[110px]" />
        </div>
        <Container className="grid items-center gap-10 py-16 md:py-24 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="inline-flex -rotate-1 items-center gap-1.5 rounded-[4px] border-2 border-content-hi bg-sun px-2.5 py-1 text-[11px] tracking-[0.16em] text-content-hi shadow-[2px_2px_0_#3D2733]">
              404 / 页面走失
            </p>
            <h1
              data-font-role="page-h1"
              className="comic-title mt-5 max-w-[16em] text-[34px] leading-[1.15] tracking-[-0.01em] text-content-hi md:text-[58px]"
            >
              这个页面走丢了
            </h1>
            <p className="mt-5 max-w-[44ch] text-[16px] leading-[1.8] text-content-mid">
              链接可能已经变更，或者页面暂时不在了。你可以回到首页，继续看课程或直接填写入职申请。
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Action to="/">返回首页</Action>
              <Action to="/courses" tone="ghost">
                去学习中心
              </Action>
              <Action to="/survey" tone="ghost">
                填写入职申请
              </Action>
            </div>
          </div>

          <div className="relative mx-auto w-[220px] sm:w-[300px] lg:w-full lg:max-w-[400px]">
            <div className="comic-halftone absolute inset-5 rotate-6 rounded-[56px] bg-brand-soft/70" aria-hidden="true" />
            <div className="sticker-frame relative overflow-hidden rounded-[24px] bg-white">
              <Mascot variant="rainbow" className="aspect-square" priority />
            </div>
            <div className="sticker-frame absolute -left-4 bottom-6 h-20 w-20 -rotate-6 overflow-hidden rounded-full bg-white">
              <Mascot variant="rose" />
            </div>
            <div className="speech-tail absolute -right-2 top-4 rotate-2 rounded-[12px] border-2 border-content-hi bg-white px-3 py-1.5 text-[11px] text-content-hi shadow-[3px_3px_0_#3D2733]">
              这边没有课
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}