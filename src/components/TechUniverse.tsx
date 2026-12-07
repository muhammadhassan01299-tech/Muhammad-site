import type { CSSProperties } from "react";
import { skillContent } from "../data/content";
import { usePublicContent } from "../hooks/usePublicContent";
import { useReveal } from "../hooks/useReveal";
import { SectionHeading } from "./SectionHeading";
import { TiltCard } from "./TiltCard";

// Positions (percent of the stage) for up to five skill clusters around the hub.
const anchors: Array<[number, number]> = [[17, 19], [83, 19], [84, 62], [50, 85], [16, 62]];

export function TechUniverse() {
  const groups = usePublicContent("skills", skillContent).slice(0, anchors.length);
  const stageRef = useReveal<HTMLDivElement>();

  return (
    <section className="tech-section content-section" id="skills" data-scene="3" aria-labelledby="skills-title">
      <SectionHeading
        index="04"
        label="SCENE 04 / TECHNOLOGY UNIVERSE"
        title="The tools in my orbit."
        description="Technologies and workflows listed in my CV. No proficiency scores — just the areas I work with and keep learning."
        id="skills-title"
      />
      <div className="tech-stage reveal" ref={stageRef}>
        <svg className="tech-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {groups.map((group, index) => (
            <line key={group.slug} x1="50" y1="46" x2={anchors[index][0]} y2={anchors[index][1]} style={{ "--i": index } as CSSProperties} />
          ))}
        </svg>
        <div className="tech-hub" aria-hidden="true">
          <span className="tech-hub-ring" />
          <span className="tech-hub-ring tech-hub-ring-2" />
          <strong>WH</strong>
        </div>
        {groups.map((group, index) => (
          <TiltCard
            as="article"
            className="tech-cluster"
            key={group.slug}
            max={6}
            style={{ left: `${anchors[index][0]}%`, top: `${anchors[index][1]}%` }}
          >
            <span className="skill-number">{String(group.sort_order).padStart(2, "0")}</span>
            <h3>{group.title}</h3>
            <ul className="tech-nodes" aria-label={`${group.title} technologies`}>
              {group.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </TiltCard>
        ))}
      </div>
    </section>
  );
}
