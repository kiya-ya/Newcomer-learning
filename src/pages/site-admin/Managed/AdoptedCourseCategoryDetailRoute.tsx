import { AdminEntityDetail } from "@/components/generated/admin/AdminEntityDetail";
import { getAdminEntityConfig } from "@/components/generated/admin/entityConfigs";

export default function AdoptedCourseCategoryDetailRoute() {
  return <AdminEntityDetail config={getAdminEntityConfig("course_category")} />;
}