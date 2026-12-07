import { useCallback, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { AppsShowcase } from "../components/AppsShowcase";
import { IntroOverlay } from "../components/IntroOverlay";
import { ProjectCard } from "../components/ProjectCard";
import { SectionHeading } from "../components/SectionHeading";
import { ServicesSection } from "../components/ServicesSection";
import { TechUniverse } from "../components/TechUniverse";
import { MagneticLink, TiltCard } from "../components/TiltCard";
import { profileContent, projectContent, socialContent } from "../data/content";
import { usePublicContent } from "../hooks/usePublicContent";
import { useReveal } from "../hooks/useReveal";
import { useParallax } from "../lib/interaction";
import { publicUrl } from "../lib/publicUrl";

const INTRO_KEY = "wali-digital-universe-intro-dismissed-v1";

function introAlreadySeen() {
  try { return sessionStorage.getItem(INTRO_KEY) === "1"; } catch { return false; }
}

function shouldAutoOpenIntro() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return false; // data saver: let the visitor choose with the replay button
  return !introAlreadySeen();
}

function SplitText({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((char, index) => (
        <span className="split-char" aria-hidden="true" style={{ "--c": index } as CSSProperties} key={`${char}-${index}`}>{char === " " ? "\u00a0" : char}</span>
      ))}
    </>
  );
}

