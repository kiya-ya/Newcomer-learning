import type { ReactNode } from "react";
import {
  createCourseCategory,
  deleteCourseCategory,
  getCourseCategories,
  getCourseCategoryById,
  updateCourseCategory,
  type CourseCategoryInput,
} from "@/data/courseCategories";
import {
  createCourse,
  deleteCourse,
  getCourseById,
  getCourses,
  updateCourse,
  type CourseInput,
} from "@/data/courses";
import {
  createLesson,
  deleteLesson,
  getAllLessonsAdmin,
  getLessonById,
  updateLesson,
  type LessonInput,
} from "@/data/lessons";
import {
  createSurveyQuestion,
  deleteSurveyQuestion,
  getAllSurveyQuestions,
  getSurveyQuestionById,
  updateSurveyQuestion,
  type SurveyQuestionInput,
  type SurveyQuestionType,
} from "@/data/surveyQuestions";
import {
  deleteSurveyResponse,
  getSurveyResponseById,
  getSurveyResponses,
  updateSurveyResponse,
} from "@/data/surveyResponses";
import {
  deleteContactMessage,
  getContactMessageById,
  getContactMessages,
  updateContactMessage,
  type ContactMessageStatus,
} from "@/data/contactMessages";
import type {
  AdminEntityConfig,
  AdminEntityKey,
  AdminFormValues,
  AdminRecord,
} from "./adminTypes";
import { displayText, formatDateTime } from "./adminUtils";
import { StatusPill } from "./adminUi";

function asRecord<T extends object>(value: T): AdminRecord {
  return value as unknown as AdminRecord;
}

function textField(values: AdminFormValues, key: string): string {
  return String(values[key] ?? "").trim();
}

function nullableField(values: AdminFormValues, key: string): string | null {
  const value = textField(values, key);
  return value || null;
}

function numberField(values: AdminFormValues, key: string): number {
  const value = Number(values[key]);
  return Number.isFinite(value) ? value : 0;
}

function boolField(values: AdminFormValues, key: string): boolean {
  return Boolean(values[key]);
}

function idOf(record: AdminRecord): string {
  return String(record.id ?? "");
}

function slugCell(value: unknown): ReactNode {
  return (
    <code className="rounded bg-[#F8F1F3] px-1.5 py-0.5 text-[12px] text-content-mid">{displayText(value)}</code>
  );
}

function activePill(value: unknown, activeLabel: string, inactiveLabel: string): ReactNode {
  return value ? <StatusPill tone="success">{activeLabel}</StatusPill> : <StatusPill>{inactiveLabel}</StatusPill>;
}

function countText(value: unknown): string {
  return value === null || value === undefined || value === "" ? "—" : String(value);
}

const courseCategoryConfig: AdminEntityConfig = {
  key: "course_category",
  title: "课程分类表",
  singular: "课程分类",
  description: "维护学习中心的课程分类、标识与展示顺序。",
  permissionResource: "course_category",
  listPath: "/admin/managed/course_category",
  detailMode: "form",
  canCreate: true,
  detailLabel: "编辑",
  searchPlaceholder: "搜索分类名称、标识或描述",
  fields: [
    { key: "name", label: "分类名称", type: "text", required: true, placeholder: "例如：新人入门" },
    { key: "slug", label: "分类标识", type: "text", required: true, placeholder: "例如：newcomer", help: "用于前台地址，需保持唯一。" },
    { key: "description", label: "分类描述", type: "textarea", placeholder: "一句话说明该分类的内容" },
    { key: "sort_order", label: "排序", type: "number", defaultValue: 0, required: true, help: "数值越小越靠前。" },
  ],
  columns: [
    { key: "name", label: "分类名称", className: "min-w-[150px]", render: (record) => <span className="font-medium text-content-hi">{displayText(record.name)}</span> },
    { key: "slug", label: "分类标识", className: "min-w-[140px]", render: (record) => slugCell(record.slug) },
    { key: "description", label: "分类描述", className: "min-w-[240px]", render: (record) => <span className="text-content-mid">{displayText(record.description)}</span> },
    { key: "sort_order", label: "排序", className: "w-[90px]", render: (record) => <span className="tabular-nums">{countText(record.sort_order)}</span> },
    { key: "updated_at", label: "更新时间", className: "min-w-[170px]", render: (record) => <span className="text-content-mid">{formatDateTime(record.updated_at)}</span> },
  ],
  defaultSort: { key: "sort_order", direction: "asc" },
  searchFields: ["name", "slug", "description"],
  rowLabel: (record) => displayText(record.name),
  list: async () => (await getCourseCategories()).map(asRecord),
  get: async (id) => {
    const item = await getCourseCategoryById(id);
    return item ? asRecord(item) : null;
  },
  save: async (values, id) => {
    const input: CourseCategoryInput = {
      name: textField(values, "name"),
      slug: textField(values, "slug"),
      description: nullableField(values, "description"),
      sort_order: numberField(values, "sort_order"),
    };
    if (id) await updateCourseCategory(id, input);
    else await createCourseCategory(input);
  },
  remove: deleteCourseCategory,
  exportColumns: [
    { key: "id", label: "分类ID" },
    { key: "name", label: "分类名称" },
    { key: "slug", label: "分类标识" },
    { key: "description", label: "分类描述" },
    { key: "sort_order", label: "排序" },
    { key: "created_at", label: "创建时间" },
    { key: "updated_at", label: "更新时间" },
  ],
};

