CREATE OR REPLACE FUNCTION fn_update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$ BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$;
CREATE TABLE IF NOT EXISTS course_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category_id UUID REFERENCES course_categories(id) ON DELETE SET NULL,
  summary TEXT NOT NULL,
  description TEXT,
  key_points TEXT NOT NULL DEFAULT '',
  suitable_for TEXT,
  cover_url TEXT,
  video_url TEXT,
  duration TEXT,
  instructor TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  duration TEXT,
  video_url TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS survey_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  wechat TEXT,
  city TEXT,
  game_experience TEXT,
  interest_areas TEXT NOT NULL DEFAULT '',
  availability TEXT,
  willingness TEXT NOT NULL CHECK (willingness IN ('愿意','考虑中','暂不愿意')),
  message TEXT,
  consent BOOLEAN NOT NULL DEFAULT FALSE,
  source TEXT NOT NULL DEFAULT 'web',
  status TEXT NOT NULL DEFAULT '新提交',
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
COMMENT ON TABLE course_categories IS '{"chinese_title":"课程分类表","english_title":"Course Categories","chinese_description":"存储学习中心课程分类信息，用于课程归类与导航","english_description":"Stores course categories of the learning center for grouping and navigation"}';
COMMENT ON COLUMN course_categories.id IS '{"chinese_title":"分类ID","english_title":"Category ID","chinese_description":"分类唯一标识，自动生成UUID","english_description":"Unique identifier for category, auto-generated UUID","format":"uuid"}';
COMMENT ON COLUMN course_categories.name IS '{"chinese_title":"分类名称","english_title":"Name","chinese_description":"分类的显示名称","english_description":"Display name of the category"}';
COMMENT ON COLUMN course_categories.slug IS '{"chinese_title":"分类标识","english_title":"Slug","chinese_description":"分类的URL友好唯一别名","english_description":"URL-friendly unique alias of the category"}';
COMMENT ON COLUMN course_categories.description IS '{"chinese_title":"分类描述","english_title":"Description","chinese_description":"分类的简短说明","english_description":"Brief description of the category"}';
COMMENT ON COLUMN course_categories.sort_order IS '{"chinese_title":"排序","english_title":"Sort Order","chinese_description":"分类排序权重，数值越小越靠前","english_description":"Sort weight, smaller value appears first"}';
COMMENT ON COLUMN course_categories.is_deleted IS '{"chinese_title":"软删除","english_title":"Is Deleted","chinese_description":"是否已软删除，true表示不再展示","english_description":"Whether soft deleted, true means hidden"}';
COMMENT ON COLUMN course_categories.created_at IS '{"chinese_title":"创建时间","english_title":"Created At","chinese_description":"记录创建时间戳","english_description":"Record creation timestamp","format":"date-time"}';
COMMENT ON COLUMN course_categories.updated_at IS '{"chinese_title":"更新时间","english_title":"Updated At","chinese_description":"记录最后更新时间戳","english_description":"Record last update timestamp","format":"date-time"}';
COMMENT ON TABLE courses IS '{"chinese_title":"课程表","english_title":"Courses","chinese_description":"存储学习中心的视频课程信息","english_description":"Stores video course information of the learning center"}';
COMMENT ON COLUMN courses.id IS '{"chinese_title":"课程ID","english_title":"Course ID","chinese_description":"课程唯一标识，自动生成UUID","english_description":"Unique identifier for course, auto-generated UUID","format":"uuid"}';
COMMENT ON COLUMN courses.title IS '{"chinese_title":"课程标题","english_title":"Title","chinese_description":"课程主标题，用于展示与搜索","english_description":"Main title of the course for display and search"}';
COMMENT ON COLUMN courses.slug IS '{"chinese_title":"课程标识","english_title":"Slug","chinese_description":"课程的URL友好唯一别名","english_description":"URL-friendly unique alias of the course"}';
COMMENT ON COLUMN courses.category_id IS '{"chinese_title":"分类ID","english_title":"Category ID","chinese_description":"所属课程分类，关联course_categories","english_description":"Associated course category, references course_categories","format":"uuid"}';
COMMENT ON COLUMN courses.summary IS '{"chinese_title":"课程摘要","english_title":"Summary","chinese_description":"课程简短摘要，用于列表展示","english_description":"Brief summary of the course for list display"}';
COMMENT ON COLUMN courses.description IS '{"chinese_title":"课程详情","english_title":"Description","chinese_description":"课程的详细介绍内容","english_description":"Detailed introduction content of the course"}';
COMMENT ON COLUMN courses.key_points IS '{"chinese_title":"课程要点","english_title":"Key Points","chinese_description":"课程核心要点，逗号分隔的文本列表","english_description":"Core key points of the course, comma-separated text list"}';
COMMENT ON COLUMN courses.suitable_for IS '{"chinese_title":"适合人群","english_title":"Suitable For","chinese_description":"课程适合的学习人群","english_description":"Target audience suitable for the course"}';
COMMENT ON COLUMN courses.cover_url IS '{"chinese_title":"封面图","english_title":"Cover URL","chinese_description":"课程封面图片URL","english_description":"Cover image URL of the course","format":"image"}';
COMMENT ON COLUMN courses.video_url IS '{"chinese_title":"视频地址","english_title":"Video URL","chinese_description":"课程视频播放地址，可后续补充","english_description":"Video playback URL of the course, to be filled later","format":"video"}';
COMMENT ON COLUMN courses.duration IS '{"chinese_title":"课程时长","english_title":"Duration","chinese_description":"课程总时长，如08:20","english_description":"Total duration of the course, e.g. 08:20","format":"duration"}';
COMMENT ON COLUMN courses.instructor IS '{"chinese_title":"讲师","english_title":"Instructor","chinese_description":"课程讲师或出品团队","english_description":"Instructor or authoring team of the course"}';
COMMENT ON COLUMN courses.sort_order IS '{"chinese_title":"排序","english_title":"Sort Order","chinese_description":"课程排序权重，数值越小越靠前","english_description":"Sort weight, smaller value appears first"}';
COMMENT ON COLUMN courses.is_published IS '{"chinese_title":"是否上架","english_title":"Is Published","chinese_description":"是否已上架，true表示前台可见","english_description":"Whether published, true means visible to visitors"}';
COMMENT ON COLUMN courses.is_deleted IS '{"chinese_title":"软删除","english_title":"Is Deleted","chinese_description":"是否已软删除，true表示不再展示","english_description":"Whether soft deleted, true means hidden"}';
COMMENT ON COLUMN courses.created_at IS '{"chinese_title":"创建时间","english_title":"Created At","chinese_description":"记录创建时间戳","english_description":"Record creation timestamp","format":"date-time"}';
COMMENT ON COLUMN courses.updated_at IS '{"chinese_title":"更新时间","english_title":"Updated At","chinese_description":"记录最后更新时间戳","english_description":"Record last update timestamp","format":"date-time"}';
COMMENT ON TABLE lessons IS '{"chinese_title":"课时表","english_title":"Lessons","chinese_description":"存储课程下的课时信息","english_description":"Stores lesson information under courses"}';
COMMENT ON COLUMN lessons.id IS '{"chinese_title":"课时ID","english_title":"Lesson ID","chinese_description":"课时唯一标识，自动生成UUID","english_description":"Unique identifier for lesson, auto-generated UUID","format":"uuid"}';
COMMENT ON COLUMN lessons.course_id IS '{"chinese_title":"课程ID","english_title":"Course ID","chinese_description":"所属课程，关联courses","english_description":"Associated course, references courses","format":"uuid"}';
COMMENT ON COLUMN lessons.title IS '{"chinese_title":"课时标题","english_title":"Title","chinese_description":"课时标题","english_description":"Title of the lesson"}';
COMMENT ON COLUMN lessons.duration IS '{"chinese_title":"课时时长","english_title":"Duration","chinese_description":"课时时长，如01:30","english_description":"Duration of the lesson, e.g. 01:30","format":"duration"}';
COMMENT ON COLUMN lessons.video_url IS '{"chinese_title":"视频地址","english_title":"Video URL","chinese_description":"课时视频播放地址，可后续补充","english_description":"Video playback URL of the lesson, to be filled later","format":"video"}';
COMMENT ON COLUMN lessons.sort_order IS '{"chinese_title":"排序","english_title":"Sort Order","chinese_description":"课时排序权重，数值越小越靠前","english_description":"Sort weight, smaller value appears first"}';
COMMENT ON COLUMN lessons.is_deleted IS '{"chinese_title":"软删除","english_title":"Is Deleted","chinese_description":"是否已软删除，true表示不再展示","english_description":"Whether soft deleted, true means hidden"}';
COMMENT ON COLUMN lessons.created_at IS '{"chinese_title":"创建时间","english_title":"Created At","chinese_description":"记录创建时间戳","english_description":"Record creation timestamp","format":"date-time"}';
COMMENT ON COLUMN lessons.updated_at IS '{"chinese_title":"更新时间","english_title":"Updated At","chinese_description":"记录最后更新时间戳","english_description":"Record last update timestamp","format":"date-time"}';
COMMENT ON TABLE survey_responses IS '{"chinese_title":"问卷反馈表","english_title":"Survey Responses","chinese_description":"存储加入意向问卷的访客提交记录","english_description":"Stores visitor submissions of the join intention survey"}';
COMMENT ON COLUMN survey_responses.id IS '{"chinese_title":"问卷ID","english_title":"Response ID","chinese_description":"提交记录唯一标识，自动生成UUID","english_description":"Unique identifier for response, auto-generated UUID","format":"uuid"}';
COMMENT ON COLUMN survey_responses.name IS '{"chinese_title":"姓名","english_title":"Name","chinese_description":"提交人姓名","english_description":"Name of the submitter"}';
COMMENT ON COLUMN survey_responses.phone IS '{"chinese_title":"联系电话","english_title":"Phone","chinese_description":"提交人联系电话","english_description":"Phone number of the submitter"}';
COMMENT ON COLUMN survey_responses.wechat IS '{"chinese_title":"微信","english_title":"WeChat","chinese_description":"提交人微信号","english_description":"WeChat account of the submitter"}';
COMMENT ON COLUMN survey_responses.city IS '{"chinese_title":"所在城市","english_title":"City","chinese_description":"提交人所在城市","english_description":"City of the submitter"}';
COMMENT ON COLUMN survey_responses.game_experience IS '{"chinese_title":"游戏经验","english_title":"Game Experience","chinese_description":"提交人的游戏经验年限","english_description":"Game experience of the submitter"}';
COMMENT ON COLUMN survey_responses.interest_areas IS '{"chinese_title":"意向方向","english_title":"Interest Areas","chinese_description":"提交人感兴趣的方向，逗号分隔的文本列表","english_description":"Interest areas of the submitter, comma-separated text list"}';
COMMENT ON COLUMN survey_responses.availability IS '{"chinese_title":"可投入时间","english_title":"Availability","chinese_description":"提交人可投入的时间安排，如全职或兼职","english_description":"Availability of the submitter, e.g. full-time or part-time"}';
COMMENT ON COLUMN survey_responses.willingness IS '{"chinese_title":"加入意愿","english_title":"Willingness","chinese_description":"提交人的加入意愿程度","english_description":"Willingness level of the submitter to join","enum":["愿意","考虑中","暂不愿意"],"enumDescriptions":["愿意","考虑中","暂不愿意"]}';
COMMENT ON COLUMN survey_responses.message IS '{"chinese_title":"留言","english_title":"Message","chinese_description":"提交人的补充留言","english_description":"Additional message from the submitter"}';
COMMENT ON COLUMN survey_responses.consent IS '{"chinese_title":"同意提交","english_title":"Consent","chinese_description":"是否同意提交与信息使用","english_description":"Whether the submitter consents to submission and data use"}';
COMMENT ON COLUMN survey_responses.source IS '{"chinese_title":"来源","english_title":"Source","chinese_description":"提交来源渠道","english_description":"Source channel of the submission"}';
COMMENT ON COLUMN survey_responses.status IS '{"chinese_title":"状态","english_title":"Status","chinese_description":"后台处理状态","english_description":"Processing status in the admin"}';
COMMENT ON COLUMN survey_responses.is_deleted IS '{"chinese_title":"软删除","english_title":"Is Deleted","chinese_description":"是否已软删除，true表示不再展示","english_description":"Whether soft deleted, true means hidden"}';
COMMENT ON COLUMN survey_responses.created_at IS '{"chinese_title":"创建时间","english_title":"Created At","chinese_description":"记录创建时间戳","english_description":"Record creation timestamp","format":"date-time"}';
COMMENT ON COLUMN survey_responses.updated_at IS '{"chinese_title":"更新时间","english_title":"Updated At","chinese_description":"记录最后更新时间戳","english_description":"Record last update timestamp","format":"date-time"}';
DROP TRIGGER IF EXISTS trigger_update_course_categories_updated_at ON course_categories;
CREATE TRIGGER trigger_update_course_categories_updated_at BEFORE UPDATE ON course_categories FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
DROP TRIGGER IF EXISTS trigger_update_courses_updated_at ON courses;
CREATE TRIGGER trigger_update_courses_updated_at BEFORE UPDATE ON courses FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
DROP TRIGGER IF EXISTS trigger_update_lessons_updated_at ON lessons;
CREATE TRIGGER trigger_update_lessons_updated_at BEFORE UPDATE ON lessons FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
DROP TRIGGER IF EXISTS trigger_update_survey_responses_updated_at ON survey_responses;
CREATE TRIGGER trigger_update_survey_responses_updated_at BEFORE UPDATE ON survey_responses FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE INDEX IF NOT EXISTS idx_courses_category_id ON courses(category_id);
CREATE INDEX IF NOT EXISTS idx_courses_published_sort ON courses(is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_lessons_course_sort ON lessons(course_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_survey_willingness_created ON survey_responses(willingness, created_at DESC);
INSERT INTO course_categories (id, name, slug, description, sort_order) VALUES
  (gen_random_uuid(), '新人入门', 'newcomer', '刚接触点点开黑，先从这里开始', 1),
  (gen_random_uuid(), '公司政策', 'policy', '了解公司规则与协作方式', 2),
  (gen_random_uuid(), '岗位技能', 'skill', '认识岗位与日常工作方法', 3),
  (gen_random_uuid(), '合规与安全', 'compliance', '账号、内容与数据安全', 4);
INSERT INTO courses (id, title, slug, category_id, summary, key_points, suitable_for, cover_url, video_url, duration, instructor, sort_order, is_published) VALUES
  (gen_random_uuid(), '新人第一课：认识点点开黑', 'first-day-at-diandian', (SELECT id FROM course_categories WHERE slug='newcomer'), '用一节课了解点点开黑做什么、服务哪些玩家', '点点开黑是谁,我们服务哪些玩家,新人需要了解的事,如何开始学习', '刚接触点点开黑的新用户', 'https://baas-api.wanwang.xin/toc/image/v2/preview/young-people-playing-video-games-together.jpg?w=800&h=450&q=82&role=scene', NULL, '08:20', '点点开黑培训组', 1, TRUE),
  (gen_random_uuid(), '我们的业务与用户', 'business-and-users', (SELECT id FROM course_categories WHERE slug='newcomer'), '认识主要业务线、用户画像与常见使用场景', '主要业务线概览,典型用户画像,常见使用场景', NULL, 'https://baas-api.wanwang.xin/toc/image/v2/preview/modern-office-team-collaborating-at-desk.jpg?w=800&h=450&q=82&role=scene', NULL, '06:45', '点点开黑运营组', 2, TRUE),
  (gen_random_uuid(), '公司政策总览', 'policy-overview', (SELECT id FROM course_categories WHERE slug='policy'), '把公司制度、协作边界和常见问题一次讲清楚', '公司制度要点,协作边界说明,常见问题解答', NULL, 'https://baas-api.wanwang.xin/toc/image/v2/preview/team-meeting-in-modern-office.jpg?w=800&h=450&q=82&role=scene', NULL, '10:10', '点点开黑人力组', 3, TRUE),
  (gen_random_uuid(), '行为规范与合作边界', 'conduct-and-boundaries', (SELECT id FROM course_categories WHERE slug='policy'), '哪些可以做、哪些不能做，用案例说明合作边界', '可以做的事,不能碰的红线,真实案例说明', NULL, 'https://baas-api.wanwang.xin/toc/image/v2/preview/professional-woman-working-at-desk.jpg?w=800&h=450&q=82&role=scene', NULL, '07:30', '点点开黑合规组', 4, TRUE),
  (gen_random_uuid(), '内容与账号安全', 'account-and-content-safety', (SELECT id FROM course_categories WHERE slug='compliance'), '账号保护、内容发布与常见风险的处理方式', '账号安全基础,内容发布规范,常见风险处理', NULL, 'https://baas-api.wanwang.xin/toc/image/v2/preview/laptop-with-security-lock-on-screen.jpg?w=800&h=450&q=82&role=product', NULL, '09:05', '点点开黑安全组', 5, TRUE),
  (gen_random_uuid(), '数据与隐私保护', 'data-and-privacy', (SELECT id FROM course_categories WHERE slug='compliance'), '用户数据如何收集、使用与保存，个人要注意什么', '用户数据如何收集,数据如何使用与保存,个人注意事项', NULL, 'https://baas-api.wanwang.xin/toc/image/v2/preview/smartphone-with-privacy-shield-icon.jpg?w=800&h=450&q=82&role=product', NULL, '06:20', '点点开黑安全组', 6, TRUE),
  (gen_random_uuid(), '游戏陪练岗位认知', 'companion-role-basics', (SELECT id FROM course_categories WHERE slug='skill'), '陪练岗位每天做什么、需要哪些能力和心态', '陪练岗位日常工作,需要的能力,需要的心态', NULL, 'https://baas-api.wanwang.xin/toc/image/v2/preview/esports-coach-teaching-players-at-computer.jpg?w=800&h=450&q=82&role=scene', NULL, '12:00', '点点开黑业务组', 7, TRUE),
  (gen_random_uuid(), '用户沟通与服务技巧', 'communication-skills', (SELECT id FROM course_categories WHERE slug='skill'), '从开场到结束，如何处理常见沟通场景', '开场沟通技巧,常见场景处理,结束与回访', NULL, 'https://baas-api.wanwang.xin/toc/image/v2/preview/customer-support-agent-with-headset.jpg?w=800&h=450&q=82&role=scene', NULL, '08:40', '点点开黑培训组', 8, TRUE);
INSERT INTO lessons (id, course_id, title, duration, video_url, sort_order) VALUES
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='first-day-at-diandian'), '课程导入', '01:30', NULL, 1),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='first-day-at-diandian'), '核心内容', '05:00', NULL, 2),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='first-day-at-diandian'), '小结与下一步', '01:50', NULL, 3),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='business-and-users'), '课程导入', '01:15', NULL, 1),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='business-and-users'), '核心内容', '04:00', NULL, 2),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='business-and-users'), '小结与下一步', '01:30', NULL, 3),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='policy-overview'), '课程导入', '01:40', NULL, 1),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='policy-overview'), '核心内容', '06:50', NULL, 2),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='policy-overview'), '小结与下一步', '01:40', NULL, 3),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='conduct-and-boundaries'), '课程导入', '01:20', NULL, 1),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='conduct-and-boundaries'), '核心内容', '04:50', NULL, 2),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='conduct-and-boundaries'), '小结与下一步', '01:20', NULL, 3),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='account-and-content-safety'), '课程导入', '01:30', NULL, 1),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='account-and-content-safety'), '核心内容', '06:05', NULL, 2),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='account-and-content-safety'), '小结与下一步', '01:30', NULL, 3),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='data-and-privacy'), '课程导入', '01:10', NULL, 1),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='data-and-privacy'), '核心内容', '03:50', NULL, 2),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='data-and-privacy'), '小结与下一步', '01:20', NULL, 3),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='companion-role-basics'), '课程导入', '02:00', NULL, 1),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='companion-role-basics'), '核心内容', '08:00', NULL, 2),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='companion-role-basics'), '小结与下一步', '02:00', NULL, 3),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='communication-skills'), '课程导入', '01:30', NULL, 1),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='communication-skills'), '核心内容', '05:20', NULL, 2),
  (gen_random_uuid(), (SELECT id FROM courses WHERE slug='communication-skills'), '小结与下一步', '01:50', NULL, 3);
