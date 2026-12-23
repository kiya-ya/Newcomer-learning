import { RbacRolesScreen, PermissionGuard } from "wxz-web-builder-react-components/supabase-site-admin";
import { PageMeta } from "@/components/common/PageMeta";

export default function AdminRbacRolesRoute() {
  return (
    <>
      <PageMeta title={"角色管理"} description={"角色管理，用于站点后台运营与管理。"} />
      <PermissionGuard
        resource="site_admin"
        action="access"
      >
        <RbacRolesScreen data-route-wrapper="admin.rbac.roles" />
      </PermissionGuard>
    </>
  );
}
