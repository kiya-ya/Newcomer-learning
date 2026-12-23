import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonTone = "primary" | "ghost" | "magenta";

const primaryFace =
  "border-content-hi bg-brand text-white shadow-[4px_4px_0_#3D2733] hover:-translate-y-0.5 hover:bg-brand-deep hover:text-white hover:shadow-[6px_6px_0_#3D2733] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none";

const secondaryFace =
  "border-content-hi bg-gray-200 text-black shadow-[4px_4px_0_rgba(61,39,51,0.9)] hover:-translate-y-0.5 hover:bg-gray-300 hover:text-black hover:shadow-[6px_6px_0_#3D2733] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none";

const toneClass: Record<ButtonTone, string> = {
  primary: primaryFace,
  ghost: secondaryFace,
  magenta: secondaryFace
};

const sizeClass = {
  md: "h-12 px-6 text-small",
  sm: "h-9 px-4 text-small",
  lg: "h-12 px-7 text-body"
};

interface ActionProps {
  children: ReactNode;
  to?: string;
  href?: string;
  tone?: ButtonTone;
  size?: keyof typeof sizeClass;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}

export function Action({
  children,
  to,
  href,
  tone = "primary",
  size = "md",
  className,
  onClick,
  type = "button",
  disabled
}: ActionProps) {
  const classes = cn(
    "relative -rotate-[0.4deg] inline-flex items-center justify-center gap-2 rounded-[10px] border-2 font-medium tracking-[0.02em] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-base disabled:cursor-not-allowed disabled:opacity-60",
    toneClass[tone],
    sizeClass[size],
    className
  );






  if (to) {
    return (
      <Link to={to} className={classes} onClick={onClick}>
        {children}
      </Link>);

  }

  if (href) {
    return (
      <a href={href} className={classes} onClick={onClick}>
        {children}
      </a>);

  }

  return (
    <button type={type} className={classes} onClick={onClick} disabled={disabled}>
      {children}
    </button>);

}

export function Container({
  children,
  className



}: {children: ReactNode;className?: string;}) {
  return (
    <div className={cn("mx-auto w-full max-w-site px-5 md:px-6", className)}>{children}</div>);

}

export function SampleTag({ label = "示例" }: {label?: string;}) {
  return (
    <span className="inline-flex items-center gap-1.5 align-middle text-micro text-trust">
      <span className="h-1.5 w-1.5 rounded-full bg-trust" aria-hidden="true" />
      {label}
    </span>);

}

export function Eyebrow({ children }: {children: ReactNode;}) {
  return (
    <p className="inline-flex -rotate-1 items-center gap-1.5 rounded-[4px] border-2 border-content-hi bg-sun px-2.5 py-1 text-[11px] font-medium leading-[1.4] tracking-[0.16em] text-content-hi shadow-[2px_2px_0_#3D2733]">
      <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
      {children}
    </p>);

}

export function SectionHead({
  eyebrow,
  title,
  description,
  action,
  className






}: {eyebrow: string;title: string;description?: string;action?: ReactNode;className?: string;}) {
  return (
    <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2
          data-font-role="section-h2"
          className="comic-title mt-4 text-[26px] leading-[1.28] tracking-[-0.005em] text-content-hi md:text-[40px]">

          <span className="relative isolate inline-block after:absolute after:-bottom-1 after:left-0 after:-z-10 after:h-2.5 after:w-2/3 after:-rotate-1 after:bg-sun/55 after:content-['']">
            {title}
          </span>
        </h2>
        {description ?
        <p className="mt-4 max-w-[46ch] text-body text-content-mid">{description}</p> :
        null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>);

}

export function PageHead({
  eyebrow,
  title,
  description,
  note





}: {eyebrow: string;title: string;description: string;note?: ReactNode;}) {
  return (
    <div className="relative isolate overflow-hidden border-b-2 border-content-hi/15 pb-6 pt-8 md:pb-9 md:pt-12">
      <div aria-hidden="true" className="comic-halftone-soft absolute inset-0 -z-10 opacity-35" />
      <Container>
        <div className="max-w-3xl">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1
            data-font-role="page-h1"
            className="comic-title mt-3 text-[28px] leading-[1.18] tracking-[-0.01em] text-content-hi md:text-[40px]">

            {title}
          </h1>
          
          {note ? <div className="mt-3 text-micro text-content-low">{note}</div> : null}
        </div>
      </Container>
    </div>);

}

export function Chip({
  active,
  children,
  onClick,
  className





}: {active?: boolean;children: ReactNode;onClick?: () => void;className?: string;}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-8 shrink-0 whitespace-nowrap rounded-[8px] border-2 px-3.5 text-small transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
        active ?
        "rotate-[-1deg] border-content-hi bg-brand text-white shadow-[2px_2px_0_#3D2733]" :
        "border-content-hi/25 bg-white/70 text-content-mid hover:border-content-hi hover:text-content-hi",
        className
      )}>

      {children}
    </button>);

}

export function Tag({ children }: {children: ReactNode;}) {
  return (
    <span className="inline-flex h-6 -rotate-1 items-center rounded-[4px] border-2 border-content-hi bg-white px-2 text-micro text-content-mid shadow-[1px_1px_0_#3D2733]">
      {children}
    </span>);

}

export function StatusTag({ status }: {status: "live" | "upcoming" | "finished";}) {
  const map = {
    live: { label: "进行中", className: "border-trust/40 text-trust" },
    upcoming: { label: "即将开始", className: "border-brand/40 text-brand" },
    finished: { label: "已结束", className: "border-hairline text-content-low" }
  } as const;
  const item = map[status];
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-[2px] border px-2 text-micro",
        item.className
      )}>

      {item.label}
    </span>);

}