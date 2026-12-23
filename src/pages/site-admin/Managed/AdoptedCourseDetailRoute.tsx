import { AdminEntityDetail } from "@/components/generated/admin/AdminEntityDetail";
import { getAdminEntityConfig } from "@/components/generated/admin/entityConfigs";

export default function AdoptedCourseDetailRoute() {
  return <AdminEntityDetail config={getAdminEntityConfig("course")} />;
}