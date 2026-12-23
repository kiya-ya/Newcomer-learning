import { RbacPermissionsScreen, PermissionGuard } from "wxz-web-builder-react-components/supabase-site-admin";
import { PageMeta } from "@/components/common/PageMeta";

export default function AdminRbacPermissionsRoute() {
  return (
    <>
      <PageMeta title={"权限管理"} description={"权限管理，用于站点后台运营与管理。"} />
      <PermissionGuard
        resource="site_admin"
        action="access"
      >
        <RbacPermissionsScreen data-route-wrapper="admin.rbac.permissions" />
      </PermissionGuard>
    </>
  );
}
