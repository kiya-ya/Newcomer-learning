import { AdminShellScreen, SiteAdminGuard } from "wxz-web-builder-react-components/supabase-site-admin";
import { PageMeta } from "@/components/common/PageMeta";

const NAV_ITEMS = [
  { key: "managed_survey_response", label: "入职申请记录", to: "/admin/managed/survey_response", permission: { action: "read", resource: "survey_response" } },
  { key: "managed_contact_message", label: "联系留言", to: "/admin/managed/contact_message", permission: { action: "read", resource: "contact_message" } },
  { key: "managed_course", label: "课程", to: "/admin/managed/course", permission: { action: "read", resource: "course" } },
  { key: "managed_lesson", label: "课时", to: "/admin/managed/lesson", permission: { action: "read", resource: "lesson" } },
  { key: "managed_course_category", label: "课程分类", to: "/admin/managed/course_category", permission: { action: "read", resource: "course_category" } },
  { key: "managed_survey_question", label: "入职申请题库", to: "/admin/managed/survey_question", permission: { action: "read", resource: "survey_question" } },
];

export default function AdminLayoutRoute() {
  return (
    <>
      <PageMeta title={"管理后台"} description={"管理后台，用于站点后台运营与管理。"} />
      <SiteAdminGuard>
        <AdminShellScreen
          guarded={false}
          showAccountActions
          titleElement="div"
          showSystemFeatures={false}
          data-route-wrapper="admin.layout"
          navigation={NAV_ITEMS}
        />
      </SiteAdminGuard>
    </>
  );
}
