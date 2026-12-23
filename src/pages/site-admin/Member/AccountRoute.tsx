import { AccountScreen } from "wxz-web-builder-react-components/supabase-site-admin";
import { PageMeta } from "@/components/common/PageMeta";

export default function MemberAccountRoute() {
  return (
    <>
      <PageMeta title={"我的账户"} description={"我的账户，用于查看和管理个人业务信息。"} />
      <AccountScreen navigation={[]} data-route-wrapper="member.account" />
    </>
  );
}
