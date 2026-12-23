import { AdminEntityDetail } from "@/components/generated/admin/AdminEntityDetail";
import { getAdminEntityConfig } from "@/components/generated/admin/entityConfigs";

export default function AdoptedSurveyQuestionDetailRoute() {
  return <AdminEntityDetail config={getAdminEntityConfig("survey_question")} />;
}