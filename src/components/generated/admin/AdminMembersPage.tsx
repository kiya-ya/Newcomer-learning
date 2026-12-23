import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaChevronLeft,
  FaChevronRight,
  FaKey,
  FaPlus,
  FaSearch,
  FaSyncAlt,
  FaTrashAlt,
  FaUserShield,
  FaUsers,
} from "react-icons/fa";
import {
  RbacAdminGuard,
  formatRbacError,
  useRbacContext,
  useRbacMembers,
  type RbacProfile,
  type RbacRole,
  type RbacUserRole,
} from "wxz-web-builder-react-components/supabase-rbac";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AdminConfirmDialog,
  AdminLoading,
  AdminNotice,
  StatusPill,
  adminButtonPrimary,
  adminButtonSecondary,
  adminInputClass,
} from "./adminUi";

type MemberRow = {
  profile: RbacProfile;
  assignments: RbacUserRole[];
  systemRole: RbacRole | null;
  businessRoles: RbacRole[];
};

function memberName(profile: RbacProfile) {
  return profile.full_name?.trim() || profile.email || profile.phone || "未命名成员";
}

function memberInitial(profile: RbacProfile) {
  return memberName(profile).slice(0, 1).toUpperCase();
}

function searchableText(row: MemberRow) {
  return [
    row.profile.full_name ?? "",
    row.profile.email ?? "",
    row.profile.phone ?? "",
    row.profile.id,
    ...row.businessRoles.map((role) => role.label),
    row.systemRole?.label ?? "",
  ]
    .join(" ")
    .toLowerCase();
}

function pageNumbers(current: number, total: number): number[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const set = new Set<number>([1, total, current - 1, current, current + 1]);
  const pages = [...set].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const result: number[] = [];
  pages.forEach((page, index) => {
    const previous = pages[index - 1];
    if (previous && page - previous > 1) result.push(-1);
    result.push(page);
  });
  return result;
}

export function AdminMembersPage() {
  return (
    <RbacAdminGuard
      loading={<AdminLoading />}
      unauthenticated={
        <section className="text-content-hi">
          <h1 className="text-[22px] font-semibold tracking-tight">成员管理</h1>
          <p className="mt-2 text-[14px] leading-6 text-content-mid">请先登录后台，再管理成员角色。</p>
          <Link to="/admin/login" className={`${adminButtonPrimary} mt-4`}>
            前往登录
          </Link>
        </section>
      }
      denied={
        <section className="text-content-hi">
          <h1 className="text-[22px] font-semibold tracking-tight">成员管理</h1>
          <p className="mt-2 text-[14px] leading-6 text-content-mid">
            当前账号没有成员管理权限，仅超级管理员可以查看和调整成员角色。
          </p>
          <Link to="/admin" className={`${adminButtonSecondary} mt-4`}>
            返回后台首页
          </Link>
        </section>
      }
      error={(error, retry) => (
        <section className="text-content-hi">
          <h1 className="text-[22px] font-semibold tracking-tight">成员管理</h1>
          <div className="mt-4">
            <AdminNotice tone="error">{formatRbacError(error)}</AdminNotice>
          </div>
          <button type="button" className={`${adminButtonSecondary} mt-4`} onClick={retry}>
            <FaSyncAlt aria-hidden="true" />
            重新加载
          </button>
        </section>
      )}
    >
      <MembersWorkspace />
    </RbacAdminGuard>
  );
}

