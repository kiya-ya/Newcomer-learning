-- 00006_prune_courses_and_covers.sql
-- 仅更新课程/课时/分类数据，不改表结构、RLS 或 Domain 类型。
-- 1) 其余 5 门课程软删除并下架，对应 lessons 软删除（不硬删除，保留可恢复数据）。
-- 2) 分类 compliance 软删除，保留 newcomer / policy / skill。
-- 3) 更新三门保留课程的 cover_url（语义化图库 v2，原样写入）。
-- 不修改三门保留课程的标题、slug、video_url、sort_order、duration 及其 lessons。

BEGIN;

-- 1) 待移除课程：软删除 + 下架
UPDATE courses
SET is_deleted   = true,
    is_published = false,
    updated_at   = now()
WHERE slug IN (
  'business-and-users',
  'conduct-and-boundaries',
  'account-and-content-safety',
  'data-and-privacy',
  'communication-skills'
);

-- 1b) 上述课程对应的 lessons 软删除
UPDATE lessons
SET is_deleted = true,
    updated_at = now()
WHERE course_id IN (
  SELECT id FROM courses WHERE slug IN (
    'business-and-users',
    'conduct-and-boundaries',
    'account-and-content-safety',
    'data-and-privacy',
    'communication-skills'
  )
);

-- 2) compliance 分类软删除
UPDATE course_categories
SET is_deleted = true,
    updated_at = now()
WHERE slug = 'compliance';

-- 3) 三门保留课程封面更新
UPDATE courses
SET cover_url  = 'https://baas-api.wanwang.xin/toc/image/v2/preview/woman-watching-online-course-on-tablet.jpg?w=960&h=540&q=84&role=scene',
    updated_at = now()
WHERE slug = 'first-day-at-diandian';

UPDATE courses
SET cover_url  = 'https://baas-api.wanwang.xin/toc/image/v2/preview/manager-presenting-policy-to-team.jpg?w=960&h=540&q=84&role=scene',
    updated_at = now()
WHERE slug = 'policy-overview';

UPDATE courses
SET cover_url  = 'https://baas-api.wanwang.xin/toc/image/v2/preview/female-esports-coach-with-headset.jpg?w=960&h=540&q=84&role=scene',
    updated_at = now()
WHERE slug = 'companion-role-basics';

COMMIT;