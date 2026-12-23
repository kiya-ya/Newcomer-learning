-- 1) 更新 answers 字段注释：改为回执单式纯文本语义（不改类型与默认值）
COMMENT ON COLUMN survey_responses.answers IS '{"chinese_title":"答案快照","english_title":"Answers Snapshot","chinese_description":"以回执单式纯文本保存的题目与答案快照，后台可直接复制","english_description":"Questions and answers snapshot stored as receipt-style plain text, ready to copy in the admin"}';

-- 2) 将历史行中合法的 JSON 数组 answers 转换为回执单式纯文本
--    已是纯文本、空串或非法 JSON 的行原样保留，单行转换失败不会中断迁移
DO $$
DECLARE
  r RECORD;
  j jsonb;
  items text;
  receipt text;
BEGIN
  FOR r IN
    SELECT id, name, wechat, willingness, message, created_at, answers
    FROM survey_responses
    ORDER BY created_at
  LOOP
    IF btrim(r.answers) LIKE '[%' THEN
      BEGIN
        j := btrim(r.answers)::jsonb;
      EXCEPTION WHEN others THEN
        j := NULL;
      END;

      IF j IS NOT NULL AND jsonb_typeof(j) = 'array' THEN
        SELECT string_agg(
                 (t.ord)::text || '. ' ||
                 COALESCE(NULLIF(btrim(t.elem->>'question'), ''), '') ||
                 E'\n答：' ||
                 COALESCE(NULLIF(btrim(t.elem->>'answer'), ''), '未填写'),
                 E'\n' ORDER BY t.ord
               )
          INTO items
          FROM jsonb_array_elements(j) WITH ORDINALITY AS t(elem, ord);

        receipt := concat_ws(
          E'\n',
          '点点开黑入职申请回执',
          '提交编号：' || r.id::text,
          '提交时间：' || to_char(r.created_at AT TIME ZONE 'Asia/Shanghai', 'YYYY-MM-DD HH24:MI'),
          '',
          '点点开黑UID：' || COALESCE(NULLIF(btrim(r.name), ''), '未填写'),
          '微信号：' || COALESCE(NULLIF(btrim(r.wechat), ''), '未填写'),
          '加入意愿：' || COALESCE(NULLIF(btrim(r.willingness), ''), '未填写'),
          '补充说明：' || COALESCE(NULLIF(btrim(r.message), ''), '无'),
          '',
          '资格确认',
          COALESCE(items, '')
        );

        UPDATE survey_responses SET answers = receipt WHERE id = r.id;
      END IF;
    END IF;
  END LOOP;
END $$;