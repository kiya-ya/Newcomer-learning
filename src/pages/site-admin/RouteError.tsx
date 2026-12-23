import { useRouteError } from "react-router-dom";
import {
  ScreenState,
  toSiteAdminError,
} from "wxz-web-builder-react-components/supabase-site-admin";

export default function SiteAdminRouteError() {
  const error = toSiteAdminError(useRouteError(), "SITE_ADMIN_ROUTE_FAILED");
  return (
    <ScreenState
      status="error"
      error={error}
      data-route-state="error"
    />
  );
}
