import { defineSiteAdminConfig } from "wxz-web-builder-react-components/supabase-site-admin";

export const SITE_ADMIN_CONFIG_DIGEST = "sha256:80b25f45d0ea775fbe68a6defae562a27895e4bb7fd233ae1186ce58ac731e4f";

export const siteAdminConfig = defineSiteAdminConfig({
  "configDigest": "sha256:80b25f45d0ea775fbe68a6defae562a27895e4bb7fd233ae1186ce58ac731e4f",
  "databaseRpcContractVersion": 3,
  "modules": {
    "assets": false,
    "case": false,
    "faq": false,
    "forms": false,
    "lead": false,
    "seo": false,
    "service": false,
    "simple_booking": false,
    "team": false,
    "testimonial": false
  },
  "profile": "base",
  "version": 1
});
