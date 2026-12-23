-- 00005_course_videos.sql
-- 仅更新课程与课时数据，不改表结构、RLS 或其他字段。
-- 三门课程绑定已确认的视频地址：
--   first-day-at-diandian  -> A
--   policy-overview        -> B
--   companion-role-basics  -> C
-- 其余 5 门课程 video_url 保持 NULL，sort_order 依原顺序调整为 11-15。

-- 1) 三门视频课程：设置视频地址、duration 置空、sort_order 固定 1/2/3
UPDATE courses
SET video_url = 'https://material-video.wanwang.xin/1433479870908880/WS20261208103840000001/c48277d7-5a6d-4f70-9704-3a418679bd02.mp4',
    duration  = NULL,
    sort_order = 1,
    updated_at = now()
WHERE slug = 'first-day-at-diandian';

UPDATE courses
SET video_url = 'https://material-video.wanwang.xin/1433479870908880/WS20261208103840000001/535ae12e-f065-4e5e-8f87-52e352ce7c07.mp4',
    duration  = NULL,
    sort_order = 2,
    updated_at = now()
WHERE slug = 'policy-overview';

UPDATE courses
SET video_url = 'https://material-video.wanwang.xin/1433479870908880/WS20261208103840000001/db457ae5-76ca-43b0-8fcc-00a783c49e5c.mp4',
    duration  = NULL,
    sort_order = 3,
    updated_at = now()
WHERE slug = 'companion-role-basics';

-- 2) 其余 5 门课程：按原有 sort_order 升序依次赋 11-15，video_url 保持 NULL，duration 不变
WITH ranked AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY sort_order ASC, slug ASC) + 10 AS new_sort_order
  FROM courses
  WHERE slug IN (
    'business-and-users',
    'conduct-and-boundaries',
    'account-and-content-safety',
    'data-and-privacy',
    'communication-skills'
  )
)
UPDATE courses c
SET sort_order = r.new_sort_order,
    video_url  = NULL,
    updated_at = now()
FROM ranked r
WHERE c.id = r.id;

-- 3) 三门视频课程：先删除原有课时，再各插入 1 条「完整视频」课时
DELETE FROM lessons
WHERE course_id IN (
  SELECT id FROM courses WHERE slug IN (
    'first-day-at-diandian',
    'policy-overview',
    'companion-role-basics'
  )
);

INSERT INTO lessons (course_id, title, duration, video_url, sort_order) VALUES
  (
    (SELECT id FROM courses WHERE slug = 'first-day-at-diandian'),
    '完整视频', NULL,
    'https://material-video.wanwang.xin/1433479870908880/WS20261208103840000001/c48277d7-5a6d-4f70-9704-3a418679bd02.mp4',
    1
  ),
  (
    (SELECT id FROM courses WHERE slug = 'policy-overview'),
    '完整视频', NULL,
    'https://material-video.wanwang.xin/1433479870908880/WS20261208103840000001/535ae12e-f065-4e5e-8f87-52e352ce7c07.mp4',
    1
  ),
  (
    (SELECT id FROM courses WHERE slug = 'companion-role-basics'),
    '完整视频', NULL,
    'https://material-video.wanwang.xin/1433479870908880/WS20261208103840000001/db457ae5-76ca-43b0-8fcc-00a783c49e5c.mp4',
    1
  );