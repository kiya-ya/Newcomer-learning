import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { ScrollToTop } from "./components/generated/ScrollToTop";
import { SiteHeader } from "./components/generated/SiteHeader";

export function Layout() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <div aria-hidden="true" className="page-ambient pointer-events-none fixed inset-0 z-0" />
      <ScrollToTop />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-btn focus:bg-brand focus:px-4 focus:py-2 focus:text-small focus:text-white"
      >
        跳到主要内容
      </a>
      <SiteHeader />
      <main id="main" className="relative z-10 flex-1 pt-[4.125rem]">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-site px-5 py-16 md:px-6 md:py-24">
              <div className="h-4 w-28 animate-pulse rounded bg-brand-soft/60" />
              <div className="mt-5 h-10 w-4/5 max-w-xl animate-pulse rounded bg-brand-soft/45" />
              <div className="mt-3 h-4 w-3/5 max-w-md animate-pulse rounded bg-brand-soft/35" />
              <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="aspect-[4/3] animate-pulse rounded-[18px] border-2 border-content-hi/15 bg-white/60"
                  />
                ))}
              </div>
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}