import { useEffect, useState } from "react";
import {
  FaArrowLeft,
  FaCheck,
  FaClipboardCheck,
  FaListCheck,
  FaShieldHalved } from
"react-icons/fa6";
import { PageMeta } from "@/components/common/PageMeta";
import { Action, Container, PageHead } from "@/components/generated/brand-kit";
import { Mascot } from "@/components/generated/Mascot";
import { WechatQrUpload } from "@/components/generated/WechatQrUpload";
import {
  getActiveSurveyQuestions,
  type SurveyQuestion } from
"@/data/surveyQuestions";
import {
  createSurveyResponse,
  type SurveyAnswer,
  type SurveyWillingness } from
"@/data/surveyResponses";
import { getPublishedCourses } from "@/data/courses";
import { siteContact, willingnessOptions } from "@/data/site";
import {
  countCompletedCourses,
  hasCompletedCourses,
  REQUIRED_COURSE_COUNT,
} from "@/lib/courseProgress";
import { cn } from "@/lib/utils";

const stepLabels = ["基本信息", "资格确认", "意愿与确认"];

const willingnessCopy: Record<SurveyWillingness, string> = {
  愿意: "希望进一步沟通，了解入职方式",
  考虑中: "有入职意愿，但还想了解更多信息",
  暂不愿意: "先学习课程，暂时不加入"
};

type WillingnessValue = "" | SurveyWillingness;

interface SurveyFormState {
  name: string;
  wechat: string;
  willingness: WillingnessValue;
  message: string;
  consent: boolean;
}

const initialForm: SurveyFormState = {
  name: "",
  wechat: "",
  willingness: "",
  message: "",
  consent: false
};

const inputClass =
"mt-2 h-12 w-full rounded-[10px] border-2 border-content-hi bg-white px-3.5 text-[16px] text-content-hi placeholder:text-content-low shadow-[3px_3px_0_rgba(61,39,51,0.16)] transition-all focus:-translate-y-0.5 focus:shadow-[4px_4px_0_rgba(61,39,51,0.9)] focus:outline-none focus:ring-2 focus:ring-brand/30";

function getQuestionOptions(question: SurveyQuestion): string[] {
  if (question.question_type !== "choice") return [];
  return question.options.
  split(/[,，]/).
  map((item) => item.trim()).
  filter(Boolean);
}

