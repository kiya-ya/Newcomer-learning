import { WebsiteAssistantScreen, createWebsiteAssistantUrlLoader, PermissionGuard } from "wxz-web-builder-react-components/supabase-site-admin";
import { PageMeta } from "@/components/common/PageMeta";
import { useParams } from "react-router-dom";
import { supabase, supabaseUrl } from "@/lib/supabase";

const loadWebsiteAssistantUrl = createWebsiteAssistantUrlLoader({
  supabase,
  supabaseUrl,
  getSiteId: () => (window as Window & { __CONFIG__?: { siteId?: string } }).__CONFIG__?.siteId,
});

export default function WebsiteAssistantRoute() {
  const { tab } = useParams();
  const pageTitle = "网站助手";
  const pageDescription = "查看本站统计并管理智能问答和翻译。";
  return (
    <>
      <PageMeta title={pageTitle} description={pageDescription} />
      <PermissionGuard
        resource="site_admin"
        action="access"
      >
        <WebsiteAssistantScreen tab={tab} loadEmbedUrl={loadWebsiteAssistantUrl} data-route-wrapper="admin.website_assistant" />
      </PermissionGuard>
    </>
  );
}
