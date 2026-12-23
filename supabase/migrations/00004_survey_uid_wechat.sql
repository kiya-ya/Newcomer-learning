-- 00004_survey_uid_wechat.sql
-- 问卷前端不再收集手机号与所在城市：phone 改为可空；name 承载「点点开黑UID」；微信号改为必填。
-- 仅调整 survey_responses 表的字段约束、注释、匿名插入策略与示例数据，不影响其他业务表。
-- 全部语句保持幂等，可重复执行。

BEGIN;

-- 1. phone 保留但允许为空（不再收集，仅兼容历史数据）
ALTER TABLE survey_responses ALTER COLUMN phone DROP NOT NULL;
COMMENT ON COLUMN survey_responses.phone IS '{"chinese_title":"联系电话","english_title":"Phone","chinese_description":"已不再收集，保留兼容历史数据","english_description":"No longer collected, kept for historical data compatibility"}';

-- 2. wechat 改为必填且非空：先把 NULL 回填为空字符串，再设为 NOT NULL 并加命名 CHECK 约束
UPDATE survey_responses SET wechat = '' WHERE wechat IS NULL;
ALTER TABLE survey_responses ALTER COLUMN wechat SET NOT NULL;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'chk_survey_responses_wechat_not_blank'
      AND conrelid = 'survey_responses'::regclass
  ) THEN
    ALTER TABLE survey_responses
      ADD CONSTRAINT chk_survey_responses_wechat_not_blank CHECK (btrim(wechat) <> '');
  END IF;
END $$;

-- 3. 重建匿名 INSERT 策略：校验同意、UID（name）、必填微信，不再要求 phone
DROP POLICY IF EXISTS "survey_responses_insert_anon" ON survey_responses;
CREATE POLICY "survey_responses_insert_anon" ON survey_responses
  FOR INSERT TO anon
  WITH CHECK (consent = true AND length(trim(name)) > 0 AND length(trim(wechat)) > 0);

-- 4. 更新 name、city 列注释
COMMENT ON COLUMN survey_responses.name IS '{"chinese_title":"点点开黑UID","english_title":"DianDian UID","chinese_description":"提交人的点点开黑UID","english_description":"DianDian Kaihei UID of the submitter"}';
COMMENT ON COLUMN survey_responses.city IS '{"chinese_title":"所在城市","english_title":"City","chinese_description":"已不再收集，保留兼容历史数据","english_description":"No longer collected, kept for historical data compatibility"}';

-- 5. 将 00001 中三条后台示例记录的 name 更新为 UID 形式（仅示例数据）
UPDATE survey_responses SET name = 'DDKH-10001' WHERE wechat = 'ddkh_xiaolin' AND name = '示例-小林';
UPDATE survey_responses SET name = 'DDKH-10002' WHERE wechat = 'ddkh_aze' AND name = '示例-阿泽';
UPDATE survey_responses SET name = 'DDKH-10003' WHERE wechat = 'ddkh_xiaoman' AND name = '示例-小满';

COMMIT;