export default function Survey() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<SurveyFormState>(initialForm);
  const [questions, setQuestions] = useState<SurveyQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [questionsLoading, setQuestionsLoading] = useState(true);
  const [questionsError, setQuestionsError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [unlockChecking, setUnlockChecking] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [completedRequiredCount, setCompletedRequiredCount] = useState(0);
  const [requiredCourseCount, setRequiredCourseCount] = useState(REQUIRED_COURSE_COUNT);
  const [reference] = useState(() => `SQ${Date.now().toString().slice(-8)}`);

  const loadQuestions = async () => {
    setQuestionsLoading(true);
    setQuestionsError("");
    try {
      const rows = await getActiveSurveyQuestions();
      setQuestions(rows);
    } catch {
      setQuestionsError("题目加载失败，请稍后重试。");
    } finally {
      setQuestionsLoading(false);
    }
  };

  useEffect(() => {
    void loadQuestions();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const refreshUnlocked = async () => {
      try {
        const courses = await getPublishedCourses();
        const requiredSlugs = courses
          .slice(0, REQUIRED_COURSE_COUNT)
          .map((course) => course.slug)
          .filter(Boolean);
        if (cancelled) return;
        setRequiredCourseCount(requiredSlugs.length);
        setCompletedRequiredCount(countCompletedCourses(requiredSlugs));
        setUnlocked(
          requiredSlugs.length >= REQUIRED_COURSE_COUNT && hasCompletedCourses(requiredSlugs),
        );
      } catch {
        if (!cancelled) setUnlocked(false);
      } finally {
        if (!cancelled) setUnlockChecking(false);
      }
    };

    const refreshOnFocus = () => {
      void refreshUnlocked();
    };

    void refreshUnlocked();
    window.addEventListener("storage", refreshOnFocus);
    window.addEventListener("focus", refreshOnFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", refreshOnFocus);
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, []);

  const updateForm = <Key extends keyof SurveyFormState,>(
  key: Key,
  value: SurveyFormState[Key]) =>
  {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const updateAnswer = (questionId: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
    setErrors((prev) => {
      const key = `answer_${questionId}`;
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validateStep = (targetStep: number) => {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 1) {
      if (!form.name.trim()) nextErrors.name = "请填写点点开黑 UID";
      if (!form.wechat.trim()) nextErrors.wechat = "请上传微信二维码，方便工作人员联系你";
    }

    if (targetStep === 2) {
      if (questionsLoading) {
        nextErrors.questions = "题目正在加载，请稍后再试。";
      } else if (questionsError) {
        nextErrors.questions = "题目未能加载，请先重新加载题目。";
      } else if (questions.length === 0) {
        nextErrors.questions = "暂无可填写的题目，请稍后再试。";
      } else {
        questions.forEach((question) => {
          if (!answers[question.id]?.trim()) {
            nextErrors[`answer_${question.id}`] = "请完成这道题";
          }
        });
      }
    }

    if (targetStep === 3) {
      if (!form.willingness) nextErrors.willingness = "请选择你的加入意愿";
      if (!form.consent) nextErrors.consent = "请先阅读并同意信息使用说明";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const goNext = () => {
    if (!validateStep(step)) return;
    setStep((value) => Math.min(3, value + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBack = () => {
    setStep((value) => Math.max(1, value - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async () => {
    if (!validateStep(3)) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const answerSnapshot: SurveyAnswer[] = questions.map((question) => ({
        question_id: question.id,
        question: question.question_text,
        answer: answers[question.id]?.trim() ?? ""
      }));

      await createSurveyResponse({
        name: form.name.trim(),
        phone: null,
        wechat: form.wechat.trim(),
        game_experience: null,
        interest_areas: "",
        availability: null,
        willingness: form.willingness as SurveyWillingness,
        message: form.message.trim() || null,
        consent: form.consent,
        source: "web",
        reference,
        answers: answerSnapshot
      });
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError("提交失败，请稍后重试。如果问题持续，请通过官方渠道反馈。");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <>
        <PageMeta
          title="入职申请已提交 · 点点开黑"
          description="你的入职申请已提交，我们会按提交顺序查看。请保持联系方式畅通。"
          noindex />

        <Container className="py-section-sm md:py-section">
          <div className="comic-noise relative mx-auto max-w-[660px] overflow-hidden rounded-[22px] border-[3px] border-content-hi bg-white p-6 shadow-[8px_8px_0_rgba(61,39,51,0.9)] md:p-10">
            <span className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 overflow-hidden rounded-full border-4 border-white opacity-90 sm:h-28 sm:w-28">
              <Mascot variant="rose" />
            </span>
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-trust/60 bg-white text-trust">
                <FaCheck className="h-4 w-4" />
              </span>
              <div>
                <h1 className="text-[22px] leading-[1.3] text-content-hi md:text-[28px]">
                  入职申请已提交
                </h1>
                <p className="mt-1 text-small text-trust">
                  已收到你的信息 · 工作人员会按提交顺序查看
                </p>
              </div>
            </div>

            <dl className="mt-7 divide-y-2 divide-content-hi/10 border-y-2 border-content-hi/15 text-small">
              {[
              { label: "提交编号", value: reference },
              { label: "点点开黑UID", value: form.name },
              { label: "微信二维码", value: form.wechat ? "已上传" : "未上传" },
              { label: "入职意愿", value: form.willingness || "未填写" },
              { label: "补充说明", value: form.message || "无" }].
              map((row) =>
              <div key={row.label} className="flex gap-4 py-2.5">
                  <dt className="w-24 shrink-0 text-content-low">{row.label}</dt>
                  <dd className="min-w-0 flex-1 break-words text-content-hi">{row.value}</dd>
                </div>
              )}
            </dl>

            <div className="mt-7">
              <div className="flex items-center gap-2">
                <FaListCheck className="h-3.5 w-3.5 text-brand" />
                <h2 className="text-[16px] leading-[1.5] text-content-hi">资格确认</h2>
                <span className="text-micro text-content-low">{questions.length} 项</span>
              </div>
              <div className="mt-3 divide-y-2 divide-content-hi/10 border-y-2 border-content-hi/15">
                {questions.map((question) =>
                <div key={question.id} className="py-3 first:pt-3.5">
                    <p className="text-small leading-[1.65] text-content-mid">{question.question_text}</p>
                    <p className="mt-1 text-small leading-[1.6] text-content-hi">
                      {answers[question.id] || "未填写"}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <p className="mt-5 text-small leading-[1.8] text-content-mid">
              {siteContact.responseNote}
              如果信息需要更正，可以通过联系我们页面反馈，并附上提交编号。
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Action to="/courses">继续学习课程</Action>
              <Action to="/contact" tone="ghost">
                联系我们
              </Action>
            </div>
          </div>
        </Container>
      </>);

  }

  if (unlockChecking) {
    return (
      <>
        <PageMeta
          title="正在确认课程进度 · 点点开黑"
          description="正在确认前两堂课程的完成进度，请稍候。"
          noindex />

        <Container className="py-section-sm md:py-section">
          <div className="mx-auto max-w-[680px] rounded-[22px] border-[3px] border-content-hi bg-white p-6 text-center shadow-[8px_8px_0_rgba(61,39,51,0.9)] md:p-10">
            <p className="text-body text-content-mid">正在确认课程进度…</p>
          </div>
        </Container>
      </>);

  }

  if (!unlocked) {
    return (
      <>
        <PageMeta
          title="入职申请 · 先完成前两堂课程"
          description="完成学习中心前两堂课程视频后，才能填写点点开黑入职申请。"
          noindex />

        <PageHead
          eyebrow="入职申请"
          title="先看完前两堂课程，再来填写"
          description="不用急着做决定。先按顺序了解平台在做什么、怎么合作，两堂课程都看完后，这里会自动解锁。" />

        <Container className="py-section-sm md:py-section">
          <div className="comic-noise mx-auto max-w-[680px] rounded-[22px] border-[3px] border-content-hi bg-white p-6 text-center shadow-[8px_8px_0_rgba(61,39,51,0.9)] md:p-10">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-content-hi bg-brand-soft text-brand">
              <FaClipboardCheck className="h-5 w-5" />
            </span>
            <h2 className="mt-5 text-[22px] leading-[1.3] text-content-hi md:text-[28px]">
              完成前两堂课程后解锁
            </h2>
            <p className="mx-auto mt-3 max-w-[44ch] text-small leading-[1.8] text-content-mid">
              按顺序看完第一课和第二课。每堂视频播放结束后会记录完成，两堂都完成后入职申请才会开放。
            </p>
            <div className="mx-auto mt-5 max-w-[360px] rounded-[12px] border-2 border-content-hi/15 bg-base-soft/60 p-3.5 text-left">
              <div className="flex items-center justify-between text-small text-content-hi">
                <span>课程进度</span>
                <span>
                  已完成 {completedRequiredCount} / {Math.max(requiredCourseCount, REQUIRED_COURSE_COUNT)}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-soft">
                <div
                  className="h-full rounded-full bg-brand transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (completedRequiredCount / Math.max(requiredCourseCount, REQUIRED_COURSE_COUNT)) * 100)}%`,
                  }}
                />
              </div>
            </div>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Action to="/courses">去学习中心</Action>
              <Action to="/" tone="ghost">
                返回首页
              </Action>
            </div>
          </div>
        </Container>
      </>);

  }

  return (
    <>
      <PageMeta
        title="入职申请 · 点点开黑"
        description="填写点点开黑入职申请：基本信息、兼职资格确认、入职意愿。信息仅用于沟通与评估，提交后由工作人员按顺序查看。"
        keywords={["点点开黑入职申请", "入职意愿", "兼职资格", "语音厅", "新用户"]} />


      <Container className="pt-8 md:pt-10">
        <div className="mx-auto max-w-[860px]">
          <p className="text-micro tracking-[0.14em] text-brand">入职申请</p>
          <h1
            data-font-role="page-h1"
            className="comic-title mt-2 text-[30px] leading-[1.18] tracking-[-0.01em] text-content-hi md:text-[42px]">

            填写入职申请
          </h1>
          <p className="mt-3 max-w-[54ch] text-[15px] leading-[1.8] text-content-mid">
            填写基本信息与资格确认。
          </p>
          <p className="mt-2 text-micro text-content-low">约 2分钟</p>
        </div>
      </Container>

      <Container className="pb-section-sm pt-6 md:pb-section">
        <div className="mx-auto max-w-[860px]">
          <div className="min-w-0">
            <div className="hidden items-center gap-3 md:flex">
              {stepLabels.map((label, index) => {
                const current = index + 1;
                const completed = current < step;
                const active = current === step;
                return (
                  <div key={label} className="flex flex-1 items-center gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-micro",
                          active && "border-brand bg-brand text-white",
                          completed && "border-trust text-trust",
                          !active && !completed && "border-hairline text-content-low"
                        )}>

                        {completed ? <FaCheck className="h-3 w-3" /> : current}
                      </span>
                      <span
                        className={cn(
                          "text-small",
                          active ? "text-content-hi" : "text-content-mid"
                        )}>

                        {label}
                      </span>
                    </div>
                    {index < stepLabels.length - 1 ?
                    <span
                      className={cn("h-px flex-1", completed ? "bg-trust/60" : "bg-hairline")}
                      aria-hidden="true" /> :

                    null}
                  </div>);

              })}
            </div>

            <div className="mt-5 md:hidden">
              <p className="text-small text-content-hi">
                步骤 {step}/3 · {stepLabels[step - 1]}
              </p>
              <div className="mt-2 h-0.5 w-full bg-hairline">
                <div
                  className="h-0.5 bg-brand transition-all duration-300"
                  style={{ width: `${step / 3 * 100}%` }} />

              </div>
            </div>

            <div className="comic-halftone-soft relative mt-6 rounded-[20px] border-[3px] border-content-hi bg-white p-5 shadow-[7px_7px_0_rgba(61,39,51,0.9)] md:mt-8 md:p-8">
              {step === 1 ?
              <div>
                  <h2 className="text-[22px] leading-[1.4] text-content-hi">先认识一下你</h2>
                  <p className="mt-1.5 text-small leading-[1.7] text-content-mid">
                    先填写点点开黑 UID，并上传微信二维码，方便工作人员与你确认。
                  </p>

                  <div className="mt-4 rounded-[12px] border-2 border-content-hi/20 bg-sun/15 px-4 py-3.5">
                    <p className="text-small text-content-hi">UID 在哪里看？</p>
                    <ol className="mt-2.5 grid gap-2 text-micro text-content-mid sm:grid-cols-4">
                      <li className="flex items-center gap-2">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-[10px] text-white">1</span>
                        打开点点开黑 App
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-[10px] text-white">2</span>
                        点击「我的」
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-[10px] text-white">3</span>
                        查看顶部 UID
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-[10px] text-white">4</span>
                        复制并填写
                      </li>
                    </ol>
                  </div>

                  <div className="mt-5 grid gap-5 sm:grid-cols-2 sm:items-start">
                    <div>
                      <label htmlFor="survey-name" className="text-micro text-content-low">
                        点点开黑 UID
                        <span className="ml-1 text-magenta">*</span>
                      </label>
                      <input
                      id="survey-name"
                      value={form.name}
                      onChange={(event) => updateForm("name", event.target.value)}
                      placeholder="例如：34315471"
                      autoComplete="username"
                      className={cn(inputClass, errors.name && "border-magenta")} />

                      {errors.name ?
                    <p className="mt-1.5 text-micro text-magenta">{errors.name}</p> :

                    <p className="mt-1.5 text-micro text-content-low">按上方四步，在「我的」页顶部复制 UID。</p>
                    }
                    </div>

                    <div>
                      <p className="text-micro text-content-low">
                        微信二维码
                        <span className="ml-1 text-magenta">*</span>
                      </p>
                      <WechatQrUpload
                        value={form.wechat}
                        onChange={(value) => updateForm("wechat", value)}
                        error={errors.wechat}
                        disabled={submitting}
                      />
                      {!errors.wechat ?
                    <p className="mt-1.5 text-micro text-content-low">
                      二维码仅用于工作人员联系，不会公开展示。
                    </p> :
                    null}
                    </div>
                  </div>

                  <figure className="mt-5 overflow-hidden rounded-[12px] border-2 border-content-hi/20 bg-white">
                    <img
                    src="https://material-image.wanwang.xin/1433479870908880/WS20261208103840000001/a99a669f-915a-4bc8-90f5-95fb31e7385e.webp"
                    alt="点点开黑个人资料页 UID 位置示例"
                    width={1080}
                    height={312}
                    loading="eager"
                    fetchPriority="low"
                    decoding="async"
                    className="max-h-[150px] w-full object-cover object-top" />

                    <figcaption className="border-t-2 border-dashed border-content-hi/15 px-3 py-2 text-micro text-content-low">
                      示例：打开 App「我的」页，在顶部头像旁查看 UID
                    </figcaption>
                  </figure>

                  <div className="mt-6 flex items-start gap-2 rounded-[12px] border-2 border-content-hi/25 bg-brand-soft/40 p-4 text-micro leading-[1.7] text-content-mid">
                    <FaShieldHalved className="mt-0.5 h-3 w-3 shrink-0 text-trust" />
                    UID 与微信二维码仅用于本次入职申请沟通，不会用于无关用途。
                  </div>
                </div> :
              null}

              {step === 2 ?
              <div>
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <div>
                      <h2 className="text-[20px] leading-[1.4] text-content-hi">资格确认</h2>
                      <p className="mt-1.5 text-small leading-[1.7] text-content-mid">
                        以下题目来自入职申请题库，请按你的真实情况选择。没有标准答案，方便我们提前了解。
                      </p>
                    </div>
                    <span className="text-micro text-content-low">
                      {questionsLoading ? "正在加载题目…" : `共 ${questions.length} 题`}
                    </span>
                  </div>

                  {questionsLoading ?
                <div className="mt-6 space-y-4">
                      {Array.from({ length: 4 }).map((_, index) =>
                  <div
                    key={index}
                    className="h-28 animate-pulse rounded-[14px] border-2 border-content-hi/20 bg-brand-soft/35" />

                  )}
                    </div> :
                questionsError ?
                <div className="mt-6 rounded-[16px] border-2 border-magenta bg-white px-5 py-8 text-center shadow-[4px_4px_0_rgba(61,39,51,0.9)]">
                      <p className="text-small text-content-mid">{questionsError}</p>
                      <Action size="sm" className="mt-4" onClick={() => void loadQuestions()}>
                        重新加载题目
                      </Action>
                      {errors.questions ?
                  <p className="mt-2 text-micro text-magenta">{errors.questions}</p> :
                  null}
                    </div> :

                <div className="mt-6 space-y-4">
                      {questions.map((question, index) => {
                    const options = getQuestionOptions(question);
                    const error = errors[`answer_${question.id}`];
                    return (
                      <div
                        key={question.id}
                        className="relative rounded-[14px] border-2 border-content-hi bg-white p-4 shadow-[3px_3px_0_rgba(61,39,51,0.85)] sm:p-5">

                            <div className="flex items-start gap-3">
                              <span className="mt-0.5 flex h-6 w-6 shrink-0 -rotate-3 items-center justify-center rounded-[5px] border-2 border-content-hi bg-sun/65 text-[10px] leading-none text-content-hi">
                                {String(index + 1).padStart(2, "0")}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-[15px] leading-[1.65] text-content-hi">
                                  {question.question_text}
                                  <span className="ml-1 text-magenta">*</span>
                                </p>
                                {question.help_text ?
                            <p className="mt-1 text-micro leading-[1.6] text-content-low">
                                    {question.help_text}
                                  </p> :
                            null}

                                {question.question_type === "choice" ?
                            <div className="mt-3 flex flex-wrap gap-2">
                                    {options.map((option) => {
                                const active = answers[question.id] === option;
                                return (
                                  <button
                                    key={option}
                                    type="button"
                                    onClick={() => updateAnswer(question.id, option)}
                                    aria-pressed={active}
                                    className={cn(
                                      "h-9 rounded-[8px] border-2 px-4 text-small transition-all",
                                      active ?
                                      "-rotate-1 border-content-hi bg-brand text-white shadow-[2px_2px_0_#3D2733]" :
                                      "border-content-hi/30 bg-white text-content-mid hover:border-content-hi hover:text-content-hi"
                                    )}>

                                          {option}
                                        </button>);

                              })}
                                  </div> :

                            <textarea
                              rows={3}
                              aria-label={question.question_text}
                              value={answers[question.id] ?? ""}
                              onChange={(event) => updateAnswer(question.id, event.target.value)}
                              placeholder="可以具体写下来，方便我们提前准备"
                              className={cn(
                                "mt-3 w-full rounded-[10px] border-2 border-content-hi bg-white px-3.5 py-2.5 text-[16px] text-content-hi placeholder:text-content-low shadow-[3px_3px_0_rgba(61,39,51,0.16)] transition-all focus:-translate-y-0.5 focus:shadow-[4px_4px_0_rgba(61,39,51,0.9)] focus:outline-none focus:ring-2 focus:ring-brand/30",
                                error && "border-magenta"
                              )} />

                            }

                                {error ?
                            <p className="mt-1.5 text-micro text-magenta">{error}</p> :
                            null}
                              </div>
                            </div>
                          </div>);

                  })}
                    </div>
                }

                  {errors.questions && !questionsError ?
                <p className="mt-3 text-micro text-magenta">{errors.questions}</p> :
                null}
                </div> :
              null}

              {step === 3 ?
              <div>
                  <h2 className="text-[20px] leading-[1.4] text-content-hi">最后确认一下</h2>
                  <p className="mt-1.5 text-small leading-[1.7] text-content-mid">
                    选择你的加入意愿，并确认信息使用说明。
                  </p>

                  <div className="mt-5">
                    <p className="text-micro text-content-low">
                      是否愿意加入
                      <span className="ml-1 text-magenta">*</span>
                    </p>
                    <div className="mt-2.5 grid gap-2.5">
                      {willingnessOptions.map((option) => {
                      const active = form.willingness === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => updateForm("willingness", option)}
                          aria-label={`${option}，${willingnessCopy[option]}`}
                          aria-pressed={active}
                          className={cn(
                            "flex items-start gap-3 rounded-[12px] border-2 px-4 py-3 text-left transition-all",
                            active ?
                            "-rotate-[0.5deg] border-content-hi bg-brand-soft/60 shadow-[3px_3px_0_#3D2733]" :
                            "border-content-hi/25 bg-white shadow-[2px_2px_0_rgba(61,39,51,0.12)] hover:border-content-hi"
                          )}>

                            <span
                            className={cn(
                              "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2",
                              active ? "border-brand bg-brand text-white" : "border-content-low"
                            )}>

                              {active ? <FaCheck className="h-2 w-2" aria-hidden="true" /> : null}
                            </span>
                            <span>
                              <span className={cn("block text-small", active ? "text-brand-deep" : "text-content-hi")}>
                                {option}
                              </span>
                              <span className="mt-0.5 block text-micro leading-[1.6] text-content-mid">
                                {willingnessCopy[option]}
                              </span>
                            </span>
                          </button>);

                    })}
                    </div>
                    {errors.willingness ?
                  <p className="mt-1.5 text-micro text-magenta">{errors.willingness}</p> :
                  null}
                  </div>

                  <div className="mt-5">
                    <label htmlFor="survey-message" className="text-micro text-content-low">
                      补充说明（选填）
                    </label>
                    <textarea
                    id="survey-message"
                    rows={4}
                    value={form.message}
                    onChange={(event) => updateForm("message", event.target.value)}
                    placeholder="可以写写你方便的时间、想了解的问题，或简单介绍一下自己"
                    className="mt-2 w-full rounded-[10px] border-2 border-content-hi bg-white px-3.5 py-2.5 text-[16px] text-content-hi placeholder:text-content-low shadow-[3px_3px_0_rgba(61,39,51,0.16)] transition-all focus:-translate-y-0.5 focus:shadow-[4px_4px_0_rgba(61,39,51,0.9)] focus:outline-none focus:ring-2 focus:ring-brand/30" />

                  </div>

                  <div className="mt-5 rounded-[12px] border-2 border-content-hi/25 bg-white p-4">
                    <div className="flex items-start gap-3">
                      <input
                      id="survey-consent"
                      type="checkbox"
                      checked={form.consent}
                      onChange={(event) => updateForm("consent", event.target.checked)}
                      className="mt-1 h-4 w-4 shrink-0 accent-[#D0335A]" />

                      <label htmlFor="survey-consent" className="text-small leading-[1.7] text-content-mid">
                        我已阅读并同意：以上信息仅用于本次入职申请沟通与评估，不会用于无关用途。我理解提交入职申请不代表已经加入公司。
                        <span className="ml-1 text-magenta">*</span>
                      </label>
                    </div>
                    {errors.consent ?
                  <p className="mt-1.5 text-micro text-magenta">{errors.consent}</p> :
                  null}
                  </div>

                  <div className="mt-5 rounded-[12px] border-2 border-content-hi/25 bg-white p-4">
                    <p className="text-micro text-content-low">提交前确认</p>
                    <dl className="mt-2 grid gap-1.5 text-small sm:grid-cols-2">
                      <div className="flex gap-2">
                        <dt className="text-content-low">UID</dt>
                        <dd className="text-content-hi">{form.name || "未填写"}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="text-content-low">微信二维码</dt>
                        <dd className="text-content-hi">{form.wechat ? "已上传" : "未上传"}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="text-content-low">资格题</dt>
                        <dd className="text-content-hi">
                          {questions.filter((question) => answers[question.id]?.trim()).length} / {questions.length} 已完成
                        </dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="text-content-low">入职意愿</dt>
                        <dd className="text-content-hi">{form.willingness || "未选择"}</dd>
                      </div>
                    </dl>
                  </div>
                </div> :
              null}

              <div className="sticky bottom-0 z-10 -mx-5 -mb-5 mt-8 flex flex-col-reverse gap-3 border-t-2 border-content-hi/20 bg-base px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:flex-row sm:items-center sm:justify-between md:static md:mx-0 md:mb-0 md:border-0 md:bg-transparent md:px-0 md:pb-0">
                <button
                  type="button"
                  onClick={goBack}
                  disabled={step === 1 || submitting}
                  className="inline-flex items-center justify-center gap-2 text-small text-content-mid transition-colors hover:text-content-hi disabled:cursor-not-allowed disabled:opacity-40 sm:justify-start">

                  <FaArrowLeft className="h-3 w-3" aria-hidden="true" />
                  上一步
                </button>
                {step < 3 ?
                <Action onClick={goNext} className="w-full sm:w-auto sm:min-w-[160px]">
                    下一步
                  </Action> :

                <Action
                  onClick={() => void handleSubmit()}
                  disabled={submitting}
                  className="w-full sm:w-auto sm:min-w-[200px]">

                    {submitting ? "提交中…" : "提交入职申请"}
                  </Action>
                }
              </div>

              {submitError ?
              <p className="mt-3 text-small text-magenta" role="alert">
                  {submitError}
                </p> :
              null}
            </div>
          </div>
        </div>
      </Container>
    </>);

}