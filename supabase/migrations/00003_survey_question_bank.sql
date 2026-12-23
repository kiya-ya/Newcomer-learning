CREATE TABLE IF NOT EXISTS survey_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL DEFAULT 'choice' CHECK (question_type IN ('choice', 'text')),
  options TEXT NOT NULL DEFAULT '是,否,不确定',
  help_text TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_deleted BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
COMMENT ON TABLE survey_questions IS '{"chinese_title":"问卷题库表","english_title":"Survey Question Bank","chinese_description":"存储加入意向问卷的可配置题目，按排序展示并支持启用与软删除","english_description":"Stores configurable join-intention survey questions, ordered for display with active and soft-delete support"}';
COMMENT ON COLUMN survey_questions.id IS '{"chinese_title":"题目ID","english_title":"Question ID","chinese_description":"题目的唯一标识符，自动生成UUID","english_description":"Unique identifier of the question, auto-generated UUID","format":"uuid"}';
COMMENT ON COLUMN survey_questions.question_text IS '{"chinese_title":"题目内容","english_title":"Question Text","chinese_description":"问卷题目的题干文字，展示给填写者","english_description":"Question text shown to the respondent"}';
COMMENT ON COLUMN survey_questions.question_type IS '{"chinese_title":"题目类型","english_title":"Question Type","chinese_description":"题目作答方式，choice为选项单选，text为文本输入","english_description":"Answer mode of the question, choice for single-choice, text for free text","enum":["choice","text"],"enumDescriptions":["选项","文本"]}';
COMMENT ON COLUMN survey_questions.options IS '{"chinese_title":"选项列表","english_title":"Options","chinese_description":"逗号分隔的选项文本，文本题可为空字符串","english_description":"Comma-separated option text, may be an empty string for text questions"}';
COMMENT ON COLUMN survey_questions.help_text IS '{"chinese_title":"帮助提示","english_title":"Help Text","chinese_description":"题目下方的补充说明文字，可为空","english_description":"Additional hint text below the question, optional"}';
COMMENT ON COLUMN survey_questions.sort_order IS '{"chinese_title":"排序权重","english_title":"Sort Order","chinese_description":"题目展示顺序，数值越小越靠前","english_description":"Display order of the question, smaller value appears first"}';
COMMENT ON COLUMN survey_questions.is_active IS '{"chinese_title":"是否启用","english_title":"Is Active","chinese_description":"是否在问卷中启用该题目，false表示停用","english_description":"Whether the question is enabled in the survey, false means disabled"}';
COMMENT ON COLUMN survey_questions.is_deleted IS '{"chinese_title":"软删除","english_title":"Is Deleted","chinese_description":"是否已软删除，true表示不再展示但保留数据","english_description":"Whether soft deleted, true means hidden but data retained"}';
COMMENT ON COLUMN survey_questions.created_at IS '{"chinese_title":"创建时间","english_title":"Created At","chinese_description":"题目记录的创建时间戳","english_description":"Creation timestamp of the question record","format":"date-time"}';
COMMENT ON COLUMN survey_questions.updated_at IS '{"chinese_title":"更新时间","english_title":"Updated At","chinese_description":"题目记录的最后更新时间戳，每次修改时自动更新","english_description":"Last update timestamp of the question record, automatically updated on each modification","format":"date-time"}';
DROP TRIGGER IF EXISTS trigger_update_survey_questions_updated_at ON survey_questions;
CREATE TRIGGER trigger_update_survey_questions_updated_at BEFORE UPDATE ON survey_questions FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE INDEX IF NOT EXISTS idx_survey_questions_active_sort ON survey_questions (is_active, sort_order);
ALTER TABLE survey_responses ADD COLUMN IF NOT EXISTS answers TEXT NOT NULL DEFAULT '[]';
COMMENT ON COLUMN survey_responses.answers IS '{"chinese_title":"答案快照","english_title":"Answers Snapshot","chinese_description":"保存题目与答案快照的JSON字符串数组，每条包含题目ID、题目文字与用户答案","english_description":"JSON string array snapshot of questions and answers, each item contains question ID, question text and user answer"}';
INSERT INTO survey_questions (question_text, question_type, options, sort_order) SELECT v.question_text, v.question_type, v.options, v.sort_order FROM (VALUES ('是否能长期兼职?(至少做一个月以上)', 'choice', '是,否,不确定', 1), ('是否有本人实名的银行卡?', 'choice', '是,否,不确定', 2), ('每周排7天(有事可以请1天假)，每天15-24点之间是否有四小时固定时间?', 'choice', '是,否,不确定', 3), ('是否接受流水要求?', 'choice', '是,否,不确定', 4), ('不派单，语音厅模式，需要性格活跃不社恐，能接受嘛?', 'choice', '是,否,不确定', 5), ('家人、对象是否同意兼职?', 'choice', '是,否,不确定', 6), ('每日任务是否清楚怎么做?', 'choice', '是,否,不确定', 7), ('以上视频内容还有哪里不清楚的嘛?', 'text', '', 8)) AS v(question_text, question_type, options, sort_order) WHERE NOT EXISTS (SELECT 1 FROM survey_questions q WHERE q.question_text = v.question_text);
ALTER TABLE survey_questions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "survey_questions_select_anon" ON survey_questions;
CREATE POLICY "survey_questions_select_anon" ON survey_questions FOR SELECT TO anon USING (is_active = true AND is_deleted = false);
DROP POLICY IF EXISTS "survey_questions_all_authenticated" ON survey_questions;
CREATE POLICY "survey_questions_all_authenticated" ON survey_questions FOR ALL TO authenticated USING (true) WITH CHECK (true);
GRANT SELECT ON survey_questions TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON survey_questions TO authenticated;