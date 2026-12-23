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

function isRemoteImage(value: unknown): value is string {
  return typeof value === "string" && /^https?:\/\//i.test(value);
}

function receiptFromRecord(record: AdminRecord): string {
  const snapshot = displayText(record.answers);
  if (snapshot !== "—") return snapshot;
  return [
    "点点开黑入职申请回执",
    `提交编号：${displayText(record.id)}`,
    `提交时间：${formatDateTime(record.created_at)}`,
    "",
    `点点开黑UID：${displayText(record.name)}`,
    `微信二维码：${isRemoteImage(record.wechat) ? "已上传" : displayText(record.wechat)}`,
    `加入意愿：${displayText(record.willingness)}`,
    `补充说明：${displayText(record.message)}`,
  ].join("\n");
}

export function AdminReceiptDetail({ config }: { config: AdminEntityConfig }) {
  const { recordId = "" } = useParams();
  const navigate = useNavigate();
  const [record, setRecord] = useState<AdminRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [status, setStatus] = useState("新提交");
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
      if (data) setStatus(displayText(data.status));
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [config, recordId]);

  useEffect(() => {
    void load();
  }, [load]);

  const statusField = config.fields.find((field) => field.key === "status");

  const saveStatus = async () => {
    if (!config.save) return;
    setSaving(true);
    setError("");
    try {
      await config.save({ status }, recordId);
      setNotice("跟进状态已更新");
      await load();
    } catch (saveError) {
      setError(errorMessage(saveError));
    } finally {
      setSaving(false);
    }
  };

  const copyReceipt = async () => {
    if (!record) return;
    try {
      await copyText(receiptFromRecord(record));
      setCopied(true);
      setNotice("回执已复制到剪贴板");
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
      <PageMeta title="入职申请回执单" description="查看入职申请提交回执并更新跟进状态。" />
      <section className="text-content-hi" data-route-wrapper="admin.managed.survey_response.detail">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE2E6] pb-4">
          <Link to={config.listPath} className="inline-flex items-center gap-2 text-[13px] text-content-mid transition hover:text-brand">
            <FaArrowLeft aria-hidden="true" />
            返回入职申请记录
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={adminButtonSecondary} onClick={() => void copyReceipt()} disabled={!record}>
              {copied ? <FaCheck aria-hidden="true" /> : <FaRegCopy aria-hidden="true" />}
              {copied ? "已复制" : "复制回执"}
            </button>
            <PermissionGuard resource={config.permissionResource} action="update">
              <button type="button" className={adminButtonDanger} onClick={() => setConfirmOpen(true)}>
                <FaTrashAlt aria-hidden="true" />
                删除记录
              </button>
            </PermissionGuard>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {error ? <AdminNotice tone="error" onClose={() => setError("")}>{error}</AdminNotice> : null}
          {notice ? <AdminNotice tone="success" onClose={() => setNotice("")}>{notice}</AdminNotice> : null}
        </div>

        {loading ? (
          <AdminLoading />
        ) : !record ? (
          <div className="mt-8 rounded-[12px] border border-[#EFE2E6] bg-white px-6 py-16 text-center">
            <p className="text-[15px] font-medium text-content-hi">记录不存在或已被删除</p>
            <Link to={config.listPath} className={`${adminButtonSecondary} mt-4`}>
              返回列表
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
            <article className="overflow-hidden rounded-[12px] border border-[#EADDE1] bg-white">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-[#DFC9D0] bg-[#FFF7F0] px-5 py-5 sm:px-7">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.18em] text-brand">DIANDIAN KAIHEI</p>
                  <h1 className="mt-1 text-[22px] font-semibold tracking-tight text-content-hi">入职申请回执单</h1>
                  <p className="mt-1.5 text-[12px] text-content-mid">提交编号 {displayText(record.id)}</p>
                </div>
                <StatusPill tone={record.willingness === "愿意" ? "success" : record.willingness === "考虑中" ? "warning" : "neutral"}>
                  {displayText(record.willingness)}
                </StatusPill>
              </div>

              <div className="grid grid-cols-1 gap-px bg-[#F1E6E9] sm:grid-cols-2">
                {([
                  ["点点开黑UID", record.name],
                  ["微信二维码", record.wechat],
                  ["提交时间", formatDateTime(record.created_at)],
                  ["跟进状态", record.status],
                ] as Array<[string, unknown]>).map(([label, value]) => (
                  <div key={String(label)} className="bg-white px-5 py-4 sm:px-7">
                    <p className="text-[11px] tracking-[0.08em] text-content-low">{label}</p>
                    {label === "微信二维码" && isRemoteImage(value) ? (
                      <a
                        href={value}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-2 text-[13px] text-brand underline-offset-2 hover:underline"
                      >
                        <img
                          src={value}
                          alt="申请人微信二维码"
                          className="h-14 w-14 rounded border border-[#EADDE1] bg-white object-contain"
                        />
                        查看二维码
                      </a>
                    ) : (
                      <p className="mt-1 break-all text-[14px] font-medium text-content-hi">{displayText(value)}</p>
                    )}
                  </div>
                ))}
              </div>

              <div className="px-5 py-6 sm:px-7">
                <div className="flex items-center gap-3">
                  <span className="text-[12px] font-medium tracking-[0.12em] text-content-mid">回执内容</span>
                  <span className="h-px flex-1 bg-[#EFE2E6]" />
                </div>
                <pre className="mt-4 whitespace-pre-wrap break-words rounded-[10px] border border-[#F1E6E9] bg-[#FFFCFA] px-4 py-5 text-[13px] leading-7 text-content-hi">
                  {receiptFromRecord(record)}
                </pre>
                {record.message ? (
                  <div className="mt-5 rounded-[10px] border border-[#EFE2E6] px-4 py-3">
                    <p className="text-[11px] tracking-[0.08em] text-content-low">补充说明</p>
                    <p className="mt-1.5 text-[13px] leading-6 text-content-mid">{displayText(record.message)}</p>
                  </div>
                ) : null}
              </div>
            </article>

            <aside className="space-y-4 lg:sticky lg:top-4 lg:self-start">
              <div className="rounded-[12px] border border-[#EFE2E6] bg-white p-5">
                <h2 className="text-[15px] font-semibold text-content-hi">跟进处理</h2>
                <p className="mt-1 text-[12px] leading-5 text-content-mid">更新状态后，列表中的标记会同步变化。</p>
                <label className="mt-4 block">
                  <span className="mb-1.5 block text-[12px] font-medium text-content-hi">跟进状态</span>
                  <select className={adminInputClass} value={status} onChange={(event) => setStatus(event.target.value)} disabled={saving}>
                    {(statusField?.options ?? [{ label: "新提交", value: "新提交" }]).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <PermissionGuard resource={config.permissionResource} action="update">
                  <button type="button" className={`${adminButtonPrimary} mt-3 w-full`} onClick={() => void saveStatus()} disabled={saving}>
                    {saving ? "保存中" : "保存状态"}
                  </button>
                </PermissionGuard>
              </div>

              <div className="rounded-[12px] border border-[#EFE2E6] bg-white p-5">
                <h2 className="text-[15px] font-semibold text-content-hi">记录信息</h2>
                <dl className="mt-3 space-y-3 text-[12px]">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-content-low">提交来源</dt>
                    <dd className="text-right text-content-mid">{displayText(record.source)}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-content-low">创建时间</dt>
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
          title="删除入职申请"
          description={record ? `确认删除「${config.rowLabel(record)}」的回执记录？删除后不再出现在列表中。` : ""}
          busy={busy}
          onConfirm={() => void remove()}
          onCancel={() => setConfirmOpen(false)}
        />
      </section>
    </PermissionGuard>
  );
}