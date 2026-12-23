import { LoginScreen } from "wxz-web-builder-react-components/supabase-site-admin";
import { PageMeta } from "@/components/common/PageMeta";

export default function AuthLoginRoute() {
  return (
    <>
      <PageMeta title={"登录"} description={"登录账户后继续访问站点服务。"} />
      <LoginScreen data-route-wrapper="auth.login" />
    </>
  );
}
