import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export const brandLogo = {
  src: "https://material-image.wanwang.xin/1433479870908880/WS20261208103840000001/7ed9e85c-7cc8-462b-a976-053f8042e5db.webp",
  alt: "点点开黑品牌形象"
};

export function BrandMark({
  className,
  showWordmark = true



}: {className?: string;showWordmark?: boolean;}) {
  return (
    <Link
      to="/"
      className={cn(
        "flex items-center gap-2.5 text-content-hi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
        className
      )}
      aria-label="点点开黑 首页">

      






      {showWordmark ?
      <span
        data-font-role="brand-short-title"
        className="text-[18px] leading-[1.4] tracking-[0.02em] md:text-[20px]">

          点点开黑
        </span> :
      null}
    </Link>);

}