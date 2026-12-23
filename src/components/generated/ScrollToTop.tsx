import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      return;
    }

    const id = decodeURIComponent(hash.slice(1));
    let attempts = 0;

    const scrollToAnchor = () => {
      const element = document.getElementById(id);
      if (!element) return false;
      element.scrollIntoView({ block: "start" });
      return true;
    };

    if (scrollToAnchor()) return;

    const timer = window.setInterval(() => {
      attempts += 1;
      if (scrollToAnchor() || attempts >= 20) {
        window.clearInterval(timer);
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [pathname, hash]);

  return null;
}
