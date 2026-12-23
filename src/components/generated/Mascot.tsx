import { cn } from "@/lib/utils";

export const mascotAssets = {
  rainbow: {
    src: "https://material-image.wanwang.xin/1433479870908880/WS20261208103840000001/78d07604-b874-43ff-8c69-cadde6b3b8a9.webp",
    alt: "彩虹发点点形象",
    name: "彩虹点点",
    note: "好奇心拉满，什么都想学一点",
  },
  halloween: {
    src: "https://material-image.wanwang.xin/1433479870908880/WS20261208103840000001/16a7cea0-2474-43b1-bc98-61f68cbeca63.webp",
    alt: "南瓜帽点点形象",
    name: "南瓜点点",
    note: "爱过节，也记得先看规则",
  },
  rose: {
    src: "https://material-image.wanwang.xin/1433479870908880/WS20261208103840000001/ee659b8f-3f50-47c5-953e-f999163df948.webp",
    alt: "捧玫瑰的点点形象",
    name: "玫瑰点点",
    note: "认真表达，也认真听你说",
  },
} as const;

export type MascotVariant = keyof typeof mascotAssets;

export function Mascot({
  variant,
  className,
  priority = false,
  fetchPriority = "auto",
  decorative = false,
}: {
  variant: MascotVariant;
  className?: string;
  priority?: boolean;
  fetchPriority?: "high" | "low" | "auto";
  decorative?: boolean;
}) {
  const asset = mascotAssets[variant];
  return (
    <img
      src={asset.src}
      alt={decorative ? "" : asset.alt}
      width={800}
      height={800}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={fetchPriority}
      decoding="async"
      className={cn("h-full w-full object-cover", className)}
    />
  );
}