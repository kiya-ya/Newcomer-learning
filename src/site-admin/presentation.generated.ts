import type { SiteAdminPresentationInput } from "wxz-web-builder-react-components/supabase-site-admin";

export const siteAdminGeneratedPresentationInput = {
  "experienceContractVersion": 1,
  "identity": {
    "adminLabel": "管理后台",
    "applicationName": "点点开黑 新用户学习中心",
    "logoText": "点点"
  },
  "recipes": {
    "auth": "centered",
    "contentWidth": "wide",
    "density": "comfortable",
    "editor": "sections",
    "list": "table",
    "navigation": "sidebar"
  },
  "resources": {},
  "scopeClassName": "wxz-host-site-admin",
  "semanticDomContractVersion": 1,
  "tokens": {
    "border": "hsl(var(--border))",
    "brand": "hsl(var(--primary))",
    "brandForeground": "hsl(var(--primary-foreground))",
    "canvas": "hsl(var(--background))",
    "danger": "hsl(var(--destructive))",
    "dangerForeground": "hsl(var(--destructive-foreground))",
    "focusRing": "hsl(var(--ring))",
    "fontSans": "inherit",
    "foreground": "hsl(var(--foreground))",
    "foregroundMuted": "hsl(var(--muted-foreground))",
    "radiusLg": "calc(var(--radius) + 4px)",
    "radiusMd": "var(--radius)",
    "radiusSm": "calc(var(--radius) - 2px)",
    "shadowCard": "0 12px 30px rgb(15 23 42 / 8%)",
    "success": "#167647",
    "surface": "hsl(var(--card))",
    "surfaceMuted": "hsl(var(--muted))",
    "warning": "#9a6700"
  }
} satisfies SiteAdminPresentationInput;
