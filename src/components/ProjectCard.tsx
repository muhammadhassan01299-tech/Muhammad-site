import { Link } from "react-router-dom";
import type { ProjectData, PublicContent } from "../data/content";
import { useTilt } from "../lib/interaction";
import { publicUrl } from "../lib/publicUrl";

type ProjectCardProps = {
  project: PublicContent<ProjectData>;
};

export function ProjectCard({ project }: ProjectCardProps) {
  const number = String(project.sort_order).padStart(2, "0");
  const ref = useTilt<HTMLElement>(7, 8);
  const screenshot = project.screenshots?.[0];
  return (
    <article className="project-card tilt-card" ref={ref}>
      <Link className="project-card-main" to={`/projects/${project.slug}`} aria-label={`Project details: ${project.title}`}>
        <div className={`project-art project-art-${number}`} aria-hidden="true">
          <span className="project-art-index">{number}</span>
          <span className="project-art-orbit" />
          <span className="project-art-core" />
          {screenshot ? <img className="project-screenshot" src={publicUrl(screenshot)} alt="" loading="lazy" /> : null}
        </div>
        <div className="project-card-body">
          <p className="project-category">{project.category}</p>
          <h3>{project.title}</h3>
          <p className="project-description">{project.description}</p>
          {project.technologies.length > 0 ? (
            <ul className="tag-list" aria-label={`${project.title} technologies`}>
              {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
          ) : null}
          <span className="project-link">Project details <span aria-hidden="true">↗</span></span>
        </div>
      </Link>
      <a className="project-repository-link" href={project.repository} target="_blank" rel="noreferrer">
        GitHub repository <span aria-hidden="true">↗</span>
      </a>
      {project.live_preview ? (
        <a className="project-repository-link project-live-link" href={project.live_preview} target="_blank" rel="noreferrer">
          Live demo <span aria-hidden="true">↗</span>
        </a>
      ) : null}
    </article>
  );
}
