import { AdminReceiptDetail } from "@/components/generated/admin/AdminReceiptDetail";
import { getAdminEntityConfig } from "@/components/generated/admin/entityConfigs";

export default function AdoptedSurveyResponseDetailRoute() {
  return <AdminReceiptDetail config={getAdminEntityConfig("survey_response")} />;
}