import { useEffect, useMemo, useState } from "react";
import type { AdminField, AdminFormValues, AdminOption, AdminRecord } from "./adminTypes";
import { errorMessage } from "./adminUtils";
import { AdminUploadField } from "./AdminUploadField";
import {
  AdminNotice,
  adminButtonPrimary,
  adminButtonSecondary,
  adminInputClass,
  adminTextareaClass,
} from "./adminUi";

type FormState = Record<string, string | boolean>;

function initialValue(field: AdminField, record?: AdminRecord | null): string | boolean {
  const existing = record?.[field.key];
  if (existing !== undefined && existing !== null) {
    if (field.type === "switch") return Boolean(existing);
    return String(existing);
  }
  if (field.defaultValue !== undefined) {
    return typeof field.defaultValue === "boolean" ? field.defaultValue : String(field.defaultValue);
  }
  return field.type === "switch" ? false : "";
}

function buildInitial(fields: AdminField[], record?: AdminRecord | null): FormState {
  return Object.fromEntries(fields.map((field) => [field.key, initialValue(field, record)]));
}

export function AdminEntityForm({
  fields,
  optionsFor,
  initial,
  submitLabel = "保存",
  onSubmit,
  onCancel,
}: {
  fields: AdminField[];
  optionsFor: (field: AdminField) => AdminOption[];
  initial?: AdminRecord | null;
  submitLabel?: string;
  onSubmit: (values: AdminFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const initialValues = useMemo(() => buildInitial(fields, initial), [fields, initial]);
  const [values, setValues] = useState<FormState>(initialValues);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  const setValue = (key: string, value: string | boolean) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  const submit = async () => {
    setError("");
    const next: AdminFormValues = {};

    for (const field of fields) {
      const raw = values[field.key];
      if (field.type === "switch") {
        next[field.key] = Boolean(raw);
        continue;
      }
      const text = String(raw ?? "").trim();
      if (field.required && !text) {
        setError(`请填写${field.label}`);
        return;
      }
      if (field.type === "number") {
        next[field.key] = text ? Number(text) : 0;
        continue;
      }
      next[field.key] = text || null;
    }

    setSaving(true);
    try {
      await onSubmit(next);
    } catch (submitError) {
      setError(errorMessage(submitError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      {error ? <AdminNotice tone="error">{error}</AdminNotice> : null}
      <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2">
        {fields.map((field) => {
          const options = optionsFor(field);
          const currentValue = String(values[field.key] ?? "");
          const selectOptions =
            currentValue && !options.some((option) => option.value === currentValue)
              ? [{ label: currentValue, value: currentValue }, ...options]
              : options;

          return (
            <div
              key={field.key}
              className={`block min-w-0 ${field.fullWidth || field.type === "textarea" ? "md:col-span-2" : ""}`}
            >
              <span className="mb-1.5 flex items-center gap-1 text-[13px] font-medium text-content-hi">
                {field.label}
                {field.required ? <span className="text-magenta">*</span> : null}
              </span>
              {field.type === "textarea" ? (
                <textarea
                  className={adminTextareaClass}
                  rows={field.key === "description" ? 5 : 3}
                  value={currentValue}
                  placeholder={field.placeholder}
                  onChange={(event) => setValue(field.key, event.target.value)}
                  disabled={saving}
                />
              ) : field.type === "switch" ? (
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(values[field.key])}
                  onClick={() => setValue(field.key, !values[field.key])}
                  disabled={saving}
                  className={`flex h-10 w-full items-center justify-between rounded-[8px] border px-3 text-[14px] transition ${
                    values[field.key]
                      ? "border-trust/30 bg-trust/[0.06] text-trust"
                      : "border-[#E4D3D9] bg-white text-content-mid"
                  }`}
                >
                  <span>{values[field.key] ? "已启用" : "未启用"}</span>
                  <span
                    className={`relative h-5 w-9 rounded-full transition ${
                      values[field.key] ? "bg-trust" : "bg-[#D8C8CE]"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition ${
                        values[field.key] ? "left-[18px]" : "left-0.5"
                      }`}
                    />
                  </span>
                </button>
              ) : field.type === "select" ? (
                <select
                  className={adminInputClass}
                  value={currentValue}
                  onChange={(event) => setValue(field.key, event.target.value)}
                  disabled={saving}
                >
                  <option value="">请选择</option>
                  {selectOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : field.upload ? (
                <AdminUploadField
                  kind={field.upload}
                  value={currentValue}
                  disabled={saving}
                  onChange={(next) => setValue(field.key, next)}
                />
              ) : (
                <input
                  className={adminInputClass}
                  type={field.type === "number" ? "number" : "text"}
                  value={currentValue}
                  placeholder={field.placeholder}
                  onChange={(event) => setValue(field.key, event.target.value)}
                  disabled={saving}
                />
              )}
              {field.help ? <span className="mt-1 block text-[12px] leading-5 text-content-low">{field.help}</span> : null}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#F0E3E7] pt-4">
        <button type="button" className={adminButtonSecondary} onClick={onCancel} disabled={saving}>
          取消
        </button>
        <button type="submit" className={adminButtonPrimary} disabled={saving}>
          {saving ? "保存中" : submitLabel}
        </button>
      </div>
    </form>
  );
}