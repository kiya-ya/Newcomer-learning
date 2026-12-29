import { PageMeta } from "@/components/common/PageMeta";
import PasswordLoginPage from "@/components/generated/PasswordLoginPage";

export default function AuthLoginRoute() {
  return (
    <>
      <PageMeta title={"账号登录"} description={"使用账号密码登录站点管理后台。"} />
      <PasswordLoginPage defaultReturnTo="/admin" />
    </>
  );
}