INSERT INTO survey_responses (id, name, phone, wechat, city, game_experience, interest_areas, availability, willingness, message, consent, source) VALUES
  (gen_random_uuid(), '示例-小林', '13800000001', 'ddkh_xiaolin', '杭州', '1-3 年', '游戏陪练,内容运营', '兼职', '愿意', '想先了解排班和培训', TRUE, 'web'),
  (gen_random_uuid(), '示例-阿泽', '13800000002', 'ddkh_aze', '成都', '3 年以上', '游戏陪练', '全职', '考虑中', '想确认结算方式', TRUE, 'web'),
  (gen_random_uuid(), '示例-小满', '13800000003', 'ddkh_xiaoman', '广州', '1 年以内', '用户服务', '周末', '暂不愿意', '先学习课程', TRUE, 'web');
ALTER TABLE course_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE survey_responses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "course_categories_select_anon" ON course_categories;
CREATE POLICY "course_categories_select_anon" ON course_categories FOR SELECT TO anon USING (is_deleted = false);
DROP POLICY IF EXISTS "course_categories_all_authenticated" ON course_categories;
CREATE POLICY "course_categories_all_authenticated" ON course_categories FOR ALL TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "courses_select_anon" ON courses;
CREATE POLICY "courses_select_anon" ON courses FOR SELECT TO anon USING (is_published = true AND is_deleted = false);
DROP POLICY IF EXISTS "courses_all_authenticated" ON courses;
CREATE POLICY "courses_all_authenticated" ON courses FOR ALL TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "lessons_select_anon" ON lessons;
CREATE POLICY "lessons_select_anon" ON lessons FOR SELECT TO anon USING (is_deleted = false AND EXISTS (SELECT 1 FROM courses c WHERE c.id = lessons.course_id AND c.is_published = true AND c.is_deleted = false));
DROP POLICY IF EXISTS "lessons_all_authenticated" ON lessons;
CREATE POLICY "lessons_all_authenticated" ON lessons FOR ALL TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "survey_responses_insert_anon" ON survey_responses;
CREATE POLICY "survey_responses_insert_anon" ON survey_responses FOR INSERT TO anon WITH CHECK (consent = true AND length(trim(name)) > 0 AND length(trim(phone)) >= 5);
DROP POLICY IF EXISTS "survey_responses_select_authenticated" ON survey_responses;
CREATE POLICY "survey_responses_select_authenticated" ON survey_responses FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "survey_responses_update_authenticated" ON survey_responses;
CREATE POLICY "survey_responses_update_authenticated" ON survey_responses FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "survey_responses_delete_authenticated" ON survey_responses;
CREATE POLICY "survey_responses_delete_authenticated" ON survey_responses FOR DELETE TO authenticated USING (true);
GRANT SELECT ON course_categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON course_categories TO authenticated;
GRANT SELECT ON courses TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON courses TO authenticated;
GRANT SELECT ON lessons TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON lessons TO authenticated;
GRANT INSERT ON survey_responses TO anon;
GRANT SELECT, UPDATE, DELETE ON survey_responses TO authenticated;