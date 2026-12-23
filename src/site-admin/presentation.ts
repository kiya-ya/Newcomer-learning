import {
  createSiteAdminPresentation,
  mergeSiteAdminPresentationInput,
} from "wxz-web-builder-react-components/supabase-site-admin";
import { siteAdminGeneratedPresentationInput } from "./presentation.generated";
import { siteAdminPresentationOverrides } from "./presentation.overrides";
import { siteAdminResourcePresentation } from "./resource-presentation";

export const siteAdminPresentation = createSiteAdminPresentation(
  mergeSiteAdminPresentationInput(siteAdminGeneratedPresentationInput, {
    ...siteAdminPresentationOverrides,
    resources: {
      ...siteAdminPresentationOverrides.resources,
      ...siteAdminResourcePresentation,
    },
  }),
);
