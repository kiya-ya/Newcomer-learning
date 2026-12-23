import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaEdit,
  FaFileAlt,
  FaPlus,
  FaSearch,
  FaSyncAlt,
  FaTrashAlt,
} from "react-icons/fa";
import { PageMeta } from "@/components/common/PageMeta";
import { PermissionGuard } from "wxz-web-builder-react-components/supabase-site-admin";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdminLookups } from "./useAdminLookups";
import { AdminEntityForm } from "./AdminEntityForm";
import type { AdminColumn, AdminEntityConfig, AdminRecord } from "./adminTypes";
import { dateKey, displayText, downloadCsv, errorMessage, formatDateTime, textValue } from "./adminUtils";
import {
  AdminConfirmDialog,
  AdminLoading,
  AdminNotice,
  StatusPill,
  adminButtonPrimary,
  adminButtonSecondary,
  adminInputClass,
} from "./adminUi";

type SortState = { key: string; direction: "asc" | "desc" };

function searchableText(record: AdminRecord, config: AdminEntityConfig, lookup: ReturnType<typeof useAdminLookups>) {
  if (config.searchText) return config.searchText(record, lookup.context);
  return (config.searchFields ?? [])
    .map((key) => textValue(record[key]))
    .join(" ");
}

function sortValue(record: AdminRecord, column: AdminColumn, lookup: ReturnType<typeof useAdminLookups>) {
  if (column.sortValue) return column.sortValue(record, lookup.context);
  const value = record[column.key];
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "number") return value;
  return textValue(value);
}

function compareValues(a: string | number | boolean | null, b: string | number | boolean | null) {
  if (a === b) return 0;
  if (a === null || a === undefined || a === "") return -1;
  if (b === null || b === undefined || b === "") return 1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "zh-CN", { numeric: true });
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

