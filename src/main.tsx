import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { routes } from "./routes";
// site-admin:provider-import:begin
import { SiteAdminProvider } from "./site-admin/SiteAdminProvider";
// site-admin:provider-import:end


import "./index.css";
import "./wxz-fonts.css";

type NetworkInformationLike = {
  saveData?: boolean;
  effectiveType?: string;
};

const connection = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
const slowNetwork =
  connection?.saveData === true ||
  ["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "");

if (!slowNetwork) {
  const enableHeadingFont = () => {
    window.setTimeout(() => document.documentElement.classList.add("wxz-fonts-ready"), 300);
  };

  if (document.readyState === "complete") {
    enableHeadingFont();
  } else {
    window.addEventListener("load", enableHeadingFont, { once: true });
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HelmetProvider>
      {/* site-admin:provider:begin */}
      <SiteAdminProvider>
        <RouterProvider router={createBrowserRouter(routes)} />
      </SiteAdminProvider>
      {/* site-admin:provider:end */}
    </HelmetProvider>
  </StrictMode>,
);
