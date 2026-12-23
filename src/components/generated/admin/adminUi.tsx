import type { ReactNode } from "react";
import { FaCheckCircle, FaExclamationCircle, FaSpinner } from "react-icons/fa";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const adminInputClass =
  "h-10 w-full rounded-[8px] border border-[#E4D3D9] bg-white px-3 text-[14px] text-content-hi outline-none transition placeholder:text-content-low/70 focus:border-brand focus:ring-2 focus:ring-brand/[0.12] disabled:cursor-not-allowed disabled:bg-[#F8F1F3]";
export const adminTextareaClass =
  "w-full rounded-[8px] border border-[#E4D3D9] bg-white px-3 py-2.5 text-[14px] leading-6 text-content-hi outline-none transition placeholder:text-content-low/70 focus:border-brand focus:ring-2 focus:ring-brand/[0.12] disabled:cursor-not-allowed disabled:bg-[#F8F1F3]";
export const adminButtonPrimary =
  "inline-flex h-10 items-center justify-center gap-2 !border-0 rounded-[8px] bg-brand px-4 text-[14px] font-semibold text-white transition hover:bg-brand-deep focus:outline-none focus:ring-2 focus:ring-brand/[0.18] disabled:cursor-not-allowed disabled:opacity-60";
export const adminButtonSecondary =
  "inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-[#E4D3D9] bg-white px-4 text-[14px] font-medium text-content-mid transition hover:border-brand/40 hover:text-brand focus:outline-none focus:ring-2 focus:ring-brand/[0.12] disabled:cursor-not-allowed disabled:opacity-60";
export const adminButtonDanger =
  "inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-magenta/25 bg-white px-4 text-[14px] font-medium text-magenta transition hover:bg-magenta/[0.06] focus:outline-none focus:ring-2 focus:ring-magenta/[0.14] disabled:cursor-not-allowed disabled:opacity-60";

type PillTone = "success" | "warning" | "danger" | "neutral" | "brand";

const pillClasses: Record<PillTone, string> = {
  success: "border-trust/20 bg-trust/[0.08] text-trust",
  warning: "border-sun/30 bg-sun/[0.12] text-[#8A5A12]",
  danger: "border-magenta/20 bg-magenta/[0.07] text-magenta",
  neutral: "border-[#DCCCD2] bg-[#F7F1F3] text-content-mid",
  brand: "border-brand/20 bg-brand/[0.07] text-brand-deep",
};

export function StatusPill({ tone = "neutral", children }: { tone?: PillTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex min-h-6 items-center rounded-full border px-2.5 text-[12px] font-medium leading-5 ${pillClasses[tone]}`}
    >
      {children}
    </span>
  );
}

export function AdminNotice({
  tone,
  children,
  onClose,
}: {
  tone: "success" | "error";
  children: ReactNode;
  onClose?: () => void;
}) {
  const success = tone === "success";
  return (
    <div
      className={`flex items-start gap-2 rounded-[10px] border px-3.5 py-2.5 text-[13px] ${
        success ? "border-trust/20 bg-trust/[0.06] text-trust" : "border-magenta/20 bg-magenta/[0.06] text-magenta"
      }`}
      role={success ? "status" : "alert"}
    >
      {success ? (
        <FaCheckCircle className="mt-0.5 shrink-0" aria-hidden="true" />
      ) : (
        <FaExclamationCircle className="mt-0.5 shrink-0" aria-hidden="true" />
      )}
      <span className="min-w-0 flex-1">{children}</span>
      {onClose ? (
        <button type="button" onClick={onClose} className="shrink-0 underline underline-offset-2">
          关闭
        </button>
      ) : null}
    </div>
  );
}

export function AdminLoading() {
  return (
    <div className="flex min-h-[240px] items-center justify-center gap-3 text-[14px] text-content-mid">
      <FaSpinner className="animate-spin text-brand" aria-hidden="true" />
      正在加载数据
    </div>
  );
}

export function AdminConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "确认删除",
  busy,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && !busy && onCancel()}>
      <DialogContent className="max-w-[460px] border-[#E4D3D9] bg-white">
        <DialogHeader>
          <DialogTitle className="text-[18px] text-content-hi">{title}</DialogTitle>
          <DialogDescription className="text-[14px] leading-6 text-content-mid">{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <button type="button" className={adminButtonSecondary} onClick={onCancel} disabled={busy}>
            取消
          </button>
          <button type="button" className={adminButtonDanger} onClick={onConfirm} disabled={busy}>
            {busy ? "处理中" : confirmLabel}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}