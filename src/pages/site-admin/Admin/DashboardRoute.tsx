import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PermissionGuard } from "wxz-web-builder-react-components/supabase-site-admin";

import { PageMeta } from "@/components/common/PageMeta";
import { supabase } from "@/lib/supabase";

const MODULES = [
  { key: "survey_response", label: "入职申请记录", to: "/admin/managed/survey_response", table: "survey_responses", desc: "查看新人报名回执、更新跟进状态" },
  { key: "course", label: "课程管理", to: "/admin/managed/course", table: "courses", desc: "维护课程信息、封面与视频地址" },
  { key: "lesson", label: "课时管理", to: "/admin/managed/lesson", table: "lessons", desc: "管理课程下的课时与视频" },
  { key: "course_category", label: "课程分类", to: "/admin/managed/course_category", table: "course_categories", desc: "调整课程分类与排序" },
  { key: "survey_question", label: "入职申请题库", to: "/admin/managed/survey_question", table: "survey_questions", desc: "维护报名表单中的资格问题" },
  { key: "contact_message", label: "联系留言", to: "/admin/managed/contact_message", table: "contact_messages", desc: "查看用户提交的留言与联系方式" },
];

export default function AdminDashboardRoute() {
  const [counts, setCounts] = useState<Record<string, number | null>>({});

  useEffect(() => {
    let active = true;
    Promise.all(
      MODULES.map(async (m) => {
        const { count, error } = await supabase
          .from(m.table)
          .select("id", { count: "exact", head: true })
          .eq("is_deleted", false);
        return [m.key, error ? null : (count ?? 0)] as const;
      }),
    ).then((entries) => {
      if (active) setCounts(Object.fromEntries(entries));
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <PermissionGuard resource="site_admin" action="access">
      <div className="space-y-6 p-1" data-route-wrapper="admin.dashboard">
        <PageMeta title={"后台概览"} description={"站点运营后台概览。"} />
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-white p-6">
          <div>
            <h1 className="text-xl font-bold text-[#3D2733]">新人学习中心后台</h1>
            <p className="mt-1 text-sm text-muted-foreground">欢迎回来。点击下方卡片进入对应业务模块管理。</p>
          </div>
          <Link to="/account" className="rounded-xl border border-hairline px-4 py-2 text-sm font-medium text-brand-deep hover:bg-brand-soft/40">
            账户与修改密码
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <Link
              key={m.key}
              to={m.to}
              className="group rounded-2xl border border-hairline bg-white p-5 transition hover:border-brand/50 hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">{m.label}</span>
                <span className="text-2xl font-bold text-brand">
                  {counts[m.key] === undefined || counts[m.key] === null ? "—" : counts[m.key]}
                </span>
              </div>
              <p className="mt-3 text-sm text-[#3D2733]">{m.desc}</p>
              <span className="mt-4 inline-block text-xs font-medium text-brand-deep group-hover:underline">
                进入管理 →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </PermissionGuard>
  );
}