const courseConfig: AdminEntityConfig = {
  key: "course",
  title: "课程表",
  singular: "课程",
  description: "维护课程内容、封面、视频、分类和上架状态。",
  permissionResource: "course",
  listPath: "/admin/managed/course",
  detailMode: "form",
  canCreate: true,
  detailLabel: "编辑",
  searchPlaceholder: "搜索课程标题、标识、简介或讲师",
  lookup: { categories: true },
  fields: [
    { key: "title", label: "课程标题", type: "text", required: true, placeholder: "例如：新人第一课" },
    { key: "slug", label: "课程标识", type: "text", required: true, placeholder: "例如：first-day", help: "用于前台地址，需保持唯一。" },
    { key: "category_id", label: "所属分类", type: "select", optionsKey: "categories" },
    { key: "duration", label: "课程时长", type: "text", placeholder: "例如：08:20" },
    { key: "summary", label: "课程摘要", type: "textarea", required: true, fullWidth: true, placeholder: "用于课程列表的简短介绍" },
    { key: "description", label: "课程详情", type: "textarea", fullWidth: true, placeholder: "课程完整介绍" },
    { key: "key_points", label: "课程要点", type: "textarea", fullWidth: true, placeholder: "用英文逗号分隔，例如：了解公司,熟悉规则" },
    { key: "suitable_for", label: "适合人群", type: "text", placeholder: "例如：刚加入的新用户" },
    { key: "instructor", label: "讲师", type: "text", placeholder: "讲师或出品团队" },
    { key: "cover_url", label: "课程封面", type: "text", fullWidth: true, upload: "image", help: "可直接上传图片，上传后自动填入地址；建议使用 16:9 横图。" },
    { key: "video_url", label: "课程视频", type: "text", fullWidth: true, upload: "video", help: "可直接上传 MP4/WebM/MOV 文件，也可粘贴已有视频地址。" },
    { key: "sort_order", label: "排序", type: "number", defaultValue: 0, required: true },
    { key: "is_published", label: "上架状态", type: "switch", defaultValue: true },
  ],
  columns: [
    { key: "title", label: "课程标题", className: "min-w-[220px]", render: (record) => <span className="font-medium text-content-hi">{displayText(record.title)}</span> },
    { key: "slug", label: "课程标识", className: "min-w-[160px]", render: (record) => slugCell(record.slug) },
    { key: "category_id", label: "所属分类", className: "min-w-[130px]", render: (record, context) => <span className="text-content-mid">{context.categoryName(record.category_id)}</span> },
    { key: "duration", label: "时长", className: "w-[90px]", render: (record) => <span className="tabular-nums text-content-mid">{displayText(record.duration)}</span> },
    { key: "is_published", label: "上架状态", className: "w-[110px]", render: (record) => activePill(record.is_published, "已上架", "未上架") },
    { key: "sort_order", label: "排序", className: "w-[80px]", render: (record) => <span className="tabular-nums text-content-mid">{countText(record.sort_order)}</span> },
    { key: "updated_at", label: "更新时间", className: "min-w-[170px]", render: (record) => <span className="text-content-mid">{formatDateTime(record.updated_at)}</span> },
  ],
  filters: [
    { key: "is_published", label: "上架状态", options: [{ label: "已上架", value: "true" }, { label: "未上架", value: "false" }] },
  ],
  defaultSort: { key: "sort_order", direction: "asc" },
  searchFields: ["title", "slug", "summary", "instructor", "duration"],
  searchText: (record, context) =>
    [record.title, record.slug, record.summary, record.instructor, record.duration, context.categoryName(record.category_id)]
      .map((value) => String(value ?? ""))
      .join(" "),
  rowLabel: (record) => displayText(record.title),
  list: async () => (await getCourses()).map(asRecord),
  get: async (id) => {
    const item = await getCourseById(id);
    return item ? asRecord(item) : null;
  },
  save: async (values, id) => {
    const input: CourseInput = {
      title: textField(values, "title"),
      slug: textField(values, "slug"),
      category_id: nullableField(values, "category_id"),
      summary: textField(values, "summary"),
      description: nullableField(values, "description"),
      key_points: textField(values, "key_points"),
      suitable_for: nullableField(values, "suitable_for"),
      cover_url: nullableField(values, "cover_url"),
      video_url: nullableField(values, "video_url"),
      duration: nullableField(values, "duration"),
      instructor: nullableField(values, "instructor"),
      sort_order: numberField(values, "sort_order"),
      is_published: boolField(values, "is_published"),
    };
    if (id) await updateCourse(id, input);
    else await createCourse(input);
  },
  remove: deleteCourse,
  exportColumns: [
    { key: "id", label: "课程ID" },
    { key: "title", label: "课程标题" },
    { key: "slug", label: "课程标识" },
    { key: "category_name", label: "所属分类" },
    { key: "summary", label: "课程摘要" },
    { key: "description", label: "课程详情" },
    { key: "key_points", label: "课程要点" },
    { key: "suitable_for", label: "适合人群" },
    { key: "cover_url", label: "封面图" },
    { key: "video_url", label: "视频地址" },
    { key: "duration", label: "时长" },
    { key: "instructor", label: "讲师" },
    { key: "sort_order", label: "排序" },
    { key: "is_published", label: "是否上架" },
    { key: "created_at", label: "创建时间" },
    { key: "updated_at", label: "更新时间" },
  ],
  exportRow: (record, context) => ({
    ...record,
    category_name: context.categoryName(record.category_id),
    is_published: record.is_published ? "是" : "否",
  }),
};

