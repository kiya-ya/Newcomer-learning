-- 临时数据迁移：仅更新 survey_responses.status 旧值到新值，不改结构/RLS
CREATE TEMP TABLE _pre_counts ON COMMIT DROP AS
SELECT
  count(*) FILTER (WHERE status = '已联系') AS before_lianxi,
  count(*) FILTER (WHERE status = '已归档') AS before_guidang,
  count(*) FILTER (WHERE status = '已入职') AS before_ruzhi,
  count(*) FILTER (WHERE status = '不入职') AS before_buruzhi
FROM survey_responses;

UPDATE survey_responses SET status = '已入职' WHERE status = '已联系';
UPDATE survey_responses SET status = '不入职' WHERE status = '已归档';

SELECT
  p.before_lianxi,
  p.before_guidang,
  p.before_ruzhi,
  p.before_buruzhi,
  a.after_lianxi,
  a.after_guidang,
  a.after_ruzhi,
  a.after_buruzhi
FROM _pre_counts p
CROSS JOIN (
  SELECT
    count(*) FILTER (WHERE status = '已联系') AS after_lianxi,
    count(*) FILTER (WHERE status = '已归档') AS after_guidang,
    count(*) FILTER (WHERE status = '已入职') AS after_ruzhi,
    count(*) FILTER (WHERE status = '不入职') AS after_buruzhi
  FROM survey_responses
) a;