export function AdminDataTable({ config }: { config: AdminEntityConfig }) {
  const lookup = useAdminLookups(config);
  const [records, setRecords] = useState<AdminRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<SortState>(config.defaultSort);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<AdminRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminRecord | null>(null);
  const [batchOpen, setBatchOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await config.list();
      setRecords(data);
      setSelected((current) => {
        const ids = new Set(data.map((item) => String(item.id)));
        return new Set([...current].filter((id) => ids.has(id)));
      });
    } catch (loadError) {
      setError(errorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [config]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [search, dateFrom, dateTo, filterValues, pageSize]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const from = dateFrom;
    const to = dateTo;

    return records.filter((record) => {
      if (keyword && !searchableText(record, config, lookup).toLowerCase().includes(keyword)) return false;

      const stamp = dateKey(record.created_at ?? record.updated_at);
      if (from && (!stamp || stamp < from)) return false;
      if (to && (!stamp || stamp > to)) return false;

      for (const [key, expected] of Object.entries(filterValues)) {
        if (!expected) continue;
        const actual = textValue(record[key]);
        if (actual !== expected) return false;
      }

      return true;
    });
  }, [records, search, dateFrom, dateTo, filterValues, config, lookup]);

  const sorted = useMemo(() => {
    const next = [...filtered];
    const column = config.columns.find((item) => item.key === sort.key);
    next.sort((a, b) => {
      const left = column ? sortValue(a, column, lookup) : textValue(a[sort.key]);
      const right = column ? sortValue(b, column, lookup) : textValue(b[sort.key]);
      const result = compareValues(left, right);
      return sort.direction === "asc" ? result : -result;
    });
    return next;
  }, [filtered, sort, config, lookup]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);
  const pageIds = pageRows.map((record) => String(record.id));
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selected.has(id));

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const toggleRow = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePage = () => {
    setSelected((current) => {
      const next = new Set(current);
      if (allPageSelected) pageIds.forEach((id) => next.delete(id));
      else pageIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const exportRows = () => {
    const source = selected.size > 0 ? sorted.filter((record) => selected.has(String(record.id))) : sorted;
    const rows = source.map((record) => {
      const row = config.exportRow ? config.exportRow(record, lookup.context) : record;
      return config.exportColumns.map((column) => row[column.key]);
    });
    downloadCsv(
      `${config.key}-${dateKey(new Date().toISOString()) || "export"}.csv`,
      config.exportColumns.map((column) => column.label),
      rows,
    );
    setNotice(`已导出 ${source.length} 条记录`);
  };

  const removeOne = async () => {
    if (!deleteTarget || !config.remove) return;
    setBusy(true);
    setError("");
    try {
      await config.remove(String(deleteTarget.id));
      setDeleteTarget(null);
      setNotice("记录已删除");
      await load();
    } catch (removeError) {
      setError(errorMessage(removeError));
    } finally {
      setBusy(false);
    }
  };

  const removeBatch = async () => {
    if (!config.remove) return;
    setBusy(true);
    setError("");
    const ids = [...selected];
    let failed = 0;
    for (const id of ids) {
      try {
        await config.remove(id);
      } catch {
        failed += 1;
      }
    }
    setBusy(false);
    setBatchOpen(false);
    setSelected(new Set());
    setNotice(failed > 0 ? `已删除 ${ids.length - failed} 条，${failed} 条删除失败` : `已删除 ${ids.length} 条记录`);
    await load();
  };

  const saveForm = async (values: Parameters<NonNullable<AdminEntityConfig["save"]>>[0], id?: string) => {
    if (!config.save) return;
    await config.save(values, id);
    setCreateOpen(false);
    setEditing(null);
    setNotice(id ? "记录已更新" : "记录已新增");
    await load();
  };

  const renderCell = (record: AdminRecord, column: AdminColumn) => {
    if (column.render) return column.render(record, lookup.context);
    const value = record[column.key];
    if (typeof value === "boolean") {
      return value ? <StatusPill tone="success">是</StatusPill> : <StatusPill>否</StatusPill>;
    }
    if (column.key.endsWith("_at")) return <span className="text-content-mid">{formatDateTime(value)}</span>;
    return <span className="text-content-mid">{displayText(value)}</span>;
  };

  return (
    <PermissionGuard resource={config.permissionResource} action="read">
      <PageMeta title={config.title} description={config.description} />
      <section className="text-content-hi" data-route-wrapper={`admin.managed.${config.key}.list`}>
        <header className="flex flex-col gap-4 border-b border-[#EFE2E6] pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[22px] font-semibold tracking-tight text-content-hi">{config.title}</h1>
              <StatusPill tone="brand">{sorted.length} 条</StatusPill>
            </div>
            <p className="mt-1.5 max-w-[680px] text-[13px] leading-6 text-content-mid">{config.description}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button type="button" className={adminButtonSecondary} onClick={() => void load()} disabled={loading}>
              <FaSyncAlt className={loading ? "animate-spin" : ""} aria-hidden="true" />
              刷新
            </button>
            <button type="button" className={adminButtonSecondary} onClick={exportRows} disabled={sorted.length === 0}>
              <FaDownload aria-hidden="true" />
              导出
            </button>
            {config.canCreate ? (
              <PermissionGuard resource={config.permissionResource} action="create">
                <button type="button" className={adminButtonPrimary} onClick={() => setCreateOpen(true)}>
                  <FaPlus aria-hidden="true" />
                  新增{config.singular}
                </button>
              </PermissionGuard>
            ) : null}
          </div>
        </header>

        <div className="mt-5 space-y-3">
          {error ? <AdminNotice tone="error" onClose={() => setError("")}>{error}</AdminNotice> : null}
          {notice ? <AdminNotice tone="success" onClose={() => setNotice("")}>{notice}</AdminNotice> : null}
        </div>

        <div className="mt-4 border-y border-[#EFE2E6] bg-[#FBF7F8] px-4 py-3">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(220px,360px)_minmax(0,1fr)] lg:items-center">
            <label className="relative block min-w-0">
              <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-content-low" aria-hidden="true" />
              <input
                className={`${adminInputClass} !w-full pl-9`}
                placeholder={config.searchPlaceholder}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <div className="flex min-w-0 flex-wrap items-center gap-2 lg:justify-end">
              <label className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[12px] text-content-mid">
                <span>创建时间</span>
                <input className={`${adminInputClass} !w-[148px] shrink-0`} type="date" value={dateFrom} onChange={(event) => setDateFrom(event.target.value)} />
              </label>
              <span className="shrink-0 text-[12px] text-content-low">至</span>
              <input className={`${adminInputClass} !w-[148px] shrink-0`} type="date" value={dateTo} onChange={(event) => setDateTo(event.target.value)} />
              {config.filters?.map((filter) => (
                <select
                  key={filter.key}
                  className={`${adminInputClass} !w-[150px] shrink-0`}
                  value={filterValues[filter.key] ?? ""}
                  onChange={(event) =>
                    setFilterValues((current) => ({ ...current, [filter.key]: event.target.value }))
                  }
                  aria-label={filter.label}
                >
                  <option value="">全部{filter.label}</option>
                  {filter.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ))}
              <button
                type="button"
                className="!min-h-0 shrink-0 !border-0 !bg-transparent !p-0 text-[13px] text-content-mid underline decoration-[#DCCCD2] underline-offset-4 transition hover:text-brand"
                onClick={() => {
                  setSearch("");
                  setDateFrom("");
                  setDateTo("");
                  setFilterValues({});
                }}
              >
                重置筛选
              </button>
            </div>
          </div>
          {selected.size > 0 ? (
            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#EFE2E6] pt-3 text-[13px] text-content-mid">
              <span>已选择 {selected.size} 条</span>
              <button
                type="button"
                className="!min-h-0 !border-0 !bg-transparent !p-0 text-magenta underline underline-offset-4"
                onClick={() => setBatchOpen(true)}
                disabled={busy}
              >
                批量删除
              </button>
              <button
                type="button"
                className="!min-h-0 !border-0 !bg-transparent !p-0 underline underline-offset-4"
                onClick={() => setSelected(new Set())}
              >
                取消选择
              </button>
            </div>
          ) : null}
        </div>

        {loading ? (
          <AdminLoading />
        ) : (
          <div className="overflow-x-auto overflow-y-hidden border-b border-[#EFE2E6]">
            <table className="w-full min-w-[960px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#EFE2E6] bg-white text-[12px] font-medium text-content-mid">
                  <th className="w-[44px] px-4 py-3">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-brand"
                      checked={allPageSelected}
                      onChange={togglePage}
                      aria-label="选择当前页"
                    />
                  </th>
                  {config.columns.map((column) => (
                    <th key={column.key} className={`px-3 py-3 font-medium ${column.className ?? ""}`}>
                      <button
                        type="button"
                        className="inline-flex !min-h-0 items-center gap-1.5 whitespace-nowrap !border-0 !bg-transparent !p-0 text-left !font-medium transition hover:text-brand"
                        onClick={() =>
                          setSort((current) =>
                            current.key === column.key
                              ? { key: column.key, direction: current.direction === "asc" ? "desc" : "asc" }
                              : { key: column.key, direction: "asc" },
                          )
                        }
                      >
                        {column.label}
                        {sort.key === column.key ? (
                          <span className="text-[10px] text-brand">{sort.direction === "asc" ? "↑" : "↓"}</span>
                        ) : null}
                      </button>
                    </th>
                  ))}
                  <th className="sticky right-0 w-[184px] bg-white px-4 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={config.columns.length + 2} className="px-4 py-16 text-center text-[14px] text-content-low">
                      没有符合条件的记录
                    </td>
                  </tr>
                ) : (
                  pageRows.map((record) => {
                    const id = String(record.id);
                    return (
                      <tr key={id} className="border-b border-[#F4E9EC] bg-white transition hover:bg-[#FFF9FA]">
                        <td className="px-4 py-3 align-top">
                          <input
                            type="checkbox"
                            className="h-4 w-4 accent-brand"
                            checked={selected.has(id)}
                            onChange={() => toggleRow(id)}
                            aria-label={`选择${config.rowLabel(record)}`}
                          />
                        </td>
                        {config.columns.map((column) => (
                          <td key={column.key} className={`px-3 py-3 align-top ${column.className ?? ""}`}>
                            {renderCell(record, column)}
                          </td>
                        ))}
                        <td className="sticky right-0 bg-white px-4 py-3 text-right align-top">
                          <div className="flex items-center justify-end gap-2">
                            {config.detailMode === "form" ? (
                              <PermissionGuard resource={config.permissionResource} action="update">
                                <button
                                  type="button"
                                  className="inline-flex !min-h-0 shrink-0 items-center gap-1 whitespace-nowrap !border-0 !bg-transparent !px-1 !py-1 !font-normal text-brand transition hover:text-brand-deep"
                                  onClick={() => setEditing(record)}
                                >
                                  <FaEdit aria-hidden="true" />
                                  编辑
                                </button>
                              </PermissionGuard>
                            ) : (
                              <Link
                                to={`${config.listPath}/${id}`}
                                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-brand transition hover:text-brand-deep"
                              >
                                {config.detailMode === "receipt" ? <FaFileAlt aria-hidden="true" /> : <FaEdit aria-hidden="true" />}
                                {config.detailLabel}
                              </Link>
                            )}
                            <PermissionGuard resource={config.permissionResource} action="update">
                              <button
                                type="button"
                                className="inline-flex !min-h-0 shrink-0 items-center gap-1 whitespace-nowrap !border-0 !bg-transparent !px-1 !py-1 !font-normal text-magenta transition hover:text-brand-deep"
                                onClick={() => setDeleteTarget(record)}
                              >
                                <FaTrashAlt aria-hidden="true" />
                                删除
                              </button>
                            </PermissionGuard>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        <footer className="mt-4 flex flex-col gap-3 text-[13px] text-content-mid sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span>共 {sorted.length} 条</span>
            <select
              className="!min-h-0 !w-[124px] rounded-[6px] border border-[#E4D3D9] bg-white px-2 text-[13px]"
              value={pageSize}
              onChange={(event) => setPageSize(Number(event.target.value))}
              aria-label="每页条数"
            >
              {[10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  每页 {size} 条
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

        <Dialog open={createOpen} onOpenChange={(open) => !open && setCreateOpen(false)}>
          <DialogContent className="max-h-[90vh] max-w-[760px] overflow-y-auto border-[#E4D3D9] bg-white">
            <DialogHeader>
              <DialogTitle className="text-[19px] text-content-hi">新增{config.singular}</DialogTitle>
              <DialogDescription className="text-[13px] text-content-mid">
                填写后保存，记录会立即出现在列表中。
              </DialogDescription>
            </DialogHeader>
            <AdminEntityForm
              fields={config.fields}
              optionsFor={lookup.optionsFor}
              submitLabel={`保存${config.singular}`}
              onSubmit={(values) => saveForm(values)}
              onCancel={() => setCreateOpen(false)}
            />
          </DialogContent>
        </Dialog>

        <Dialog open={Boolean(editing)} onOpenChange={(open) => !open && setEditing(null)}>
          <DialogContent className="max-h-[90vh] max-w-[760px] overflow-y-auto border-[#E4D3D9] bg-white">
            <DialogHeader>
              <DialogTitle className="text-[19px] text-content-hi">编辑{config.singular}</DialogTitle>
              <DialogDescription className="text-[13px] text-content-mid">
                修改后保存，列表内容会同步更新。
              </DialogDescription>
            </DialogHeader>
            {editing ? (
              <AdminEntityForm
                fields={config.fields}
                optionsFor={lookup.optionsFor}
                initial={editing}
                onSubmit={(values) => saveForm(values, String(editing.id))}
                onCancel={() => setEditing(null)}
              />
            ) : null}
          </DialogContent>
        </Dialog>

        <AdminConfirmDialog
          open={Boolean(deleteTarget)}
          title={`删除${config.singular}`}
          description={
            deleteTarget
              ? `确认删除「${config.rowLabel(deleteTarget)}」？删除后该记录不再出现在列表和前台页面中。`
              : ""
          }
          busy={busy}
          onConfirm={() => void removeOne()}
          onCancel={() => setDeleteTarget(null)}
        />

        <AdminConfirmDialog
          open={batchOpen}
          title="批量删除"
          description={`确认删除已选择的 ${selected.size} 条${config.singular}记录？`}
          busy={busy}
          onConfirm={() => void removeBatch()}
          onCancel={() => setBatchOpen(false)}
        />
      </section>
    </PermissionGuard>
  );
}