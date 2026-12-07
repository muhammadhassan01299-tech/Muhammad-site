import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ApkDownloadPanel } from "../components/ApkDownloadPanel";
import { PageIntro } from "../components/PageIntro";
import { appContent } from "../data/content";
import { usePublicContent } from "../hooks/usePublicContent";
import { useDownloadHistory } from "../hooks/useDownloadHistory";
import { publicUrl } from "../lib/publicUrl";

function displaySize(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
}

export function AppsPage() {
  const apps = usePublicContent("apps", appContent);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All apps");
  const { history, recordDownload } = useDownloadHistory();
  const categories = useMemo(() => ["All apps", ...new Set(apps.map((app) => app.category))], [apps]);
  const filtered = apps.filter((app) => {
    const matchesSearch = `${app.title} ${app.description} ${app.category}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (category === "All apps" || app.category === category);
  });

  return (
    <div className="inner-page apps-page">
      <PageIntro
        index="05"
        eyebrow="ANDROID / APK CENTER"
        title="Apps from the workshop."
        description="Download the original APK files supplied for this project. Android will show its usual install confirmation; this website cannot install apps silently."
      />
      <div className="app-filter-row">
        <label className="search-field" htmlFor="app-search">
          <span aria-hidden="true">⌕</span>
          <input id="app-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search apps" />
        </label>
        <label className="select-field" htmlFor="app-category">Category
          <select id="app-category" value={category} onChange={(event) => setCategory(event.target.value)}>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <span className="app-results-count">{filtered.length} apps</span>
      </div>

      <div className="apk-grid">
        {filtered.map((app) => (
          <article className="apk-card" key={app.slug}>
            <div className="apk-card-heading">
              <img src={publicUrl(app.icon_path)} alt={`${app.title} app icon`} width="64" height="64" loading="lazy" />
              <div>
                <p className="project-category">{app.category}</p>
                <h2>{app.title}</h2>
                <span className="debug-badge">{app.build_type ? `${app.build_type.toUpperCase()} APK` : "APK"}</span>
              </div>
            </div>
            <p className="apk-description">{app.description}</p>
            <dl className="apk-metadata">
              <div><dt>Version</dt><dd>{app.version}</dd></div>
              <div><dt>File size</dt><dd>{displaySize(app.file_bytes)}</dd></div>
              <div><dt>Package ID</dt><dd>{app.package_id}</dd></div>
            </dl>
            <div className="apk-card-actions">
              <ApkDownloadPanel app={app} onDownload={() => recordDownload(app.slug, app.title)} />
              <Link className="apk-details-link" to={`/apps/${app.slug}`}>App details <span aria-hidden="true">↗</span></Link>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 ? <p className="empty-state">No apps match this search.</p> : null}

      <section className="apk-safety-note" aria-labelledby="apk-safety-title">
        <p className="eyebrow"><span className="status-dot" /> FILE TRANSPARENCY</p>
        <h2 id="apk-safety-title">Check before installing.</h2>
        <p>These are debug builds. I have recorded each supplied file’s SHA-256 checksum, but have not installed or device-tested the APKs. Android may ask you to confirm installation from your browser.</p>
      </section>

      <section className="download-history" aria-labelledby="download-history-title">
        <div className="download-history-heading">
          <div><p className="eyebrow">ON THIS DEVICE</p><h2 id="download-history-title">Recent download selections</h2></div>
          {history.items.length ? <button type="button" onClick={history.clear}>Clear history</button> : null}
        </div>
        {history.items.length ? (
          <ul>{history.items.map((item) => <li key={item.slug}><span>{item.title}</span><time dateTime={item.time}>{new Date(item.time).toLocaleString()}</time></li>)}</ul>
        ) : <p className="content-note">No downloads selected in this browser yet. This list stays in local browser storage.</p>}
      </section>
    </div>
  );
}
