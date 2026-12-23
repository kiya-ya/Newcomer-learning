import { defineSiteAdminEntryPolicy } from "wxz-web-builder-react-components/supabase-site-admin";

export const siteAdminEntryPolicy = defineSiteAdminEntryPolicy({
  "adminEntry": "direct-only",
  "authenticatedAdminEntry": "none",
  "hostMode": "website-with-admin",
  "memberEntry": "none",
  "version": 1
});
