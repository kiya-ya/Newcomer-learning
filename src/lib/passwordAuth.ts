export const ACCOUNT_EMAIL_DOMAIN = "ddkh.local";

export function toAccountEmail(account: string): string {
  const trimmed = account.trim();
  if (trimmed.includes("@")) return trimmed.toLowerCase();
  return `${trimmed.toLowerCase()}@${ACCOUNT_EMAIL_DOMAIN}`;
}

export function toDisplayAccount(email?: string | null): string {
  if (!email) return "";
  const suffix = `@${ACCOUNT_EMAIL_DOMAIN}`;
  if (email.toLowerCase().endsWith(suffix)) return email.slice(0, -suffix.length);
  return email;
}

export function formatAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) return "账号或密码错误，请重新输入";
  if (lower.includes("user already registered")) return "该账号已被注册";
  if (lower.includes("password should be at least")) return "密码长度至少为 6 位";
  if (lower.includes("same password")) return "新密码不能与当前密码相同";
  if (lower.includes("email not confirmed")) return "该账号尚未完成邮箱确认，请联系管理员确认后再登录";
  if (lower.includes("network")) return "网络连接异常，请稍后重试";
  return message || "操作失败，请稍后重试";
}
