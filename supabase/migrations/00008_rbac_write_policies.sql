-- 00008_rbac_write_policies.sql
-- 为 Site Admin 接管实体建立可核实的 RBAC 写入通道。
-- 保留匿名公开读取与匿名提交策略；把 authenticated 的全权 USING(true) 策略
-- 替换为按资源/动作校验的 rbac.rbac_check 策略。
-- 内容四表：SELECT/INSERT/UPDATE 使用 read/create/update；不开放 DELETE（软删除走 update is_deleted）。
-- 申请与留言两表：SELECT/UPDATE 使用 read/update；不开放 INSERT/DELETE（匿名提交保持原样）。

-- ============================ course_categories ============================
DROP POLICY IF EXISTS course_categories_all_authenticated ON course_categories;

DROP POLICY IF EXISTS course_categories_select_rbac_authenticated ON course_categories;
CREATE POLICY course_categories_select_rbac_authenticated
ON course_categories
FOR SELECT
TO authenticated
USING (rbac.rbac_check('course_category', 'read'));

DROP POLICY IF EXISTS course_categories_select_public_authenticated ON course_categories;
CREATE POLICY course_categories_select_public_authenticated
ON course_categories
FOR SELECT
TO authenticated
USING (is_deleted = false);

DROP POLICY IF EXISTS course_categories_insert_rbac_authenticated ON course_categories;
CREATE POLICY course_categories_insert_rbac_authenticated
ON course_categories
FOR INSERT
TO authenticated
WITH CHECK (rbac.rbac_check('course_category', 'create'));

DROP POLICY IF EXISTS course_categories_update_rbac_authenticated ON course_categories;
CREATE POLICY course_categories_update_rbac_authenticated
ON course_categories
FOR UPDATE
TO authenticated
USING (rbac.rbac_check('course_category', 'update'))
WITH CHECK (rbac.rbac_check('course_category', 'update'));

GRANT SELECT, INSERT, UPDATE ON course_categories TO authenticated;
REVOKE DELETE ON course_categories FROM authenticated;

-- ================================ courses =================================
DROP POLICY IF EXISTS courses_all_authenticated ON courses;

DROP POLICY IF EXISTS courses_select_rbac_authenticated ON courses;
CREATE POLICY courses_select_rbac_authenticated
ON courses
FOR SELECT
TO authenticated
USING (rbac.rbac_check('course', 'read'));

DROP POLICY IF EXISTS courses_select_public_authenticated ON courses;
CREATE POLICY courses_select_public_authenticated
ON courses
FOR SELECT
TO authenticated
USING (is_published = true AND is_deleted = false);

DROP POLICY IF EXISTS courses_insert_rbac_authenticated ON courses;
CREATE POLICY courses_insert_rbac_authenticated
ON courses
FOR INSERT
TO authenticated
WITH CHECK (rbac.rbac_check('course', 'create'));

DROP POLICY IF EXISTS courses_update_rbac_authenticated ON courses;
CREATE POLICY courses_update_rbac_authenticated
ON courses
FOR UPDATE
TO authenticated
USING (rbac.rbac_check('course', 'update'))
WITH CHECK (rbac.rbac_check('course', 'update'));

GRANT SELECT, INSERT, UPDATE ON courses TO authenticated;
REVOKE DELETE ON courses FROM authenticated;

-- ================================ lessons =================================
DROP POLICY IF EXISTS lessons_all_authenticated ON lessons;

DROP POLICY IF EXISTS lessons_select_rbac_authenticated ON lessons;
CREATE POLICY lessons_select_rbac_authenticated
ON lessons
FOR SELECT
TO authenticated
USING (rbac.rbac_check('lesson', 'read'));

DROP POLICY IF EXISTS lessons_select_public_authenticated ON lessons;
CREATE POLICY lessons_select_public_authenticated
ON lessons
FOR SELECT
TO authenticated
USING (
  is_deleted = false
  AND EXISTS (
    SELECT 1
    FROM "tenant_f66caa9f-9e83-4f67-ac49-5b45bc27bc99_schema".courses c
    WHERE c.id = lessons.course_id
      AND c.is_published = true
      AND c.is_deleted = false
  )
);

