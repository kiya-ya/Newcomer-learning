import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";

import { PageMeta } from "@/components/common/PageMeta";
import { supabase } from "@/lib/supabase";
import { formatAuthError, toDisplayAccount } from "@/lib/passwordAuth";

export default function MemberAccountRoute() {
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data, error }) => {
      if (!active) return;
      if (error || !data.user) {
        window.location.assign(`/admin/login?returnTo=${encodeURIComponent("/account")}`);
        return;
      }
      setEmail(data.user.email ?? "");
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleChangePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    if (password.length < 6) {
      setMessage({ type: "err", text: "新密码长度至少为 6 位" });
      return;
    }
    if (password !== confirm) {
      setMessage({ type: "err", text: "两次输入的密码不一致" });
      return;
    }
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) {
      setMessage({ type: "err", text: formatAuthError(error.message) });
      return;
    }
    setPassword("");
    setConfirm("");
    setMessage({ type: "ok", text: "密码已更新，下次登录请使用新密码" });
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    window.location.assign("/admin/login");
  }

  return (
    <main className="min-h-screen bg-[#FFF7F0] px-4 py-12 text-[#3D2733]">
      <div className="mx-auto max-w-xl rounded-3xl border border-hairline bg-white p-8 shadow-sm">
        <PageMeta title={"我的账户"} description={"查看账户信息并修改登录密码。"} />
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">我的账户</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              当前登录账号：<span className="font-medium text-foreground">{loading ? "…" : toDisplayAccount(email)}</span>
            </p>
          </div>
          <div className="flex gap-2">
            <Link to="/admin" className="rounded-lg border border-hairline px-3 py-1.5 text-xs font-medium hover:bg-accent">
              返回后台
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-lg border border-hairline px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
            >
              退出登录
            </button>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="mt-8 space-y-4 border-t border-hairline pt-6">
          <h2 className="text-base font-semibold">修改密码</h2>
          <div>
            <label htmlFor="new-password" className="mb-1.5 block text-sm font-medium">
              新密码
            </label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="至少 6 位字符"
              className="flex h-11 w-full rounded-xl border border-hairline px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              required
            />
          </div>
          <div>
            <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-medium">
              确认新密码
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="再次输入新密码"
              className="flex h-11 w-full rounded-xl border border-hairline px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              required
            />
          </div>

          {message ? (
            <p
              role="status"
              className={`rounded-xl px-3.5 py-2.5 text-sm ${
                message.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
              }`}
            >
              {message.text}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={saving || loading}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white hover:bg-brand-deep disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            保存新密码
          </button>
        </form>
      </div>
    </main>
  );
}
