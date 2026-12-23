import { AdminMessageDetail } from "@/components/generated/admin/AdminMessageDetail";
import { getAdminEntityConfig } from "@/components/generated/admin/entityConfigs";

export default function AdoptedContactMessageDetailRoute() {
  return <AdminMessageDetail config={getAdminEntityConfig("contact_message")} />;
}