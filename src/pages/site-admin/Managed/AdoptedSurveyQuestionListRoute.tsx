import { AdminDataTable } from "@/components/generated/admin/AdminDataTable";
import { getAdminEntityConfig } from "@/components/generated/admin/entityConfigs";

export default function AdoptedSurveyQuestionListRoute() {
  return <AdminDataTable config={getAdminEntityConfig("survey_question")} />;
}