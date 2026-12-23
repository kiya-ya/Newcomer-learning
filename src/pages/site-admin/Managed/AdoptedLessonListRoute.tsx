import { AdminDataTable } from "@/components/generated/admin/AdminDataTable";
import { getAdminEntityConfig } from "@/components/generated/admin/entityConfigs";

export default function AdoptedLessonListRoute() {
  return <AdminDataTable config={getAdminEntityConfig("lesson")} />;
}