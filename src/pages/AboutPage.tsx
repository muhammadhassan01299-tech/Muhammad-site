import { PageIntro } from "../components/PageIntro";
import { educationContent, experienceContent } from "../data/content";
import { usePublicContent } from "../hooks/usePublicContent";
import { publicUrl } from "../lib/publicUrl";

export function AboutPage() {
  const education = usePublicContent("education", educationContent);
  const experience = usePublicContent("experience", experienceContent);

  return (
    <div className="inner-page">
      <PageIntro
        index="01"
        eyebrow="ABOUT / MY STORY"
        title="Learning by building."
        description="I’m Wali Hassan, a Computer Science graduate from Sambrial, Pakistan. My work combines self-directed software development, teaching, and ongoing exploration of AI tools."
      />

      <section className="about-feature">
        <div className="about-feature-copy">
          <p className="eyebrow">THE PERSON BEHIND THE PROJECTS</p>
          <h2>Engineering the future, one project at a time.</h2>
          <p>
            I work on web applications, APIs, and software prototypes, using AI-assisted
            development tools alongside version control, API testing, debugging, and
            hands-on learning. My interests include Python and FastAPI, automation,
            modern web apps, Android apps, and digital products.
          </p>
        </div>
        <figure className="turnaround-figure">
          <img
            src={publicUrl("images/wali-hassan-turnaround.webp")}
            alt="AI-generated studio reference sheet showing front, side, and back views and a close-up, based on the owner's real photos"
            loading="lazy"
            width="1312"
            height="1199"
          />
          <figcaption>AI-GENERATED STUDIO REFERENCE · BASED ON MY REAL PHOTOS</figcaption>
        </figure>
      </section>

      <section className="page-section" aria-labelledby="education-heading">
        <div className="subsection-heading">
          <p className="eyebrow"><span>01</span> EDUCATION JOURNEY</p>
          <h2 id="education-heading">Foundations in computer science.</h2>
        </div>
        <ol className="timeline-list">
          {education.map((item) => (
            <li className="timeline-item" key={item.slug}>
              <span className="timeline-marker" aria-hidden="true" />
              <div>
                <p className="timeline-period">{item.period || "EDUCATION"}</p>
                <h3>{item.title}</h3>
                <p className="timeline-place">{item.description}</p>
                {item.result ? <p className="timeline-result">{item.result}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="page-section" aria-labelledby="experience-heading">
        <div className="subsection-heading">
          <p className="eyebrow"><span>02</span> EXPERIENCE & PRACTICAL WORK</p>
          <h2 id="experience-heading">Work, teaching, and practice.</h2>
        </div>
        <div className="experience-grid">
          {experience.map((item) => (
            <article className="experience-card" key={item.slug}>
              <p className="project-category">{item.arrangement}</p>
              <h3>{item.title}</h3>
              <p className="experience-organization">{item.organization}{item.period ? ` · ${item.period}` : ""}</p>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
