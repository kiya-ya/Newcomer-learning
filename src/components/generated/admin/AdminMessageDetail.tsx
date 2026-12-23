import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaCheck, FaRegCopy, FaTrashAlt } from "react-icons/fa";
import { PageMeta } from "@/components/common/PageMeta";
import { PermissionGuard } from "wxz-web-builder-react-components/supabase-site-admin";
import type { AdminEntityConfig, AdminRecord } from "./adminTypes";
import { copyText, displayText, errorMessage, formatDateTime } from "./adminUtils";
import {
  AdminConfirmDialog,
  AdminLoading,
  AdminNotice,
  StatusPill,
  adminButtonDanger,
  adminButtonPrimary,
  adminButtonSecondary,
  adminInputClass,
} from "./adminUi";

export function AdminMessageDetail({ config }: { config: AdminEntityConfig }) {
  const { recordId = "" } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState<AdminRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [topic, setTopic] = useState("");
  const [status, setStatus] = useState("新留言");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!config.get) return;
    setLoading(true);
    setError("");
    try {
      const data = await config.get(recordId);
      setRecord(data);
      if (data) {
        setTopic(displayText(data.topic) === "—" ? "" : String(data.topic ?? ""));
        setStatus(displayText(data.status));
      }
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [config, recordId]);

  useEffect(() => {
    void load();
  }, [load]);

  const topicField = config.fields.find((field) => field.key === "topic");
  const statusField = config.fields.find((field) => field.key === "status");

  const save = async () => {
    if (!config.save) return;
    setSaving(true);
    setError("");
    try {
      await config.save({ topic: topic.trim() || null, status }, recordId);
      setNotice("留言信息已更新");
      await load();
    } catch (saveError) {
      setError(errorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const copyContact = async () => {
    if (!record) return;
    try {
      await copyText(String(record.contact ?? ""));
      setCopied(true);
      setNotice("联系方式已复制");
      window.setTimeout(() => setCopied(false), 2000);
    } catch (copyError) {
      setError(errorMessage(copyError));
    }
  };

  const remove = async () => {
    if (!config.remove) return;
    setBusy(true);
    setError("");
    try {
      await config.remove(recordId);
      navigate(config.listPath, { replace: true });
    } catch (removeError) {
      setError(errorMessage(removeError));
      setBusy(false);
    }
  };

  return (
    <PermissionGuard resource={config.permissionResource} action="read">
      <PageMeta title="联系留言详情" description="查看访客留言内容并维护处理状态。" />
      <section className="text-content-hi" data-route-wrapper="admin.managed.contact_message.detail">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE2E6] pb-4">
          <Link to={config.listPath} className="inline-flex items-center gap-2 text-[13px] text-content-mid transition hover:text-brand">
            <FaArrowLeft aria-hidden="true" />
            返回联系留言
          </Link>
          <PermissionGuard resource={config.permissionResource} action="update">
            <button type="button" className={adminButtonDanger} onClick={() => setConfirmOpen(true)}>
              <FaTrashAlt aria-hidden="true" />
              删除留言
            </button>
          </PermissionGuard>
        </div>

        <div className="mt-5 space-y-3">
          {error ? <AdminNotice tone="error" onClose={() => setError("")}>{error}</AdminNotice> : null}
          {notice ? <AdminNotice tone="success" onClose={() => setNotice("")}>{notice}</AdminNotice> : null}
        </div>

        {loading ? (
          <AdminLoading />
        ) : !record ? (
          <div className="mt-8 rounded-[12px] border border-[#EFE2E6] bg-white px-6 py-16 text-center">
            <p className="text-[15px] font-medium text-content-hi">留言不存在或已被删除</p>
            <Link to={config.listPath} className={`${adminButtonSecondary} mt-4`}>
              返回列表
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
            <article className="rounded-[12px] border border-[#EFE2E6] bg-white">
              <header className="border-b border-[#EFE2E6] px-5 py-5 sm:px-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium tracking-[0.16em] text-brand">访客留言</p>
                    <h1 className="mt-1 break-words text-[21px] font-semibold text-content-hi">
                      {displayText(record.topic) === "—" ? "未填写主题" : displayText(record.topic)}
                    </h1>
                    <p className="mt-1.5 text-[12px] text-content-mid">
                      {displayText(record.name)} · {formatDateTime(record.created_at)}
                    </p>
                  </div>
                  <StatusPill tone={record.status === "已处理" ? "success" : record.status === "处理中" ? "warning" : "brand"}>
                    {displayText(record.status)}
                  </StatusPill>
                </div>
              </header>
              <div className="px-5 py-6 sm:px-7">
                <p className="whitespace-pre-wrap break-words text-[14px] leading-7 text-content-hi">{displayText(record.message)}</p>
              </div>
              <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1E6E9] bg-[#FFFCFA] px-5 py-4 sm:px-7">
                <div className="min-w-0">
                  <p className="text-[11px] tracking-[0.08em] text-content-low">联系方式</p>
                  <p className="mt-1 break-all text-[14px] font-medium text-content-hi">{displayText(record.contact)}</p>
                </div>
                <button type="button" className={adminButtonSecondary} onClick={() => void copyContact()}>
                  {copied ? <FaCheck aria-hidden="true" /> : <FaRegCopy aria-hidden="true" />}
                  {copied ? "已复制" : "复制联系方式"}
                </button>
              </footer>
            </article>

            <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
              <div className="rounded-[12px] border border-[#EFE2E6] bg-white p-5">
                <h2 className="text-[15px] font-semibold text-content-hi">处理信息</h2>
                <label className="mt-4 block">
                  <span className="mb-1.5 block text-[12px] font-medium text-content-hi">留言主题</span>
                  <input
                    className={adminInputClass}
                    value={topic}
                    placeholder={topicField?.placeholder ?? "例如：合作咨询"}
                    onChange={(event) => setTopic(event.target.value)}
                    disabled={saving}
                  />
                </label>
                <label className="mt-3 block">
                  <span className="mb-1.5 block text-[12px] font-medium text-content-hi">处理状态</span>
                  <select className={adminInputClass} value={status} onChange={(event) => setStatus(event.target.value)} disabled={saving}>
                    {(statusField?.options ?? [{ label: "新留言", value: "新留言" }]).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <PermissionGuard resource={config.permissionResource} action="update">
                  <button type="button" className={`${adminButtonPrimary} mt-3 w-full`} onClick={() => void save()} disabled={saving}>
                    {saving ? "保存中" : "保存处理信息"}
                  </button>
                </PermissionGuard>
              </div>

              <div className="rounded-[12px] border border-[#EFE2E6] bg-white p-5">
                <h2 className="text-[15px] font-semibold text-content-hi">提交信息</h2>
                <dl className="mt-3 space-y-3 text-[12px]">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-content-low">留言编号</dt>
                    <dd className="break-all text-right text-content-mid">{displayText(record.id)}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-content-low">提交时间</dt>
                    <dd className="text-right text-content-mid">{formatDateTime(record.created_at)}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-content-low">更新时间</dt>
                    <dd className="text-right text-content-mid">{formatDateTime(record.updated_at)}</dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        )}

        <AdminConfirmDialog
          open={confirmOpen}
          title="删除留言"
          description={record ? `确认删除「${config.rowLabel(record)}」？删除后不再出现在列表中。` : ""}
          busy={busy}
          onConfirm={() => void remove()}
          onCancel={() => setConfirmOpen(false)}
        />
      </section>
    </PermissionGuard>
  );
}