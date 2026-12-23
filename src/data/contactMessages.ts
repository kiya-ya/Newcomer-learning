import { supabase } from "@/lib/supabase";

/**
 * @table contact_messages
 * @rls anon: INSERT only (trim(name) not empty AND length(trim(contact)) >= 5 AND trim(message) not empty); authenticated: SELECT, UPDATE, DELETE
 * @write anon: INSERT; authenticated: UPDATE, DELETE
 * @grant anon: INSERT; authenticated: SELECT, UPDATE, DELETE
 */
export type ContactMessageStatus = "新留言" | "处理中" | "已处理";

export interface ContactMessage {
  /** 留言ID / Message ID @format uuid */
  id: string;
  /** 姓名 / Name */
  name: string;
  /** 联系方式 / Contact */
  contact: string;
  /** 主题 / Topic */
  topic: string | null;
  /** 留言内容 / Message */
  message: string;
  /** 处理状态 / Status */
  status: ContactMessageStatus;
  /** 软删除 / Is Deleted */
  is_deleted: boolean;
  /** 创建时间 / Created At @format date-time */
  created_at: string;
  /** 更新时间 / Updated At @format date-time */
  updated_at: string;
}

export interface ContactMessageInput {
  name: string;
  contact: string;
  topic?: string | null;
  message: string;
}

export interface ContactMessageAdminUpdate {
  topic?: string | null;
  status?: ContactMessageStatus;
  is_deleted?: boolean;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * 匿名提交留言。anon 仅有 INSERT 权限且没有 SELECT，
 * 因此不请求返回行（不带 select/RETURNING），避免权限错误。
 */
export async function createContactMessage(input: ContactMessageInput): Promise<void> {
  const { error } = await supabase.from("contact_messages").insert(input);
  if (error) throw error;
}

/** 后台读取全部留言（需登录） */
export async function getContactMessages(): Promise<ContactMessage[]> {
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .eq("is_deleted", false)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ContactMessage[];
}

export async function getContactMessageById(id: string): Promise<ContactMessage | null> {
  if (!UUID_RE.test(id)) throw new Error("Invalid contact message id");
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .eq("id", id)
    .eq("is_deleted", false)
    .maybeSingle();
  if (error) throw error;
  return (data as ContactMessage) ?? null;
}

export async function updateContactMessage(
  id: string,
  input: ContactMessageAdminUpdate,
): Promise<ContactMessage> {
  if (!UUID_RE.test(id)) throw new Error("Invalid contact message id");
  const { data, error } = await supabase
    .from("contact_messages")
    .update(input)
    .eq("id", id)
    .eq("is_deleted", false)
    .select("*")
    .single();
  if (error) throw error;
  return data as ContactMessage;
}

export async function deleteContactMessage(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("Invalid contact message id");
  const { error } = await supabase
    .from("contact_messages")
    .update({ is_deleted: true })
    .eq("id", id)
    .eq("is_deleted", false);
  if (error) throw error;
}