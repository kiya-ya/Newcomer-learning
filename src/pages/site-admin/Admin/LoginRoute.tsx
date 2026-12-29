import { PageMeta } from "@/components/common/PageMeta";
import PasswordLoginPage from "@/components/generated/PasswordLoginPage";

export default function AdminLoginRoute() {
  return (
    <>
      <PageMeta title={"管理后台登录"} description={"管理后台登录，用于站点后台运营与管理。"} />
      <PasswordLoginPage defaultReturnTo="/admin" />
    </>
  );
}
