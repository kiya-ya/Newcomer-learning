import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";

import { supabase } from "@/lib/supabase";
import { formatAuthError, toAccountEmail } from "@/lib/passwordAuth";

interface PasswordLoginPageProps {
  defaultReturnTo?: string;
  title?: string;
  description?: string;
}

function sanitizeReturnTo(raw: string | null, fallback: string): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return fallback;
  return raw;
}

export default function PasswordLoginPage({
  defaultReturnTo = "/admin",
  title = "点点开黑学习中心",
  description = "使用管理员分配的账号和密码登录后台。",
}: PasswordLoginPageProps) {
  const [account, setAccount] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const params = new URLSearchParams(window.location.search);
  const returnTo = sanitizeReturnTo(params.get("returnTo"), defaultReturnTo);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!account.trim() || !password) {
      setError("请输入账号和密码");
      return;
    }
    setSubmitting(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: toAccountEmail(account),
        password,
      });
      if (authError) {
        setError(formatAuthError(authError.message));
        setSubmitting(false);
        return;
      }
      window.location.assign(returnTo);
    } catch (err) {
      setError(formatAuthError(err instanceof Error ? err.message : ""));
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FFF7F0] px-4 py-12 text-[#3D2733] flex items-center justify-center">
      <div className="w-full max-w-md rounded-3xl border border-hairline bg-white p-8 shadow-sm">
        <div className="mb-6">
          <div className="inline-flex items-center rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-brand-deep">
            管理后台
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{description}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" data-route-wrapper="password.login">
          <div>
            <label htmlFor="account" className="mb-1.5 block text-sm font-medium">
              账号
            </label>
            <input
              id="account"
              type="text"
              autoComplete="username"
              placeholder="请输入账号"
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-hairline bg-background px-3.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
              密码
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="请输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-hairline bg-background px-3.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
              required
            />
          </div>

          {error ? (
            <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-600">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white transition hover:bg-brand-deep disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            登录
          </button>
        </form>
      </div>
    </main>
  );
}
