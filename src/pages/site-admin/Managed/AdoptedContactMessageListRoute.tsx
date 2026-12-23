import { AdminDataTable } from "@/components/generated/admin/AdminDataTable";
import { getAdminEntityConfig } from "@/components/generated/admin/entityConfigs";

export default function AdoptedContactMessageListRoute() {
  return <AdminDataTable config={getAdminEntityConfig("contact_message")} />;
}