import { useMemo, useState } from "react";
import { PageIntro } from "../components/PageIntro";
import { ProjectCard } from "../components/ProjectCard";
import { projectContent } from "../data/content";
import { usePublicContent } from "../hooks/usePublicContent";

export function ProjectsPage() {
  const projects = usePublicContent("projects", projectContent);
  const [category, setCategory] = useState("All projects");
  const [search, setSearch] = useState("");
  const categories = useMemo(() => ["All projects", ...new Set(projects.map((item) => item.category))], [projects]);
  const query = search.trim().toLowerCase();
  const visibleProjects = projects.filter((item) => {
    const text = `${item.title} ${item.description} ${item.category} ${item.technologies.join(" ")}`.toLowerCase();
    return (category === "All projects" || item.category === category) && (query === "" || text.includes(query));
  });

  return (
    <div className="inner-page">
      <PageIntro
        index="03"
        eyebrow="PROJECTS / SELECTED WORK"
        title="Built to be explored."
        description="A portfolio of websites, apps, and interactive experiments. Repository links are included where I could verify the matching public project."
      />
      <div className="project-filter-row">
        <label className="search-field project-search" htmlFor="project-search">
          <span aria-hidden="true">⌕</span>
          <input id="project-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search projects" />
        </label>
        <label htmlFor="project-category">Filter projects</label>
        <select id="project-category" value={category} onChange={(event) => setCategory(event.target.value)}>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
        <span>{visibleProjects.length} projects</span>
      </div>
      <div className="project-grid project-grid-page">
        {visibleProjects.map((project) => <ProjectCard key={project.slug} project={project} />)}
      </div>
      {visibleProjects.length === 0 ? <p className="empty-state">No projects match this search.</p> : null}
      <p className="content-note">Project screenshots were not included with the supplied materials, so cards without a screenshot use abstract visual accents instead of presenting mockups as real screenshots.</p>
    </div>
  );
}
