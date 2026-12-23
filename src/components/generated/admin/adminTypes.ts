import type { ReactNode } from "react";

export type AdminRecord = Record<string, unknown>;
export type AdminFormValues = Record<string, string | number | boolean | null>;

export type AdminEntityKey =
  | "course_category"
  | "course"
  | "lesson"
  | "survey_question"
  | "survey_response"
  | "contact_message";

export type AdminFieldType = "text" | "textarea" | "number" | "switch" | "select";

export interface AdminOption {
  label: string;
  value: string;
}

export interface AdminField {
  key: string;
  label: string;
  type: AdminFieldType;
  required?: boolean;
  placeholder?: string;
  help?: string;
  options?: AdminOption[];
  optionsKey?: "categories" | "courses";
  defaultValue?: string | number | boolean;
  fullWidth?: boolean;
  upload?: "image" | "video";
}

export interface AdminRenderContext {
  categoryName: (id: unknown) => string;
  courseTitle: (id: unknown) => string;
}

export interface AdminColumn {
  key: string;
  label: string;
  sortable?: boolean;
  className?: string;
  render?: (record: AdminRecord, context: AdminRenderContext) => ReactNode;
  sortValue?: (record: AdminRecord, context: AdminRenderContext) => string | number | boolean | null;
}

export interface AdminFilter {
  key: string;
  label: string;
  options: AdminOption[];
}

export interface AdminExportColumn {
  key: string;
  label: string;
}

export interface AdminEntityConfig {
  key: AdminEntityKey;
  title: string;
  singular: string;
  description: string;
  permissionResource: string;
  listPath: string;
  detailMode: "form" | "receipt" | "message";
  canCreate: boolean;
  detailLabel: string;
  searchPlaceholder: string;
  fields: AdminField[];
  columns: AdminColumn[];
  filters?: AdminFilter[];
  defaultSort: { key: string; direction: "asc" | "desc" };
  searchFields?: string[];
  searchText?: (record: AdminRecord, context: AdminRenderContext) => string;
  rowLabel: (record: AdminRecord) => string;
  list: () => Promise<AdminRecord[]>;
  get?: (id: string) => Promise<AdminRecord | null>;
  save?: (values: AdminFormValues, id?: string) => Promise<void>;
  remove?: (id: string) => Promise<void>;
  exportColumns: AdminExportColumn[];
  exportRow?: (record: AdminRecord, context: AdminRenderContext) => Record<string, unknown>;
  lookup?: {
    categories?: boolean;
    courses?: boolean;
  };
}