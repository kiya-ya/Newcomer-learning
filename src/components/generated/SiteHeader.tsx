import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Container } from "./brand-kit";
import { BrandMark } from "./BrandMark";

const navItems = [
  { to: "/", label: "首页" },
  { to: "/courses", label: "学习中心" },
  { to: "/survey", label: "入职申请" },
  { to: "/contact", label: "联系我们" },
];

export function SiteHeader() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      if (y < 24) {
        setHidden(false);
      } else if (y > lastY + 8 && y > 72) {
        setHidden(true);
      } else if (y < lastY - 8) {
        setHidden(false);
      }
      lastY = y;
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b-2 border-content-hi/20 bg-base/[0.97] shadow-[0_2px_0_rgba(255,255,255,0.65),0_10px_30px_-26px_rgba(61,39,51,0.55)] transition-transform duration-300",
        hidden ? "-translate-y-full" : "translate-y-0",
      )}
    >
      <div
        className="h-1 w-full bg-[linear-gradient(90deg,#FFB27A_0%,#FF8FA8_45%,#7AC4EA_100%)]"
        aria-hidden="true"
      />
      <Container>
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-3">
          <BrandMark className="shrink-0" />

          <nav
            className="flex min-w-0 items-center gap-0.5 min-[375px]:gap-1 lg:gap-1.5"
            aria-label="主导航"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "relative shrink-0 whitespace-nowrap rounded-[7px] border-2 px-1 py-1 text-[10px] leading-[1.4] transition-all duration-150 min-[340px]:px-1.5 min-[340px]:text-[11px] min-[360px]:text-[12px] lg:px-3 lg:py-1.5 lg:text-small",
                    isActive
                      ? "-rotate-1 border-content-hi bg-white text-content-hi shadow-[2px_2px_0_#3D2733]"
                      : "border-transparent text-content-mid hover:border-content-hi/25 hover:bg-white/60 hover:text-content-hi",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </Container>
    </header>
  );
}