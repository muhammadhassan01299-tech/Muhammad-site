import { Link } from "react-router-dom";
import { appContent } from "../data/content";
import { useDownloadHistory } from "../hooks/useDownloadHistory";
import { usePublicContent } from "../hooks/usePublicContent";
import { publicUrl } from "../lib/publicUrl";
import { getDownloadUrl } from "./ApkDownloadPanel";
import { SectionHeading } from "./SectionHeading";
import { TiltCard } from "./TiltCard";

/** Home-page presentation of the APK center. Downloads use the same URLs and file names as /apps. */
export function AppsShowcase() {
  const apps = usePublicContent("apps", appContent);
  const { recordDownload } = useDownloadHistory();

  return (
    <section className="apps-section content-section" id="apps" data-scene="5" aria-labelledby="apps-title">
      <SectionHeading
        index="06"
        label="SCENE 06 / MY APPS"
        title="Apps you can install today."
        description="Android apps I built. Download an APK straight from here, or open the APK center for details and a QR code."
        id="apps-title"
      />
      <div className="apps-showcase-grid">
        {apps.map((app) => (
          <TiltCard as="article" className="app-orb-card" key={app.slug}>
            <div className="app-orb-icon">
              <span className="app-orb-ring" aria-hidden="true" />
              <img src={publicUrl(app.icon_path)} alt={`${app.title} icon`} width="72" height="72" loading="lazy" />
            </div>
            <p className="project-category">{app.category}{app.build_type ? ` · ${app.build_type} build` : ""}</p>
            <h3>{app.title}</h3>
            <p className="project-description">{app.description}</p>
            <div className="app-orb-actions">
              <a
                className="button button-primary"
                href={getDownloadUrl(app.file_path, app.file_name)}
                download={app.file_name}
                onClick={() => recordDownload(app.slug, app.title)}
              >
                Download APK <span aria-hidden="true">↓</span>
              </a>
              <Link className="button button-quiet" to={`/apps/${app.slug}`}>Details <span aria-hidden="true">↗</span></Link>
            </div>
          </TiltCard>
        ))}
      </div>
      <Link className="section-more-link" to="/apps">Open the full APK center <span aria-hidden="true">↗</span></Link>
    </section>
  );
}
