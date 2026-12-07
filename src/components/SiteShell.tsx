import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { socialContent } from "../data/content";
import { usePublicContent } from "../hooks/usePublicContent";
import { publicUrl } from "../lib/publicUrl";
import { ThemeToggle } from "./ThemeToggle";

const SwarmBackground = lazy(() => import("./SwarmBackground").then((module) => ({ default: module.SwarmBackground })));

const navigation = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Skills", href: "/skills" },
  { label: "Projects", href: "/projects" },
  { label: "APK center", href: "/apps" },
  { label: "CV", href: "/cv" },
  { label: "Contact", href: "/contact" },
];

type SiteShellProps = {
  children: ReactNode;
};

export function SiteShell({ children }: SiteShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const socials = usePublicContent("socials", socialContent).filter((item) => item.published && item.verified);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="site-shell">
      {pathname !== "/admin" ? <Suspense fallback={null}><SwarmBackground /></Suspense> : null}
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="Wali Hassan Digital Universe home" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark" aria-hidden="true">W</span>
            <span className="brand-name">WALI HASSAN</span>
          </Link>

          <button
            className="menu-toggle"
            type="button"
            aria-controls="primary-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>

          <nav
            className={`primary-navigation${menuOpen ? " is-open" : ""}`}
            id="primary-navigation"
            aria-label="Main navigation"
          >
            {navigation.map((item) => (
              <NavLink key={item.href} to={item.href} end={item.href === "/"} onClick={() => setMenuOpen(false)}>
                {item.label}
              </NavLink>
            ))}
            <a className="nav-cv" href={publicUrl("cv/wali-hassan-cv.pdf")} download>
              Download <span aria-hidden="true">↓</span>
            </a>
            <ThemeToggle />
          </nav>
          <div className="desktop-theme-toggle"><ThemeToggle /></div>
        </div>
      </header>

      <main className="site-main" id="main-content">{children}</main>

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} Wali Hassan</span>
        <span className="footer-location">Sambrial, Sialkot, Pakistan</span>
        <span className="footer-links">
          {socials.map((social) => (
            <a key={social.slug} href={social.url} target="_blank" rel="noreferrer">
              {social.title} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </span>
      </footer>
    </div>
  );
}

