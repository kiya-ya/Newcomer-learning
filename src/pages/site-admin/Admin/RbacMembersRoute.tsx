import { PermissionGuard } from "wxz-web-builder-react-components/supabase-site-admin";
import { PageMeta } from "@/components/common/PageMeta";
import { AdminMembersPage } from "@/components/generated/admin/AdminMembersPage";

export default function AdminRbacMembersRoute() {
  return (
    <>
      <PageMeta title={"成员管理"} description={"成员管理，用于站点后台运营与管理。"} />
      <PermissionGuard resource="site_admin" action="access">
        <AdminMembersPage />
      </PermissionGuard>
    </>
  );
}