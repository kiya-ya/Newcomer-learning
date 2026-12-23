export function formatDateTime(value: unknown): string {
  if (!value) return "—";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export function dateKey(value: unknown): string {
  if (!value) return "";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function textValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value);
}

export function displayText(value: unknown): string {
  const text = textValue(value).trim();
  return text || "—";
}

export function errorMessage(error: unknown): string {
  if (!error) return "操作失败，请稍后重试";
  const candidate = error as { code?: string; message?: string; details?: string };
  if (candidate.code === "42501") return "当前账号没有执行该操作的权限";
  if (candidate.code === "23505") return "标识或唯一字段已存在，请更换后重试";
  if (candidate.code === "23502") return "必填字段缺失，请检查表单";
  if (candidate.code === "23503") return "关联记录不存在，请选择有效选项";
  if (candidate.code === "PGRST116") return "记录不存在或已被删除";
  if (candidate.message?.includes("Invalid")) return candidate.message;
  return candidate.message || "操作失败，请稍后重试";
}

function csvCell(value: unknown): string {
  const raw = textValue(value).replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function downloadCsv(filename: string, headers: string[], rows: unknown[][]): void {
  const content = [headers.map(csvCell).join(","), ...rows.map((row) => row.map(csvCell).join(","))].join(
    "\r\n",
  );
  const blob = new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function copyText(value: string): Promise<void> {
  if (!value) throw new Error("没有可复制的内容");
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(textarea);
  if (!copied) throw new Error("复制失败，请手动选择文本");
}