DROP POLICY IF EXISTS lessons_insert_rbac_authenticated ON lessons;
CREATE POLICY lessons_insert_rbac_authenticated
ON lessons
FOR INSERT
TO authenticated
WITH CHECK (rbac.rbac_check('lesson', 'create'));

DROP POLICY IF EXISTS lessons_update_rbac_authenticated ON lessons;
CREATE POLICY lessons_update_rbac_authenticated
ON lessons
FOR UPDATE
TO authenticated
USING (rbac.rbac_check('lesson', 'update'))
WITH CHECK (rbac.rbac_check('lesson', 'update'));

GRANT SELECT, INSERT, UPDATE ON lessons TO authenticated;
REVOKE DELETE ON lessons FROM authenticated;

-- ============================ survey_questions ============================
DROP POLICY IF EXISTS survey_questions_all_authenticated ON survey_questions;

DROP POLICY IF EXISTS survey_questions_select_rbac_authenticated ON survey_questions;
CREATE POLICY survey_questions_select_rbac_authenticated
ON survey_questions
FOR SELECT
TO authenticated
USING (rbac.rbac_check('survey_question', 'read'));

DROP POLICY IF EXISTS survey_questions_select_public_authenticated ON survey_questions;
CREATE POLICY survey_questions_select_public_authenticated
ON survey_questions
FOR SELECT
TO authenticated
USING (is_active = true AND is_deleted = false);

DROP POLICY IF EXISTS survey_questions_insert_rbac_authenticated ON survey_questions;
CREATE POLICY survey_questions_insert_rbac_authenticated
ON survey_questions
FOR INSERT
TO authenticated
WITH CHECK (rbac.rbac_check('survey_question', 'create'));

DROP POLICY IF EXISTS survey_questions_update_rbac_authenticated ON survey_questions;
CREATE POLICY survey_questions_update_rbac_authenticated
ON survey_questions
FOR UPDATE
TO authenticated
USING (rbac.rbac_check('survey_question', 'update'))
WITH CHECK (rbac.rbac_check('survey_question', 'update'));

GRANT SELECT, INSERT, UPDATE ON survey_questions TO authenticated;
REVOKE DELETE ON survey_questions FROM authenticated;

-- ============================ survey_responses ============================
DROP POLICY IF EXISTS survey_responses_select_authenticated ON survey_responses;
DROP POLICY IF EXISTS survey_responses_update_authenticated ON survey_responses;
DROP POLICY IF EXISTS survey_responses_delete_authenticated ON survey_responses;

DROP POLICY IF EXISTS survey_responses_select_rbac_authenticated ON survey_responses;
CREATE POLICY survey_responses_select_rbac_authenticated
ON survey_responses
FOR SELECT
TO authenticated
USING (rbac.rbac_check('survey_response', 'read'));

DROP POLICY IF EXISTS survey_responses_update_rbac_authenticated ON survey_responses;
CREATE POLICY survey_responses_update_rbac_authenticated
ON survey_responses
FOR UPDATE
TO authenticated
USING (rbac.rbac_check('survey_response', 'update'))
WITH CHECK (rbac.rbac_check('survey_response', 'update'));

GRANT SELECT, UPDATE ON survey_responses TO authenticated;
REVOKE INSERT, DELETE ON survey_responses FROM authenticated;

-- ============================ contact_messages ============================
DROP POLICY IF EXISTS contact_messages_select_authenticated ON contact_messages;
DROP POLICY IF EXISTS contact_messages_update_authenticated ON contact_messages;
DROP POLICY IF EXISTS contact_messages_delete_authenticated ON contact_messages;

DROP POLICY IF EXISTS contact_messages_select_rbac_authenticated ON contact_messages;
CREATE POLICY contact_messages_select_rbac_authenticated
ON contact_messages
FOR SELECT
TO authenticated
USING (rbac.rbac_check('contact_message', 'read'));

DROP POLICY IF EXISTS contact_messages_update_rbac_authenticated ON contact_messages;
CREATE POLICY contact_messages_update_rbac_authenticated
ON contact_messages
FOR UPDATE
TO authenticated
USING (rbac.rbac_check('contact_message', 'update'))
WITH CHECK (rbac.rbac_check('contact_message', 'update'));

GRANT SELECT, UPDATE ON contact_messages TO authenticated;
REVOKE INSERT, DELETE ON contact_messages FROM authenticated;