import { useId, useState } from "react";
import { FaMinus, FaPlus } from "react-icons/fa6";
import type { FaqItem } from "@/data/site";
import { cn } from "@/lib/utils";

export function FaqList({ items, className }: { items: FaqItem[]; className?: string }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const baseId = useId();

  return (
    <div className={cn("space-y-2.5", className)}>
      {items.map((item) => {
        const open = openId === item.id;
        return (
          <div
            key={item.id}
            className={cn(
              "relative rounded-[14px] border-2 bg-white transition-all duration-200",
              open
                ? "border-content-hi shadow-[4px_4px_0_#3D2733]"
                : "border-content-hi/25 shadow-[2px_2px_0_rgba(61,39,51,0.16)]",
            )}
          >
            <button
              type="button"
              className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              onClick={() => setOpenId(open ? null : item.id)}
              aria-label={item.question}
              aria-expanded={open}
              aria-controls={`${baseId}-${item.id}`}
            >
              <span className={cn("text-body", open ? "text-content-hi" : "text-content-hi/90")}>
                {item.question}
              </span>
              <span
                aria-hidden="true"
                className={cn("flex h-7 w-7 shrink-0 -rotate-2 items-center justify-center rounded-[6px] border-2 border-content-hi transition-colors", open ? "bg-brand text-white" : "bg-sun/60 text-content-hi")}
              >
                {open ? <FaMinus className="h-3 w-3" /> : <FaPlus className="h-3 w-3" />}
              </span>
            </button>
            <div
              id={`${baseId}-${item.id}`}
              hidden={!open}
              className="border-t-2 border-dashed border-content-hi/15 px-5 pb-5 pt-3 text-small leading-[1.8] text-content-mid"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}