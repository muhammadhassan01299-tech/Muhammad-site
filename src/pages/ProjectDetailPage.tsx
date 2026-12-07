import { Link, useParams } from "react-router-dom";
import { PageIntro } from "../components/PageIntro";
import { projectContent, type ProjectData } from "../data/content";
import { usePublicContent } from "../hooks/usePublicContent";
import { publicUrl } from "../lib/publicUrl";
import { NotFoundPage } from "./NotFoundPage";

export function ProjectDetailPage() {
  const { slug } = useParams();
  const projects = usePublicContent("projects", projectContent);
  const project = projects.find((item) => item.slug === slug);

  if (!project) return <NotFoundPage />;
  const details = project as typeof project & ProjectData;

  return (
    <article className="inner-page project-detail-page">
      <PageIntro index={String(details.sort_order).padStart(2, "0")} eyebrow={details.category} title={details.title} description={details.description} />
      <div className="project-detail-visual" aria-hidden="true">
        <span className="project-art-orbit" />
        <span className="project-art-core" />
        <span className="detail-visual-label">PROJECT / {String(details.sort_order).padStart(2, "0")}</span>
      </div>
      <div className="project-detail-grid">
        <section>
          <p className="eyebrow">OVERVIEW</p>
          <h2>About this project</h2>
          <p>{details.description}</p>
          {details.technologies.length > 0 ? (
            <>
              <h3>Technologies listed</h3>
              <ul className="tag-list detail-tags">{details.technologies.map((item) => <li key={item}>{item}</li>)}</ul>
            </>
          ) : <p className="content-note">A technology stack was not specified in the supplied project information.</p>}
          {details.screenshots && details.screenshots.length > 0 ? (
            <>
              <h3>Screenshots</h3>
              <ul className="screenshot-grid">
                {details.screenshots.map((shot) => (
                  <li key={shot}><img src={publicUrl(shot)} alt={`${details.title} screenshot`} loading="lazy" /></li>
                ))}
              </ul>
            </>
          ) : <p className="content-note">A project screenshot or detailed case study was not supplied for this entry.</p>}
        </section>
        <aside className="project-detail-actions">
          <p className="eyebrow">EXPLORE</p>
          <a className="button button-primary" href={details.repository} target="_blank" rel="noreferrer">
            Open GitHub repository <span aria-hidden="true">↗</span>
          </a>
          {details.live_preview ? (
            <a className="button button-quiet" href={details.live_preview} target="_blank" rel="noreferrer">
              Open live demo <span aria-hidden="true">↗</span>
            </a>
          ) : null}
          <Link className="text-link" to="/projects">Back to all projects</Link>
        </aside>
      </div>
    </article>
  );
}