function MembersWorkspace() {
  const { profiles, roles, userRoles, rootOrg, status, error, refresh } = useRbacMembers();
  const { client } = useRbacContext();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignUserId, setAssignUserId] = useState("");
  const [assignRoleId, setAssignRoleId] = useState("");
  const [assignError, setAssignError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState<MemberRow | null>(null);
  const [revoking, setRevoking] = useState(false);

  const roleMap = useMemo(() => new Map(roles.map((role) => [role.id, role])), [roles]);
  const systemRole = useMemo(() => roles.find((role) => role.is_system) ?? null, [roles]);
  const defaultRoleId = useMemo(
    () => roles.find((role) => role.is_default)?.id ?? roles.find((role) => !role.is_system)?.id ?? "",
    [roles],
  );
  const sortedRoles = useMemo(
    () => [...roles].sort((a, b) => Number(b.is_system) - Number(a.is_system) || a.label.localeCompare(b.label, "zh-CN")),
    [roles],
  );

  const rows = useMemo(() => {
    const byUser = new Map<string, RbacUserRole[]>();
    userRoles.forEach((assignment) => {
      const current = byUser.get(assignment.user_id) ?? [];
      current.push(assignment);
      byUser.set(assignment.user_id, current);
    });

    return profiles.map<MemberRow>((profile) => {
      const assignments = byUser.get(profile.id) ?? [];
      const assignedRoles = assignments
        .map((assignment) => roleMap.get(assignment.role_id))
        .filter((role): role is RbacRole => Boolean(role));
      return {
        profile,
        assignments,
        systemRole: assignedRoles.find((role) => role.is_system) ?? null,
        businessRoles: assignedRoles.filter((role) => !role.is_system),
      };
    });
  }, [profiles, userRoles, roleMap]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const next = keyword ? rows.filter((row) => searchableText(row).includes(keyword)) : rows;
    return [...next].sort((a, b) => {
      if (Boolean(a.systemRole) !== Boolean(b.systemRole)) return a.systemRole ? -1 : 1;
      return memberName(a.profile).localeCompare(memberName(b.profile), "zh-CN");
    });
  }, [rows, search]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const systemCount = rows.filter((row) => row.systemRole).length;
  const businessRoleCount = roles.filter((role) => !role.is_system).length;

  const targetRow = rows.find((row) => row.profile.id === assignUserId) ?? null;
  const selectedRole = roleMap.get(assignRoleId) ?? null;

  const resetFeedback = () => {
    setNotice("");
    setActionError("");
  };

  const openAssign = (profile?: RbacProfile, role?: RbacRole) => {
    resetFeedback();
    setAssignUserId(profile?.id ?? "");
    setAssignRoleId(role?.id ?? defaultRoleId);
    setAssignError("");
    setAssignOpen(true);
  };

  const handleAssign = async () => {
    setAssignError("");
    const profile = profiles.find((item) => item.id === assignUserId);
    const role = roleMap.get(assignRoleId);
    if (!profile) {
      setAssignError("请选择要分配角色的成员");
      return;
    }
    if (!role) {
      setAssignError("请选择要分配的角色");
      return;
    }
    if (!rootOrg) {
      setAssignError("未读取到根组织，暂时无法分配角色");
      return;
    }

    const assignments = userRoles.filter((assignment) => assignment.user_id === profile.id);
    const hasSystemRole = assignments.some((assignment) => roleMap.get(assignment.role_id)?.is_system);
    if (role.is_system && hasSystemRole) {
      setAssignError("该成员已经是超级管理员，无需重复设置");
      return;
    }
    if (!role.is_system && hasSystemRole) {
      setAssignError("该成员已是超级管理员，成员页不支持直接降级");
      return;
    }

    setSubmitting(true);
    try {
      if (role.is_system) {
        await client.assignUserRole({ user_id: profile.id, role_id: role.id, org_id: rootOrg.id });
        const businessAssignments = assignments.filter((assignment) => !roleMap.get(assignment.role_id)?.is_system);
        for (const assignment of businessAssignments) {
          await client.revokeUserRole({
            user_id: assignment.user_id,
            role_id: assignment.role_id,
            org_id: assignment.org_id ?? undefined,
          });
        }
        setNotice(`已将 ${memberName(profile)} 设为超级管理员`);
      } else {
        const businessAssignments = assignments.filter((assignment) => !roleMap.get(assignment.role_id)?.is_system);
        for (const assignment of businessAssignments) {
          await client.revokeUserRole({
            user_id: assignment.user_id,
            role_id: assignment.role_id,
            org_id: assignment.org_id ?? undefined,
          });
        }
        await client.assignUserRole({ user_id: profile.id, role_id: role.id, org_id: rootOrg.id });
        setNotice(`已为 ${memberName(profile)} 分配「${role.label}」`);
      }
      await refresh();
      setAssignOpen(false);
    } catch (assignFailure) {
      setAssignError(formatRbacError(assignFailure));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevoke = async () => {
    if (!revokeTarget) return;
    const assignments = revokeTarget.assignments.filter(
      (assignment) => !roleMap.get(assignment.role_id)?.is_system,
    );
    if (assignments.length === 0) {
      setRevokeTarget(null);
      return;
    }

    setRevoking(true);
    setActionError("");
    try {
      for (const assignment of assignments) {
        await client.revokeUserRole({
          user_id: assignment.user_id,
          role_id: assignment.role_id,
          org_id: assignment.org_id ?? undefined,
        });
      }
      await refresh();
      setNotice(`已移除 ${memberName(revokeTarget.profile)} 的业务角色`);
      setRevokeTarget(null);
    } catch (revokeFailure) {
      setActionError(formatRbacError(revokeFailure));
    } finally {
      setRevoking(false);
    }
  };

  return (
    <section className="text-content-hi" data-route-wrapper="admin.rbac.members">
      <header className="flex flex-col gap-4 border-b border-[#EFE2E6] pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[22px] font-semibold tracking-tight text-content-hi">成员管理</h1>
            <StatusPill tone="brand">{rows.length} 位成员</StatusPill>
          </div>
          <p className="mt-1.5 max-w-[720px] text-[13px] leading-6 text-content-mid">
            查看已注册成员并调整角色。授予超级管理员后，该成员拥有全部后台权限，可进入角色与权限页面。
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button type="button" className={adminButtonSecondary} onClick={() => void refresh()} disabled={status === "loading"}>
            <FaSyncAlt className={status === "loading" ? "animate-spin" : ""} aria-hidden="true" />
            刷新
          </button>
          <button
            type="button"
            className={adminButtonPrimary}
            onClick={() => openAssign()}
            disabled={profiles.length === 0 || roles.length === 0}
          >
            <FaPlus aria-hidden="true" />
            分配角色
          </button>
        </div>
      </header>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-[10px] border border-[#EFE2E6] bg-[#FBF7F8] px-4 py-3">
          <div className="flex items-center gap-2 text-[12px] text-content-mid">
            <FaUsers className="text-[13px] text-brand" aria-hidden="true" />
            已注册成员
          </div>
          <p className="mt-1 text-[24px] font-semibold leading-8 text-content-hi">{rows.length}</p>
        </div>
        <div className="rounded-[10px] border border-brand/15 bg-brand/[0.04] px-4 py-3">
          <div className="flex items-center gap-2 text-[12px] text-content-mid">
            <FaUserShield className="text-[13px] text-brand" aria-hidden="true" />
            超级管理员
          </div>
          <p className="mt-1 text-[24px] font-semibold leading-8 text-brand-deep">{systemCount}</p>
        </div>
        <div className="rounded-[10px] border border-[#EFE2E6] bg-[#FBF7F8] px-4 py-3">
          <div className="flex items-center gap-2 text-[12px] text-content-mid">
            <FaKey className="text-[13px] text-brand" aria-hidden="true" />
            业务角色
          </div>
          <p className="mt-1 text-[24px] font-semibold leading-8 text-content-hi">{businessRoleCount}</p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {error ? <AdminNotice tone="error">{formatRbacError(error)}</AdminNotice> : null}
        {actionError ? <AdminNotice tone="error" onClose={() => setActionError("")}>{actionError}</AdminNotice> : null}
        {notice ? <AdminNotice tone="success" onClose={() => setNotice("")}>{notice}</AdminNotice> : null}
      </div>

      <div className="mt-4 border-y border-[#EFE2E6] bg-[#FBF7F8] px-4 py-3">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(220px,360px)_minmax(0,1fr)] lg:items-center">
          <label className="relative block min-w-0">
            <FaSearch
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-content-low"
              aria-hidden="true"
            />
            <input
              className={`${adminInputClass} !w-full pl-9`}
              placeholder="搜索姓名、邮箱、手机号或角色"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </label>
          <div className="flex min-w-0 flex-wrap items-center gap-2 lg:justify-end">
            <span className="text-[12px] text-content-low">系统角色与业务角色均可在此分配</span>
            <button
              type="button"
              className="!min-h-0 shrink-0 !border-0 !bg-transparent !p-0 text-[13px] text-content-mid underline decoration-[#DCCCD2] underline-offset-4 transition hover:text-brand"
              onClick={() => setSearch("")}
            >
              重置搜索
            </button>
          </div>
        </div>
      </div>

      {status === "loading" ? (
        <AdminLoading />
      ) : (
        <div className="overflow-x-auto overflow-y-hidden border-b border-[#EFE2E6]">
          <table className="w-full min-w-[980px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#EFE2E6] bg-white text-[12px] font-medium text-content-mid">
                <th className="px-4 py-3 font-medium">成员</th>
                <th className="px-3 py-3 font-medium">联系方式</th>
                <th className="px-3 py-3 font-medium">角色</th>
                <th className="px-3 py-3 font-medium">权限范围</th>
                <th className="sticky right-0 w-[230px] bg-white px-4 py-3 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-16 text-center text-[14px] text-content-low">
                    {search ? "没有匹配的成员" : "暂未读取到已注册成员"}
                  </td>
                </tr>
              ) : (
                pageRows.map((row) => (
                  <tr key={row.profile.id} className="border-b border-[#F4E9EC] bg-white transition hover:bg-[#FFF9FA]">
                    <td className="px-4 py-3 align-top">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[14px] font-semibold text-brand-deep">
                          {memberInitial(row.profile)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-content-hi">{memberName(row.profile)}</span>
                            {row.systemRole ? <StatusPill tone="brand">超级管理员</StatusPill> : null}
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-content-low" title={row.profile.id}>
                            ID {row.profile.id}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 align-top">
                      <div className="space-y-0.5 text-content-mid">
                        <p>{row.profile.email || "未填写邮箱"}</p>
                        <p className="text-[12px] text-content-low">{row.profile.phone || "未填写手机号"}</p>
                      </div>
                    </td>
                    <td className="px-3 py-3 align-top">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {row.systemRole ? <StatusPill tone="brand">{row.systemRole.label}</StatusPill> : null}
                        {row.businessRoles.length > 0 ? (
                          row.businessRoles.map((role) => (
                            <StatusPill key={role.id} tone={role.is_default ? "success" : "neutral"}>
                              {role.label}
                            </StatusPill>
                          ))
                        ) : !row.systemRole ? (
                          <span className="text-content-low">未分配</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-3 py-3 align-top text-content-mid">
                      {row.systemRole ? "全部后台权限" : row.businessRoles.length > 0 ? "按角色配置" : "仅访问前台"}
                    </td>
                    <td className="sticky right-0 bg-white px-4 py-3 text-right align-top">
                      <div className="flex items-center justify-end gap-2">
                        {row.systemRole ? (
                          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[12px] text-content-low">
                            <FaUserShield aria-hidden="true" />
                            系统角色受保护
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="inline-flex !min-h-0 shrink-0 items-center gap-1 whitespace-nowrap !border-0 !bg-transparent !px-1 !py-1 !font-normal text-brand transition hover:text-brand-deep"
                              onClick={() => openAssign(row.profile, systemRole ?? undefined)}
                            >
                              <FaUserShield aria-hidden="true" />
                              设为超级管理员
                            </button>
                            {row.businessRoles.length > 0 ? (
                              <button
                                type="button"
                                className="inline-flex !min-h-0 shrink-0 items-center gap-1 whitespace-nowrap !border-0 !bg-transparent !px-1 !py-1 !font-normal text-magenta transition hover:text-brand-deep"
                                onClick={() => setRevokeTarget(row)}
                              >
                                <FaTrashAlt aria-hidden="true" />
                                移除
                              </button>
                            ) : null}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <footer className="mt-4 flex flex-col gap-3 text-[13px] text-content-mid sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span>共 {filtered.length} 位</span>
          <select
            className="!min-h-0 !w-[124px] rounded-[6px] border border-[#E4D3D9] bg-white px-2 text-[13px]"
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value));
              setPage(1);
            }}
            aria-label="每页成员数"
          >
            {[10, 20, 50].map((size) => (
              <option key={size} value={size}>
                每页 {size} 位
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="inline-flex !min-h-0 h-8 w-8 !p-0 items-center justify-center rounded-[6px] border border-[#E4D3D9] bg-white transition hover:border-brand/40 disabled:opacity-40"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={safePage <= 1}
            aria-label="上一页"
          >
            <FaChevronLeft aria-hidden="true" />
          </button>
          {pageNumbers(safePage, pageCount).map((item, index) =>
            item === -1 ? (
              <span key={`gap-${index}`} className="px-1 text-content-low">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className={`!min-h-0 h-8 min-w-8 !px-2 rounded-[6px] border transition ${
                  item === safePage
                    ? "border-brand bg-brand text-white"
                    : "border-[#E4D3D9] bg-white text-content-mid hover:border-brand/40"
                }`}
                onClick={() => setPage(item)}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            className="inline-flex !min-h-0 h-8 w-8 !p-0 items-center justify-center rounded-[6px] border border-[#E4D3D9] bg-white transition hover:border-brand/40 disabled:opacity-40"
            onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
            disabled={safePage >= pageCount}
            aria-label="下一页"
          >
            <FaChevronRight aria-hidden="true" />
          </button>
        </div>
      </footer>

      <Dialog
        open={assignOpen}
        onOpenChange={(next) => {
          if (!next && !submitting) {
            setAssignOpen(false);
            setAssignError("");
          }
        }}
      >
        <DialogContent className="max-w-[520px] border-[#E4D3D9] bg-white">
          <DialogHeader>
            <DialogTitle className="text-[19px] text-content-hi">分配成员角色</DialogTitle>
            <DialogDescription className="text-[13px] leading-6 text-content-mid">
              选择成员与角色。超级管理员为系统角色，拥有全部后台权限；普通成员按业务角色的资源权限进入后台。
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {assignError ? <AdminNotice tone="error">{assignError}</AdminNotice> : null}

            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-content-hi">成员</span>
              <select
                className={`${adminInputClass} !w-full`}
                value={assignUserId}
                onChange={(event) => setAssignUserId(event.target.value)}
                disabled={submitting}
              >
                <option value="">请选择成员</option>
                {filtered.map((row) => (
                  <option key={row.profile.id} value={row.profile.id}>
                    {memberName(row.profile)} · {row.profile.email || row.profile.phone || row.profile.id.slice(0, 8)}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[13px] font-medium text-content-hi">角色</span>
              <select
                className={`${adminInputClass} !w-full`}
                value={assignRoleId}
                onChange={(event) => setAssignRoleId(event.target.value)}
                disabled={submitting}
              >
                <option value="">请选择角色</option>
                {sortedRoles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.label}
                    {role.is_system ? "（系统角色·全部权限）" : role.is_default ? "（默认角色）" : ""}
                  </option>
                ))}
              </select>
            </label>

            {targetRow ? (
              <div className="rounded-[8px] border border-[#EFE2E6] bg-[#FBF7F8] px-3.5 py-3 text-[12px] leading-6 text-content-mid">
                当前角色：
                <span className="ml-1 font-medium text-content-hi">
                  {targetRow.systemRole?.label ??
                    (targetRow.businessRoles.length > 0
                      ? targetRow.businessRoles.map((role) => role.label).join("、")
                      : "未分配")}
                </span>
                {targetRow.systemRole ? "。系统角色受保护，不能在成员页撤销或降级。" : "。"}
              </div>
            ) : null}

            {selectedRole?.is_system ? (
              <div className="rounded-[8px] border border-brand/20 bg-brand/[0.05] px-3.5 py-3 text-[12px] leading-6 text-brand-deep">
                超级管理员可查看和维护全部业务数据，并可管理角色、权限与成员。授予后原业务角色会被移除。
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                className={adminButtonSecondary}
                onClick={() => setAssignOpen(false)}
                disabled={submitting}
              >
                取消
              </button>
              <button type="button" className={adminButtonPrimary} onClick={() => void handleAssign()} disabled={submitting}>
                {submitting ? "正在保存" : "确认分配"}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AdminConfirmDialog
        open={Boolean(revokeTarget)}
        title="移除业务角色"
        description={
          revokeTarget
            ? `将移除 ${memberName(revokeTarget.profile)} 的“${revokeTarget.businessRoles
                .map((role) => role.label)
                .join("、")}”角色。移除后该成员将失去对应后台权限，但账号仍可登录前台。`
            : ""
        }
        confirmLabel="确认移除"
        busy={revoking}
        onCancel={() => setRevokeTarget(null)}
        onConfirm={() => void handleRevoke()}
      />
    </section>
  );
}