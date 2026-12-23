import { AdminEntityDetail } from "@/components/generated/admin/AdminEntityDetail";
import { getAdminEntityConfig } from "@/components/generated/admin/entityConfigs";

export default function AdoptedLessonDetailRoute() {
  return <AdminEntityDetail config={getAdminEntityConfig("lesson")} />;
}