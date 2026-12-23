import { RbacAdminShellScreen, PermissionGuard } from "wxz-web-builder-react-components/supabase-site-admin";
import { PageMeta } from "@/components/common/PageMeta";

export default function AdminRbacLayoutRoute() {
  return (
    <>
      <PageMeta title={"角色与权限"} description={"角色与权限，用于站点后台运营与管理。"} />
      <PermissionGuard
        resource="site_admin"
        action="access"
      >
        <RbacAdminShellScreen data-route-wrapper="admin.rbac.layout" />
      </PermissionGuard>
    </>
  );
}
