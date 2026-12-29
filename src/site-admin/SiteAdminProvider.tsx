import type { PropsWithChildren } from "react";
import {
  SiteAdminProvider as SiteAdminInternalProvider,
} from "wxz-web-builder-react-components/supabase-site-admin";
import "wxz-web-builder-react-components/supabase-site-admin/style.css";
import "./site-admin-overrides.css";
import { supabase } from "@/lib/supabase";
import { siteAdminConfig } from "./config";
import { siteAdminEntryPolicy } from "./entry-policy";
import { siteAdminPresentation } from "./presentation";

export function SiteAdminProvider({ children }: PropsWithChildren) {
  return (
    <SiteAdminInternalProvider
      supabase={supabase}
      baseUrl={`${window.location.origin}/rbac-api`}
      config={siteAdminConfig}
      presentation={siteAdminPresentation}
      entryPolicy={siteAdminEntryPolicy}
    >
      {children}
    </SiteAdminInternalProvider>
  );
}
