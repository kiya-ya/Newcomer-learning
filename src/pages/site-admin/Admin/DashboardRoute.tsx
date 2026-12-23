import { DashboardScreen, DEFAULT_SITE_ADMIN_DASHBOARD_ITEMS, PermissionGuard } from "wxz-web-builder-react-components/supabase-site-admin";
import { PageMeta } from "@/components/common/PageMeta";

export default function AdminDashboardRoute() {
  return (
    <>
      <PageMeta title={"后台概览"} description={"后台概览，用于站点后台运营与管理。"} />
      <PermissionGuard
        resource="site_admin"
        action="access"
      >
        <DashboardScreen items={[...DEFAULT_SITE_ADMIN_DASHBOARD_ITEMS.filter((item) => !["course_category", "course", "lesson", "survey_question", "survey_response", "contact_message"].includes(item.permission?.resource ?? "")), ...[{"key": "managed_course_category", "label": "课程分类", "to": "/admin/managed/course_category", "description": "查看和管理课程分类。", "permission": {"action": "read", "resource": "course_category"}}, {"key": "managed_course", "label": "课程", "to": "/admin/managed/course", "description": "查看和管理课程。", "permission": {"action": "read", "resource": "course"}}, {"key": "managed_lesson", "label": "课时", "to": "/admin/managed/lesson", "description": "查看和管理课时。", "permission": {"action": "read", "resource": "lesson"}}, {"key": "managed_survey_question", "label": "入职申请题库", "to": "/admin/managed/survey_question", "description": "查看和管理入职申请题库。", "permission": {"action": "read", "resource": "survey_question"}}, {"key": "managed_survey_response", "label": "入职申请记录", "to": "/admin/managed/survey_response", "description": "查看和管理入职申请记录。", "permission": {"action": "read", "resource": "survey_response"}}, {"key": "managed_contact_message", "label": "联系留言", "to": "/admin/managed/contact_message", "description": "查看和管理联系留言。", "permission": {"action": "read", "resource": "contact_message"}}]]} data-route-wrapper="admin.dashboard" />
      </PermissionGuard>
    </>
  );
}