const lessonConfig: AdminEntityConfig = {
  key: "lesson",
  title: "课时表",
  singular: "课时",
  description: "维护课程下的课时标题、视频与播放顺序。",
  permissionResource: "lesson",
  listPath: "/admin/managed/lesson",
  detailMode: "form",
  canCreate: true,
  detailLabel: "编辑",
  searchPlaceholder: "搜索课时标题或所属课程",
  lookup: { courses: true },
  fields: [
    { key: "course_id", label: "所属课程", type: "select", required: true, optionsKey: "courses", fullWidth: true },
    { key: "title", label: "课时标题", type: "text", required: true, placeholder: "例如：课程导入" },
    { key: "duration", label: "课时时长", type: "text", placeholder: "例如：01:30" },
    { key: "video_url", label: "课时视频", type: "text", fullWidth: true, upload: "video", help: "可直接上传 MP4/WebM/MOV 文件，也可粘贴已有视频地址。" },
    { key: "sort_order", label: "排序", type: "number", defaultValue: 0, required: true },
  ],
  columns: [
    { key: "title", label: "课时标题", className: "min-w-[220px]", render: (record) => <span className="font-medium text-content-hi">{displayText(record.title)}</span> },
    { key: "course_id", label: "所属课程", className: "min-w-[220px]", render: (record, context) => <span className="text-content-mid">{context.courseTitle(record.course_id)}</span> },
    { key: "duration", label: "时长", className: "w-[90px]", render: (record) => <span className="tabular-nums text-content-mid">{displayText(record.duration)}</span> },
    { key: "sort_order", label: "排序", className: "w-[80px]", render: (record) => <span className="tabular-nums text-content-mid">{countText(record.sort_order)}</span> },
    { key: "updated_at", label: "更新时间", className: "min-w-[170px]", render: (record) => <span className="text-content-mid">{formatDateTime(record.updated_at)}</span> },
  ],
  defaultSort: { key: "sort_order", direction: "asc" },
  searchFields: ["title", "duration"],
  searchText: (record, context) =>
    [record.title, record.duration, context.courseTitle(record.course_id)].map((value) => String(value ?? "")).join(" "),
  rowLabel: (record) => displayText(record.title),
  list: async () => (await getAllLessonsAdmin()).map(asRecord),
  get: async (id) => {
    const item = await getLessonById(id);
    return item ? asRecord(item) : null;
  },
  save: async (values, id) => {
    const input: LessonInput = {
      course_id: textField(values, "course_id"),
      title: textField(values, "title"),
      duration: nullableField(values, "duration"),
      video_url: nullableField(values, "video_url"),
      sort_order: numberField(values, "sort_order"),
    };
    if (id) await updateLesson(id, input);
    else await createLesson(input);
  },
  remove: deleteLesson,
  exportColumns: [
    { key: "id", label: "课时ID" },
    { key: "course_title", label: "所属课程" },
    { key: "title", label: "课时标题" },
    { key: "duration", label: "时长" },
    { key: "video_url", label: "视频地址" },
    { key: "sort_order", label: "排序" },
    { key: "created_at", label: "创建时间" },
    { key: "updated_at", label: "更新时间" },
  ],
  exportRow: (record, context) => ({ ...record, course_title: context.courseTitle(record.course_id) }),
};

