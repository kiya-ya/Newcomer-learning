import { AdminDataTable } from "@/components/generated/admin/AdminDataTable";
import { getAdminEntityConfig } from "@/components/generated/admin/entityConfigs";

export default function AdoptedSurveyResponseListRoute() {
  return <AdminDataTable config={getAdminEntityConfig("survey_response")} />;
}