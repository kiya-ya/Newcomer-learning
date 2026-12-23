import { AdminDataTable } from "@/components/generated/admin/AdminDataTable";
import { getAdminEntityConfig } from "@/components/generated/admin/entityConfigs";

export default function AdoptedCourseCategoryListRoute() {
  return <AdminDataTable config={getAdminEntityConfig("course_category")} />;
}