const surveyQuestionConfig: AdminEntityConfig = {
  key: "survey_question",
  title: "入职申请题库表",
  singular: "题目",
  description: "维护入职申请中的资格确认题目、选项与启用状态。",
  permissionResource: "survey_question",
  listPath: "/admin/managed/survey_question",
  detailMode: "form",
  canCreate: true,
  detailLabel: "编辑",
  searchPlaceholder: "搜索题目、选项或帮助提示",
  fields: [
    { key: "question_text", label: "题目内容", type: "textarea", required: true, fullWidth: true, placeholder: "填写提交人看到的题目" },
    {
      key: "question_type",
      label: "题目类型",
      type: "select",
      required: true,
      defaultValue: "choice",
      options: [
        { label: "选项", value: "choice" },
        { label: "文本", value: "text" },
      ],
    },
    { key: "options", label: "选项列表", type: "text", placeholder: "用英文逗号分隔", help: "选择题填写，文本题可留空。" },
    { key: "help_text", label: "帮助提示", type: "text", fullWidth: true, placeholder: "题目下方的补充说明" },
    { key: "sort_order", label: "排序", type: "number", defaultValue: 0, required: true },
    { key: "is_active", label: "启用状态", type: "switch", defaultValue: true },
  ],
  columns: [
    { key: "question_text", label: "题目内容", className: "min-w-[320px]", render: (record) => <span className="line-clamp-2 max-w-[520px] text-content-hi">{displayText(record.question_text)}</span> },
    { key: "question_type", label: "类型", className: "w-[90px]", render: (record) => <StatusPill tone="brand">{record.question_type === "text" ? "文本" : "选项"}</StatusPill> },
    { key: "options", label: "选项", className: "min-w-[160px]", render: (record) => <span className="text-content-mid">{displayText(record.options)}</span> },
    { key: "is_active", label: "启用状态", className: "w-[110px]", render: (record) => activePill(record.is_active, "已启用", "未启用") },
    { key: "sort_order", label: "排序", className: "w-[80px]", render: (record) => <span className="tabular-nums text-content-mid">{countText(record.sort_order)}</span> },
    { key: "updated_at", label: "更新时间", className: "min-w-[170px]", render: (record) => <span className="text-content-mid">{formatDateTime(record.updated_at)}</span> },
  ],
  filters: [
    { key: "is_active", label: "启用状态", options: [{ label: "已启用", value: "true" }, { label: "未启用", value: "false" }] },
  ],
  defaultSort: { key: "sort_order", direction: "asc" },
  searchFields: ["question_text", "options", "help_text"],
  rowLabel: (record) => displayText(record.question_text),
  list: async () => (await getAllSurveyQuestions()).map(asRecord),
  get: async (id) => {
    const item = await getSurveyQuestionById(id);
    return item ? asRecord(item) : null;
  },
  save: async (values, id) => {
    const input: SurveyQuestionInput = {
      question_text: textField(values, "question_text"),
      question_type: (textField(values, "question_type") || "choice") as SurveyQuestionType,
      options: textField(values, "options"),
      help_text: nullableField(values, "help_text"),
      sort_order: numberField(values, "sort_order"),
      is_active: boolField(values, "is_active"),
    };
    if (id) await updateSurveyQuestion(id, input);
    else await createSurveyQuestion(input);
  },
  remove: deleteSurveyQuestion,
  exportColumns: [
    { key: "id", label: "题目ID" },
    { key: "question_text", label: "题目内容" },
    { key: "question_type", label: "题目类型" },
    { key: "options", label: "选项" },
    { key: "help_text", label: "帮助提示" },
    { key: "sort_order", label: "排序" },
    { key: "is_active", label: "是否启用" },
    { key: "created_at", label: "创建时间" },
    { key: "updated_at", label: "更新时间" },
  ],
  exportRow: (record) => ({ ...record, is_active: record.is_active ? "是" : "否", question_type: record.question_type === "text" ? "文本" : "选项" }),
};

