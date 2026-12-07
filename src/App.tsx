import { Suspense, lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { SiteShell } from "./components/SiteShell";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import "./styles/home.css";
import "./styles/pages.css";
import "./styles/apps.css";
import "./styles/admin.css";
import "./styles/universe.css";

// Secondary pages load on demand so the first visit downloads less code.
const AboutPage = lazy(() => import("./pages/AboutPage").then((m) => ({ default: m.AboutPage })));
const AdminPage = lazy(() => import("./pages/AdminPage").then((m) => ({ default: m.AdminPage })));
const AppDetailPage = lazy(() => import("./pages/AppDetailPage").then((m) => ({ default: m.AppDetailPage })));
const AppsPage = lazy(() => import("./pages/AppsPage").then((m) => ({ default: m.AppsPage })));
const ContactPage = lazy(() => import("./pages/ContactPage").then((m) => ({ default: m.ContactPage })));
const CVPage = lazy(() => import("./pages/CVPage").then((m) => ({ default: m.CVPage })));
const ProjectDetailPage = lazy(() => import("./pages/ProjectDetailPage").then((m) => ({ default: m.ProjectDetailPage })));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage").then((m) => ({ default: m.ProjectsPage })));
const SkillsPage = lazy(() => import("./pages/SkillsPage").then((m) => ({ default: m.SkillsPage })));

const titles: Record<string, string> = {
  "/": "Wali Hassan — Digital Universe",
  "/about": "About — Wali Hassan",
  "/skills": "Skills — Wali Hassan",
  "/projects": "Projects — Wali Hassan",
  "/apps": "APK Center — Wali Hassan",
  "/cv": "CV — Wali Hassan",
  "/contact": "Contact — Wali Hassan",
  "/admin": "Admin — Wali Hassan",
};

function titleFor(pathname: string) {
  if (titles[pathname]) return titles[pathname];
  if (pathname.startsWith("/apps/")) return "App — Wali Hassan";
  if (pathname.startsWith("/projects/")) return "Project — Wali Hassan";
  return "Page not found — Wali Hassan";
}

function RouteEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    document.title = titleFor(pathname);
  }, [pathname]);
  return null;
}

function RouteLoading() {
  return <div className="route-loading" role="status" aria-live="polite">Loading…</div>;
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <SiteShell>
      <RouteEffects />
      <div className="route-transition" key={pathname}>
        <Suspense fallback={<RouteLoading />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/skills" element={<SkillsPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/apps" element={<AppsPage />} />
            <Route path="/apps/:slug" element={<AppDetailPage />} />
            <Route path="/cv" element={<CVPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </div>
    </SiteShell>
  );
}