export function HomePage() {
  const projects = usePublicContent("projects", projectContent);
  const profile = usePublicContent("profile", profileContent)[0];
  const github = usePublicContent("socials", socialContent).find((item) => item.slug === "github" && item.published && item.verified);
  const [introOpen, setIntroOpen] = useState(shouldAutoOpenIntro);
  const heroRef = useParallax<HTMLElement>();
  const aboutRef = useReveal<HTMLDivElement>();
  const projectsRef = useReveal<HTMLDivElement>();

  const closeIntro = useCallback(() => {
    try { sessionStorage.setItem(INTRO_KEY, "1"); } catch { /* storage may be unavailable */ }
    setIntroOpen(false);
  }, []);

  const email = profile?.email ?? "muhammadhassan01299@gmail.com";
  const whatsappNumber = profile?.phone?.replace(/\D/g, "");

  return (
    <div className="home-page universe-page">
      {introOpen ? <IntroOverlay onClose={closeIntro} /> : null}

      {/* SCENE 01 — THE INTRODUCTION */}
      <section className="hero-section hero-universe" id="top" data-scene="0" ref={heroRef} aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow"><span className="status-dot" /> WELCOME TO MY DIGITAL UNIVERSE</p>
          <p className="hero-role">FULL STACK AI DEVELOPER</p>
          <h1 id="hero-title" aria-label="Wali Hassan">
            <span className="hero-line"><SplitText text="WALI" /></span>
            <span className="hero-line"><SplitText text="HASSAN" /><span className="hero-period" aria-hidden="true">.</span></span>
          </h1>
          <p className="hero-description">
            I build modern websites, custom software, AI applications, APIs and intelligent automation solutions.
          </p>
          <p className="hero-location"><span aria-hidden="true">⌖</span> {profile?.location ?? "Sambrial, Sialkot, Pakistan"}</p>

          <div className="hero-actions">
            <MagneticLink className="button button-primary" href="#about">Explore My Universe <span aria-hidden="true">↓</span></MagneticLink>
            <MagneticLink className="button button-quiet" href="#projects">View My Projects <span aria-hidden="true">↗</span></MagneticLink>
            <MagneticLink className="button button-quiet" href="#contact">Contact Me <span aria-hidden="true">✉</span></MagneticLink>
            <MagneticLink className="button button-cv" href={publicUrl("cv/wali-hassan-cv.pdf")} download>Download CV <span aria-hidden="true">↓</span></MagneticLink>
          </div>
          <button className="intro-replay" type="button" onClick={() => setIntroOpen(true)}>
            <span aria-hidden="true">▶</span> Replay introduction
          </button>
          <p className="hero-tagline">ENGINEERING THE FUTURE, ONE PROJECT AT A TIME.</p>
        </div>

        <div className="hero-visual hero-stage">
          <div className="orbit-rings" aria-hidden="true"><span /><span /><span /></div>
          <svg className="hero-neural" viewBox="0 0 200 200" aria-hidden="true">
            <g className="neural-links">
              <path d="M20 40 L70 80 L120 50 L170 90 L140 150 L80 140 L40 160 Z M70 80 L80 140 M120 50 L140 150 M20 40 L40 160" />
            </g>
            {[[20, 40], [70, 80], [120, 50], [170, 90], [140, 150], [80, 140], [40, 160]].map(([x, y], i) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" style={{ "--i": i } as CSSProperties} />
            ))}
          </svg>
          <div className="holo-panel holo-panel-a" aria-hidden="true"><i>01</i><code>const idea = await build();</code></div>
          <div className="holo-panel holo-panel-b" aria-hidden="true"><i>API</i><code>POST /universe → 200 OK</code></div>
          <div className="holo-panel holo-panel-c" aria-hidden="true"><i>AI</i><code>model.generate(prompt)</code></div>
          <div className="portrait-halo" aria-hidden="true" />
          <div className="portrait-frame">
            <img
              src={publicUrl("images/wali-hassan-portrait.webp")}
              alt="Portrait of Wali Hassan in black techwear with neon-green accents"
              fetchPriority="high"
              width="490"
              height="441"
            />
            <span className="portrait-frame-corner corner-top-left" aria-hidden="true" />
            <span className="portrait-frame-corner corner-bottom-right" aria-hidden="true" />
          </div>
          <div className="portrait-caption"><span /> HUMAN / SOFTWARE / IDEAS</div>
          <span className="visual-index" aria-hidden="true">WH—01</span>
        </div>
        <a className="scroll-cue" href="#about"><span /> Scroll to explore</a>
      </section>

      {/* SCENE 02 — WHO AM I? */}
      <section className="intro-section content-section" id="about" data-scene="1" aria-labelledby="intro-title">
        <SectionHeading index="02" label="SCENE 02 / WHO AM I?" title="Curiosity, turned into software." id="intro-title" />
        <div className="who-layout reveal" ref={aboutRef}>
          <div className="who-copy">
            <p className="intro-lead">
              I’m a Full Stack AI Developer who builds software, websites and AI-powered solutions.
            </p>
            <p>
              My work spans web apps, APIs and prototypes. I use AI tools as part of the development process,
              alongside debugging, testing, version control and hands-on learning.
            </p>
            <div className="education-chip">
              <span className="chip-symbol" aria-hidden="true">＋</span>
              <span><strong>BS Computer Science</strong><small>Government College University Faisalabad · 2021–2025</small></span>
            </div>
          </div>
          <div className="who-panels">
            <TiltCard className="glass-panel who-panel" max={8}><span>BUILD</span><p>Websites, APIs and software prototypes.</p></TiltCard>
            <TiltCard className="glass-panel who-panel" max={8}><span>AUTOMATE</span><p>AI applications and automation workflows.</p></TiltCard>
            <TiltCard className="glass-panel who-panel" max={8}><span>TEACH</span><p>Beginner-friendly technology instruction.</p></TiltCard>
          </div>
        </div>
      </section>

      {/* SCENE 03 — SERVICES, SCENE 04 — TECHNOLOGY */}
      <ServicesSection />
      <TechUniverse />

      {/* SCENE 05 — PROJECT SHOWCASE */}
      <section className="projects-section content-section" id="projects" data-scene="4" aria-labelledby="projects-title">
        <SectionHeading
          index="05"
          label="SCENE 05 / PROJECT SHOWCASE"
          title="Ideas with a life beyond the screen."
          description="Projects from my software and web development journey, with their repositories and live links where available."
          id="projects-title"
        />
        <div className="project-grid reveal-stagger" ref={projectsRef}>
          {projects.map((project) => <ProjectCard key={project.slug} project={project} />)}
        </div>
        <a className="section-more-link" href={github?.url ?? "https://github.com/muhammadhassan01299-tech"} target="_blank" rel="noreferrer">
          Explore repositories on GitHub <span aria-hidden="true">↗</span>
        </a>
        <Link className="section-more-link" to="/projects">Browse all projects <span aria-hidden="true">↗</span></Link>
      </section>

      {/* SCENE 06 — MY APPS */}
      <AppsShowcase />

      {/* SCENE 07 — CONTACT PORTAL */}
      <section className="contact-section contact-portal content-section" id="contact" data-scene="6" aria-labelledby="contact-title">
        <div className="contact-orbit" aria-hidden="true"><span /></div>
        <p className="eyebrow"><span className="status-dot" /> SCENE 07 / CONTACT PORTAL</p>
        <h2 id="contact-title">HAVE AN IDEA? LET’S BUILD IT.</h2>
        <p className="contact-copy">Your idea deserves the right technology. Let’s turn it into something meaningful.</p>
        <div className="contact-actions">
          <Link className="button button-primary" to="/contact">Contact Me <span aria-hidden="true">→</span></Link>
          <MagneticLink className="button button-quiet" href={`mailto:${email}`}>Email Me <span aria-hidden="true">↗</span></MagneticLink>
          {whatsappNumber ? (
            <MagneticLink className="button button-quiet" href={`https://wa.me/${whatsappNumber}`} external>WhatsApp <span aria-hidden="true">↗</span></MagneticLink>
          ) : null}
          <MagneticLink className="button button-quiet" href={github?.url ?? "https://github.com/muhammadhassan01299-tech"} external>GitHub <span aria-hidden="true">↗</span></MagneticLink>
        </div>
      </section>
    </div>
  );
}