const surveyResponseConfig: AdminEntityConfig = {
  key: "survey_response",
  title: "入职申请记录表",
  singular: "入职申请",
  description: "查看提交记录、打开回执单并维护跟进状态。",
  permissionResource: "survey_response",
  listPath: "/admin/managed/survey_response",
  detailMode: "receipt",
  canCreate: false,
  detailLabel: "查看回执",
  searchPlaceholder: "搜索UID、微信、意愿或补充说明",
  fields: [
    {
      key: "status",
      label: "跟进状态",
      type: "select",
      defaultValue: "新提交",
      options: [
        { label: "新提交", value: "新提交" },
        { label: "跟进中", value: "跟进中" },
        { label: "已入职", value: "已入职" },
        { label: "不入职", value: "不入职" },
      ],
    },
  ],
  columns: [
    { key: "name", label: "点点开黑UID", className: "min-w-[145px]", render: (record) => <span className="font-medium tabular-nums text-content-hi">{displayText(record.name)}</span> },
    { key: "wechat", label: "微信二维码", className: "min-w-[100px]", render: (record) => typeof record.wechat === "string" && /^https?:\/\//i.test(record.wechat) ? <a href={record.wechat} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-[12px] text-brand underline-offset-2 hover:underline"><img src={record.wechat} alt="申请人微信二维码" className="h-10 w-10 rounded border border-[#EADDE1] bg-white object-contain" />查看</a> : <span className="text-content-mid">{displayText(record.wechat)}</span> },
    { key: "willingness", label: "加入意愿", className: "w-[110px]", render: (record) => <StatusPill tone={record.willingness === "愿意" ? "success" : record.willingness === "考虑中" ? "warning" : "neutral"}>{displayText(record.willingness)}</StatusPill> },
    { key: "status", label: "跟进状态", className: "w-[110px]", render: (record) => <StatusPill tone="brand">{displayText(record.status)}</StatusPill> },
    { key: "created_at", label: "提交时间", className: "min-w-[170px]", render: (record) => <span className="text-content-mid">{formatDateTime(record.created_at)}</span> },
    { key: "answers", label: "回执摘要", className: "min-w-[240px]", render: (record) => <span className="line-clamp-2 max-w-[420px] text-content-low">{displayText(record.answers)}</span> },
  ],
  filters: [
    {
      key: "status",
      label: "跟进状态",
      options: [
        { label: "新提交", value: "新提交" },
        { label: "跟进中", value: "跟进中" },
        { label: "已入职", value: "已入职" },
        { label: "不入职", value: "不入职" },
      ],
    },
  ],
  defaultSort: { key: "created_at", direction: "desc" },
  searchFields: ["name", "wechat", "willingness", "status", "message", "answers"],
  rowLabel: (record) => displayText(record.name),
  list: async () => (await getSurveyResponses()).map(asRecord),
  get: async (id) => {
    const item = await getSurveyResponseById(id);
    return item ? asRecord(item) : null;
  },
  save: async (values, id) => {
    if (!id) return;
    await updateSurveyResponse(id, { status: textField(values, "status") || "新提交" });
  },
  remove: deleteSurveyResponse,
  exportColumns: [
    { key: "id", label: "提交编号" },
    { key: "name", label: "点点开黑UID" },
    { key: "wechat", label: "微信二维码" },
    { key: "willingness", label: "加入意愿" },
    { key: "message", label: "补充说明" },
    { key: "status", label: "跟进状态" },
    { key: "source", label: "提交来源" },
    { key: "created_at", label: "提交时间" },
    { key: "updated_at", label: "更新时间" },
    { key: "answers", label: "回执快照" },
  ],
};

const contactMessageConfig: AdminEntityConfig = {
  key: "contact_message",
  title: "联系留言表",
  singular: "联系留言",
  description: "查看访客留言并维护处理状态。",
  permissionResource: "contact_message",
  listPath: "/admin/managed/contact_message",
  detailMode: "message",
  canCreate: false,
  detailLabel: "查看详情",
  searchPlaceholder: "搜索称呼、联系方式、主题或留言",
  fields: [
    { key: "topic", label: "留言主题", type: "text", fullWidth: true, placeholder: "例如：合作咨询" },
    {
      key: "status",
      label: "处理状态",
      type: "select",
      defaultValue: "新留言",
      options: [
        { label: "新留言", value: "新留言" },
        { label: "处理中", value: "处理中" },
        { label: "已处理", value: "已处理" },
      ],
    },
  ],
  columns: [
    { key: "name", label: "称呼", className: "min-w-[120px]", render: (record) => <span className="font-medium text-content-hi">{displayText(record.name)}</span> },
    { key: "contact", label: "联系方式", className: "min-w-[150px]", render: (record) => <span className="text-content-mid">{displayText(record.contact)}</span> },
    { key: "topic", label: "主题", className: "min-w-[140px]", render: (record) => <span className="text-content-mid">{displayText(record.topic)}</span> },
    { key: "status", label: "处理状态", className: "w-[110px]", render: (record) => <StatusPill tone={record.status === "已处理" ? "success" : record.status === "处理中" ? "warning" : "brand"}>{displayText(record.status)}</StatusPill> },
    { key: "created_at", label: "提交时间", className: "min-w-[170px]", render: (record) => <span className="text-content-mid">{formatDateTime(record.created_at)}</span> },
    { key: "message", label: "留言内容", className: "min-w-[260px]", render: (record) => <span className="line-clamp-2 max-w-[420px] text-content-low">{displayText(record.message)}</span> },
  ],
  filters: [
    {
      key: "status",
      label: "处理状态",
      options: [
        { label: "新留言", value: "新留言" },
        { label: "处理中", value: "处理中" },
        { label: "已处理", value: "已处理" },
      ],
    },
  ],
  defaultSort: { key: "created_at", direction: "desc" },
  searchFields: ["name", "contact", "topic", "message", "status"],
  rowLabel: (record) => `${displayText(record.name)} · ${displayText(record.topic)}`,
  list: async () => (await getContactMessages()).map(asRecord),
  get: async (id) => {
    const item = await getContactMessageById(id);
    return item ? asRecord(item) : null;
  },
  save: async (values, id) => {
    if (!id) return;
    await updateContactMessage(id, {
      topic: nullableField(values, "topic"),
      status: (textField(values, "status") || "新留言") as ContactMessageStatus,
    });
  },
  remove: deleteContactMessage,
  exportColumns: [
    { key: "id", label: "留言ID" },
    { key: "name", label: "称呼" },
    { key: "contact", label: "联系方式" },
    { key: "topic", label: "主题" },
    { key: "message", label: "留言内容" },
    { key: "status", label: "处理状态" },
    { key: "created_at", label: "提交时间" },
    { key: "updated_at", label: "更新时间" },
  ],
};

const configs: Record<AdminEntityKey, AdminEntityConfig> = {
  course_category: courseCategoryConfig,
  course: courseConfig,
  lesson: lessonConfig,
  survey_question: surveyQuestionConfig,
  survey_response: surveyResponseConfig,
  contact_message: contactMessageConfig,
};

export function getAdminEntityConfig(key: AdminEntityKey): AdminEntityConfig {
  return configs[key];
}