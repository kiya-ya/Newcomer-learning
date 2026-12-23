import { lazy } from "react";
import { Navigate, RouteObject } from "react-router-dom";
import { Layout } from "./pages/site-admin/HostRouteAdapters/layout-6c7e9fcd674f";
import Home from "./pages/Home";
const Courses = lazy(() => import("./pages/Courses"));
const CourseDetail = lazy(() => import("./pages/CourseDetail"));
const Survey = lazy(() => import("./pages/Survey"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));

// site-admin:imports:begin
import { lazy as siteAdminLazy, Suspense as SiteAdminSuspense } from "react";
import SiteAdminRouteError from "./pages/site-admin/RouteError";
import SiteAdminRouteLoading from "./pages/site-admin/RouteLoading";
const AdminLayoutRoute = siteAdminLazy(() => import("./pages/site-admin/Admin/AdminLayoutRoute"));
const AdminDashboardRoute = siteAdminLazy(() => import("./pages/site-admin/Admin/DashboardRoute"));
const AdminForbiddenRoute = siteAdminLazy(() => import("./pages/site-admin/Admin/ForbiddenRoute"));
const AdminRbacLayoutRoute = siteAdminLazy(() => import("./pages/site-admin/Admin/RbacLayoutRoute"));
const AdminRbacRolesRoute = siteAdminLazy(() => import("./pages/site-admin/Admin/RbacRolesRoute"));
const AdminRbacPermissionsRoute = siteAdminLazy(() => import("./pages/site-admin/Admin/RbacPermissionsRoute"));
const AdminRbacMembersRoute = siteAdminLazy(() => import("./pages/site-admin/Admin/RbacMembersRoute"));
const AuthLoginRoute = siteAdminLazy(() => import("./pages/site-admin/Auth/LoginRoute"));
const AdminLoginRoute = siteAdminLazy(() => import("./pages/site-admin/Admin/LoginRoute"));
const MemberAccountRoute = siteAdminLazy(() => import("./pages/site-admin/Member/AccountRoute"));
const WebsiteAssistantRoute = siteAdminLazy(() => import("./pages/site-admin/Admin/WebsiteAssistantRoute"));
const AdoptedCourseCategoryListRoute = siteAdminLazy(() => import("./pages/site-admin/Managed/AdoptedCourseCategoryListRoute"));
const AdoptedCourseCategoryDetailRoute = siteAdminLazy(() => import("./pages/site-admin/Managed/AdoptedCourseCategoryDetailRoute"));
const AdoptedCourseListRoute = siteAdminLazy(() => import("./pages/site-admin/Managed/AdoptedCourseListRoute"));
const AdoptedCourseDetailRoute = siteAdminLazy(() => import("./pages/site-admin/Managed/AdoptedCourseDetailRoute"));
const AdoptedLessonListRoute = siteAdminLazy(() => import("./pages/site-admin/Managed/AdoptedLessonListRoute"));
const AdoptedLessonDetailRoute = siteAdminLazy(() => import("./pages/site-admin/Managed/AdoptedLessonDetailRoute"));
const AdoptedSurveyQuestionListRoute = siteAdminLazy(() => import("./pages/site-admin/Managed/AdoptedSurveyQuestionListRoute"));
const AdoptedSurveyQuestionDetailRoute = siteAdminLazy(() => import("./pages/site-admin/Managed/AdoptedSurveyQuestionDetailRoute"));
const AdoptedSurveyResponseListRoute = siteAdminLazy(() => import("./pages/site-admin/Managed/AdoptedSurveyResponseListRoute"));
const AdoptedSurveyResponseDetailRoute = siteAdminLazy(() => import("./pages/site-admin/Managed/AdoptedSurveyResponseDetailRoute"));
const AdoptedContactMessageListRoute = siteAdminLazy(() => import("./pages/site-admin/Managed/AdoptedContactMessageListRoute"));
const AdoptedContactMessageDetailRoute = siteAdminLazy(() => import("./pages/site-admin/Managed/AdoptedContactMessageDetailRoute"));
// site-admin:imports:end
export const routes: RouteObject[] = [
  // site-admin:routes:begin
  {
    path: "/admin",
    element: (
      <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
        <AdminLayoutRoute />
      </SiteAdminSuspense>
    ),
    errorElement: <SiteAdminRouteError />,
    children: [
      {
        index: true,
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdminDashboardRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      {
        path: "rbac",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdminRbacLayoutRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
        children: [
          {
            path: "roles",
            element: (
              <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
                <AdminRbacRolesRoute />
              </SiteAdminSuspense>
            ),
            errorElement: <SiteAdminRouteError />,
          },
          {
            path: "permission",
            element: (
              <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
                <AdminRbacPermissionsRoute />
              </SiteAdminSuspense>
            ),
            errorElement: <SiteAdminRouteError />,
          },
          {
            path: "members",
            element: (
              <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
                <AdminRbacMembersRoute />
              </SiteAdminSuspense>
            ),
            errorElement: <SiteAdminRouteError />,
          },
        ],
      },
      {
        path: "website-assistant/:tab",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <WebsiteAssistantRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      {
        path: "managed/course_category",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdoptedCourseCategoryListRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      {
        path: "managed/course_category/:recordId",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdoptedCourseCategoryDetailRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      {
        path: "managed/course",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdoptedCourseListRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      {
        path: "managed/course/:recordId",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdoptedCourseDetailRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      {
        path: "managed/lesson",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdoptedLessonListRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      {
        path: "managed/lesson/:recordId",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdoptedLessonDetailRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      {
        path: "managed/survey_question",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdoptedSurveyQuestionListRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      {
        path: "managed/survey_question/:recordId",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdoptedSurveyQuestionDetailRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      {
        path: "managed/survey_response",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdoptedSurveyResponseListRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      {
        path: "managed/survey_response/:recordId",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdoptedSurveyResponseDetailRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      {
        path: "managed/contact_message",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdoptedContactMessageListRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      {
        path: "managed/contact_message/:recordId",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <AdoptedContactMessageDetailRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
    ],
  },
  {
    path: "/admin/forbidden",
    element: (
      <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
        <AdminForbiddenRoute />
      </SiteAdminSuspense>
    ),
    errorElement: <SiteAdminRouteError />,
  },
  {
    path: "/login",
    element: (
      <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
        <AuthLoginRoute />
      </SiteAdminSuspense>
    ),
    errorElement: <SiteAdminRouteError />,
  },
  {
    path: "/admin/login",
    element: (
      <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
        <AdminLoginRoute />
      </SiteAdminSuspense>
    ),
    errorElement: <SiteAdminRouteError />,
  },
  // site-admin:routes:end

  {
    element: <Layout />,
    children: [
      // site-admin:public-routes:begin
      {
        path: "account",
        element: (
          <SiteAdminSuspense fallback={<SiteAdminRouteLoading />}>
            <MemberAccountRoute />
          </SiteAdminSuspense>
        ),
        errorElement: <SiteAdminRouteError />,
      },
      // site-admin:public-routes:end

      { path: "/", element: <Home /> },
      { path: "/courses", element: <Courses /> },
      { path: "/courses/:slug", element: <CourseDetail /> },
      { path: "/survey", element: <Survey /> },
      { path: "/contact", element: <Contact /> },
      { path: "/matches", element: <Navigate to="/courses" replace /> },
      { path: "/players", element: <Navigate to="/courses" replace /> },
      { path: "/players/:slug", element: <Navigate to="/courses" replace /> },
      { path: "/booking", element: <Navigate to="/survey" replace /> },
      { path: "/recruit", element: <Navigate to="/survey" replace /> },
      { path: "/news", element: <Navigate to="/courses" replace /> },
      { path: "/policy", element: <Navigate to="/courses" replace /> },
      { path: "*", element: <NotFound /> },
    ],
  },
];
