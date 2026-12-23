import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft, FaTrashAlt } from "react-icons/fa";
import { PageMeta } from "@/components/common/PageMeta";
import { PermissionGuard } from "wxz-web-builder-react-components/supabase-site-admin";
import { AdminEntityForm } from "./AdminEntityForm";
import { useAdminLookups } from "./useAdminLookups";
import type { AdminEntityConfig, AdminFormValues, AdminRecord } from "./adminTypes";
import { errorMessage } from "./adminUtils";
import { AdminConfirmDialog, AdminLoading, AdminNotice, StatusPill, adminButtonDanger, adminButtonSecondary } from "./adminUi";

export function AdminEntityDetail({ config }: { config: AdminEntityConfig }) {
  const { recordId = "" } = useParams();
  const navigate = useNavigate();
  const lookup = useAdminLookups(config);
  const [record, setRecord] = useState<AdminRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!config.get) return;
    setLoading(true);
    setError("");
    try {
      const data = await config.get(recordId);
      setRecord(data);
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [config, recordId]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async (values: AdminFormValues) => {
    if (!config.save) return;
    await config.save(values, recordId);
    setNotice("记录已更新");
    await load();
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
      <PageMeta title={`${config.singular}详情`} description={config.description} />
      <section className="text-content-hi" data-route-wrapper={`admin.managed.${config.key}.detail`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE2E6] pb-4">
          <Link to={config.listPath} className="inline-flex items-center gap-2 text-[13px] text-content-mid transition hover:text-brand">
            <FaArrowLeft aria-hidden="true" />
            返回{config.title}
          </Link>
          <div className="flex items-center gap-2">
            <StatusPill tone="brand">{config.singular}详情</StatusPill>
            <PermissionGuard resource={config.permissionResource} action="update">
              <button type="button" className={adminButtonDanger} onClick={() => setConfirmOpen(true)}>
                <FaTrashAlt aria-hidden="true" />
                删除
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
          <div className="mt-5 rounded-[12px] border border-[#EFE2E6] bg-white p-5 sm:p-7">
            <div className="mb-6">
              <h1 className="text-[21px] font-semibold text-content-hi">编辑{config.singular}</h1>
              <p className="mt-1 text-[13px] text-content-mid">记录编号 {String(record.id)}</p>
            </div>
            <AdminEntityForm
              fields={config.fields}
              optionsFor={lookup.optionsFor}
              initial={record}
              submitLabel="保存修改"
              onSubmit={save}
              onCancel={() => navigate(config.listPath)}
            />
          </div>
        )}

        <AdminConfirmDialog
          open={confirmOpen}
          title={`删除${config.singular}`}
          description={record ? `确认删除「${config.rowLabel(record)}」？删除后将不再显示在列表和前台。` : ""}
          busy={busy}
          onConfirm={() => void remove()}
          onCancel={() => setConfirmOpen(false)}
        />
      </section>
    </PermissionGuard>
  );
}