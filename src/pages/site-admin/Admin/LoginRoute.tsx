import { AdminLoginScreen } from "wxz-web-builder-react-components/supabase-site-admin";
import { PageMeta } from "@/components/common/PageMeta";

export default function AdminLoginRoute() {
  return (
    <>
      <PageMeta title={"管理后台登录"} description={"管理后台登录，用于站点后台运营与管理。"} />
      <AdminLoginScreen suspendPublicUltron data-route-wrapper="admin.login" />
    </>
  );
}
