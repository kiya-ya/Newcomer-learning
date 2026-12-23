import { ForbiddenScreen } from "wxz-web-builder-react-components/supabase-site-admin";
import { PageMeta } from "@/components/common/PageMeta";

export default function AdminForbiddenRoute() {
  return (
    <>
      <PageMeta title={"无权访问"} description={"无权访问，用于站点后台运营与管理。"} />
      <ForbiddenScreen data-route-wrapper="admin.forbidden" />
    </>
  );
}
