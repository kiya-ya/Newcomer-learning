CREATE OR REPLACE FUNCTION fn_update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$ BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$;
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  contact TEXT NOT NULL,
  topic TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT '新留言',
  is_deleted BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
COMMENT ON TABLE contact_messages IS '{"chinese_title":"联系留言表","english_title":"Contact Messages","chinese_description":"存储访客提交的联系留言信息，支持处理状态与软删除","english_description":"Stores contact messages submitted by visitors, with status and soft delete support"}';
COMMENT ON COLUMN contact_messages.id IS '{"chinese_title":"留言ID","english_title":"Message ID","chinese_description":"留言的唯一标识符，自动生成UUID","english_description":"Unique identifier of message, auto-generated UUID","format":"uuid"}';
COMMENT ON COLUMN contact_messages.name IS '{"chinese_title":"姓名","english_title":"Name","chinese_description":"留言人姓名，提交时自动去除首尾空白后校验非空","english_description":"Name of the sender, validated as non-empty after trimming"}';
COMMENT ON COLUMN contact_messages.contact IS '{"chinese_title":"联系方式","english_title":"Contact","chinese_description":"留言人的联系方式，如手机号或邮箱，至少5个字符","english_description":"Contact information of the sender such as phone or email, at least 5 characters"}';
COMMENT ON COLUMN contact_messages.topic IS '{"chinese_title":"主题","english_title":"Topic","chinese_description":"留言主题分类，可为空","english_description":"Topic category of the message, optional"}';
COMMENT ON COLUMN contact_messages.message IS '{"chinese_title":"留言内容","english_title":"Message","chinese_description":"留言的详细正文内容，不能为空","english_description":"Detailed body content of the message, required"}';
COMMENT ON COLUMN contact_messages.status IS '{"chinese_title":"处理状态","english_title":"Status","chinese_description":"留言的处理状态，默认新留言","english_description":"Processing status of the message, defaults to new","enum":["新留言","处理中","已处理"],"enumDescriptions":["新留言","处理中","已处理"]}';
COMMENT ON COLUMN contact_messages.is_deleted IS '{"chinese_title":"软删除标记","english_title":"Soft Delete Flag","chinese_description":"标记该留言是否已被删除，true表示已删除但保留数据","english_description":"Marks whether this message has been soft deleted, true means deleted but data retained"}';
COMMENT ON COLUMN contact_messages.created_at IS '{"chinese_title":"创建时间","english_title":"Created At","chinese_description":"留言记录的创建时间戳，自动生成","english_description":"Creation timestamp of the message record, auto-generated","format":"date-time"}';
COMMENT ON COLUMN contact_messages.updated_at IS '{"chinese_title":"更新时间","english_title":"Updated At","chinese_description":"留言记录的最后更新时间戳，每次修改时自动更新","english_description":"Last update timestamp of the message record, automatically updated on each modification","format":"date-time"}';
DROP TRIGGER IF EXISTS trigger_update_contact_messages_updated_at ON contact_messages;
CREATE TRIGGER trigger_update_contact_messages_updated_at BEFORE UPDATE ON contact_messages
  FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON contact_messages (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages (status);
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "contact_messages_insert_anon" ON contact_messages;
CREATE POLICY "contact_messages_insert_anon" ON contact_messages FOR INSERT TO anon
  WITH CHECK (length(trim(name)) > 0 AND length(trim(contact)) >= 5 AND length(trim(message)) > 0);
DROP POLICY IF EXISTS "contact_messages_select_authenticated" ON contact_messages;
CREATE POLICY "contact_messages_select_authenticated" ON contact_messages FOR SELECT TO authenticated
  USING (true);
DROP POLICY IF EXISTS "contact_messages_update_authenticated" ON contact_messages;
CREATE POLICY "contact_messages_update_authenticated" ON contact_messages FOR UPDATE TO authenticated
  USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "contact_messages_delete_authenticated" ON contact_messages;
CREATE POLICY "contact_messages_delete_authenticated" ON contact_messages FOR DELETE TO authenticated
  USING (true);
GRANT INSERT ON contact_messages TO anon;
GRANT SELECT, UPDATE, DELETE ON contact_messages TO authenticated;