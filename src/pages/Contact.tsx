import { useState } from "react";
import { FaCheck, FaWeixin } from "react-icons/fa6";
import { PageMeta } from "@/components/common/PageMeta";
import { Action, Container } from "@/components/generated/brand-kit";
import { createContactMessage } from "@/data/contactMessages";
import { cn } from "@/lib/utils";

const inputClass =
"mt-2 h-12 w-full rounded-[10px] border-2 border-content-hi bg-white px-3.5 text-[16px] text-content-hi placeholder:text-content-low shadow-[3px_3px_0_rgba(61,39,51,0.16)] transition-all focus:-translate-y-0.5 focus:shadow-[4px_4px_0_rgba(61,39,51,0.9)] focus:outline-none focus:ring-2 focus:ring-brand/30";

const wechatQrCode = {
  name: "夹心",
  alt: "夹心微信二维码",
  src: "https://material-image.wanwang.xin/1433479870908880/WS20261208103840000001/51d1677a-b4ef-4751-94e1-c1ceef981e6a.webp"
};


export default function Contact() {
  const [form, setForm] = useState({ contact: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleSubmit = async () => {
    const nextErrors: Record<string, string> = {};
    if (form.contact.trim().length < 5) nextErrors.contact = "请填写可联系的微信或手机号";
    if (!form.message.trim()) nextErrors.message = "请填写留言内容";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      await createContactMessage({
        name: "网站访客",
        contact: form.contact.trim(),
        topic: "联系我们",
        message: form.message.trim()
      });
      setSubmitted(true);
    } catch {
      setSubmitError("提交失败，请稍后重试。");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta
        title="联系我们 · 点点开黑"
        description="联系点点开黑：留言反馈课程学习、入职申请、账号安全与合作咨询，或扫码添加夹心微信沟通。"
        keywords={["联系点点开黑", "官方客服", "课程反馈", "入职申请问题", "合作咨询"]} />


      <Container className="pt-8 md:pt-10">
        <div className="max-w-[720px]">
          <p className="text-micro tracking-[0.14em] text-brand">联系我们</p>
          <h1
            data-font-role="page-h1"
            className="comic-title mt-2 text-[30px] leading-[1.18] tracking-[-0.01em] text-content-hi md:text-[42px]">

            有问题，直接说
          </h1>
          <p className="mt-3 max-w-[52ch] text-[15px] leading-[1.8] text-content-mid">
            扫码添加微信或在下方留言。我们会按提交顺序查看。
          </p>
        </div>
      </Container>

      <Container className="pb-section-sm pt-6 md:pb-section">
        <div className="rounded-[18px] border-2 border-content-hi bg-white p-5 shadow-[4px_4px_0_rgba(61,39,51,0.9)] md:p-7">
          <div className="grid gap-6 md:grid-cols-[280px_minmax(0,1fr)] md:gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className="flex flex-col items-center border-b-2 border-content-hi/10 pb-6 text-center md:border-b-0 md:border-r-2 md:pb-0 md:pr-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-[9px] border-2 border-content-hi bg-sun/55 text-content-hi shadow-[2px_2px_0_#3D2733]">
              <FaWeixin className="h-4 w-4" />
            </div>
            <p className="mt-4 text-[17px] leading-[1.4] text-content-hi">微信联系</p>
            
            <figure className="mt-4 w-full max-w-[260px]">
              <div className="overflow-hidden rounded-[10px] border-2 border-content-hi/20 bg-white p-1.5">
                <img
                  src={wechatQrCode.src}
                  alt={wechatQrCode.alt}
                  loading="lazy"
                  decoding="async"
                  className="aspect-square w-full rounded-[6px] object-contain" />
              </div>
              <figcaption className="mt-2 text-small text-content-hi">{wechatQrCode.name}</figcaption>
            </figure>
            <p className="mt-4 text-micro leading-[1.7] text-content-low">
              添加时请说明问题类型，谨防非官方账号与个人收款要求。
            </p>
          </div>

          <div className="min-w-0">
            {submitted ?
              <div className="flex min-h-[280px] flex-col items-start justify-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-trust/45 text-trust">
                  <FaCheck className="h-4 w-4" />
                </span>
                <h2 className="mt-4 text-[22px] leading-[1.35] text-content-hi">留言已提交</h2>
                <p className="mt-2 text-small leading-[1.75] text-content-mid">
                  已收到你的信息，工作人员会按顺序查看。如需补充，可以再提交一条留言。
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ contact: "", message: "" });
                  }}
                  className="mt-5 text-small text-brand transition-colors hover:text-brand-deep">

                  再写一条
                </button>
              </div> :

              <>
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <h2 className="text-[20px] leading-[1.4] text-content-hi">留言</h2>
                    <p className="mt-1 text-micro text-content-low">信息仅用于本次沟通</p>
                  </div>
                </div>

                <div className="mt-5">
                  <label htmlFor="contact-contact" className="text-micro text-content-low">
                    微信或手机号
                    <span className="ml-1 text-magenta">*</span>
                  </label>
                  <input
                    id="contact-contact"
                    type="tel"
                    value={form.contact}
                    onChange={(event) => update("contact", event.target.value)}
                    placeholder="便于回复"
                    autoComplete="tel"
                    className={cn(inputClass, errors.contact && "border-magenta")} />

                  {errors.contact ?
                  <p className="mt-1.5 text-micro text-magenta">{errors.contact}</p> :
                  null}
                </div>

                <div className="mt-4">
                  <label htmlFor="contact-message" className="text-micro text-content-low">
                    留言内容
                    <span className="ml-1 text-magenta">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={6}
                    value={form.message}
                    onChange={(event) => update("message", event.target.value)}
                    placeholder="请描述你的问题或想了解的事项"
                    className={cn(
                      "mt-2 w-full rounded-[10px] border-2 border-content-hi bg-white px-3.5 py-2.5 text-[16px] text-content-hi placeholder:text-content-low shadow-[3px_3px_0_rgba(61,39,51,0.16)] transition-all focus:-translate-y-0.5 focus:shadow-[4px_4px_0_rgba(61,39,51,0.9)] focus:outline-none focus:ring-2 focus:ring-brand/30",
                      errors.message && "border-magenta"
                    )} />

                  {errors.message ?
                  <p className="mt-1.5 text-micro text-magenta">{errors.message}</p> :
                  null}
                </div>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Action
                    onClick={() => void handleSubmit()}
                    disabled={submitting}
                    className="w-full sm:w-auto sm:min-w-[180px]">

                    {submitting ? "提交中…" : "提交留言"}
                  </Action>
                  <span className="text-micro text-content-low">提交后请保持联系方式畅通</span>
                </div>
                {submitError ?
                <p className="mt-3 text-small text-magenta" role="alert">
                    {submitError}
                  </p> :
                null}
              </>
              }
          </div>
          </div>
        </div>
      </Container>
    </>);

}