-- 移除课程「新人第一课：认识点点开黑」课程要点中的「我们服务哪些玩家」，仅更新 key_points
UPDATE courses
SET key_points = '点点开黑介绍,新人需要了解的事,如何开始学习'
WHERE id = 'ee6c9efe-02a5-4819-8c94-bc0af405fb84'::uuid
  AND slug = 'first-day-at-diandian'
  AND key_points LIKE '%我们服务哪些玩家%';