import { PageIntro } from "../components/PageIntro";
import { skillContent } from "../data/content";
import { usePublicContent } from "../hooks/usePublicContent";

export function SkillsPage() {
  const skills = usePublicContent("skills", skillContent);

  return (
    <div className="inner-page">
      <PageIntro
        index="02"
        eyebrow="SKILLS / TOOLKIT"
        title="A toolkit in progress."
        description="These categories reflect the technologies and workflows listed in my CV. I’m keeping this honest: no invented proficiency scores or percentages."
      />
      <div className="skills-page-grid">
        {skills.map((group) => (
          <section className="skills-detail-card" key={group.slug}>
            <span className="skill-number">{String(group.sort_order).padStart(2, "0")}</span>
            <h2>{group.title}</h2>
            <p>{group.description}</p>
            <ul className="detail-skill-list">
              {group.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
