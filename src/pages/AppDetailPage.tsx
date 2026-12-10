import { Link, useParams } from "react-router-dom";
import { ApkDownloadPanel } from "../components/ApkDownloadPanel";
import { PageIntro } from "../components/PageIntro";
import { appContent } from "../data/content";
import { usePublicContent } from "../hooks/usePublicContent";
import { useDownloadHistory } from "../hooks/useDownloadHistory";
import { NotFoundPage } from "./NotFoundPage";
import { publicUrl } from "../lib/publicUrl";

const permissionLabels: Record<string, string> = {
  "android.permission.INTERNET": "Access the internet",
  "android.permission.ACCESS_NETWORK_STATE": "Check network connectivity",
  "android.permission.RECORD_AUDIO": "Record audio (microphone)",
  "android.permission.POST_NOTIFICATIONS": "Show notifications",
  "android.permission.USE_BIOMETRIC": "Use biometric authentication",
  "android.permission.USE_FINGERPRINT": "Use fingerprint authentication",
  "com.google.android.providers.gsf.permission.READ_GSERVICES": "Read Google services settings",
  "android.permission.WAKE_LOCK": "Keep the device awake",
  "android.permission.RECEIVE_BOOT_COMPLETED": "Run after the device starts",
  "android.permission.VIBRATE": "Use vibration",
  "android.permission.FOREGROUND_SERVICE": "Run foreground services",
  "android.permission.FOREGROUND_SERVICE_SPECIAL_USE": "Run special-use foreground services",
};

function displaySize(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MiB`;
}

export function AppDetailPage() {
  const { slug } = useParams();
  const app = usePublicContent("apps", appContent).find((item) => item.slug === slug);
  const { recordDownload } = useDownloadHistory();
  if (!app) return <NotFoundPage />;

  return (
    <article className="inner-page app-detail-page">
      <PageIntro index="APK" eyebrow={`ANDROID APP / ${app.category}`} title={app.title} description={app.description} />
      <div className="app-detail-layout">
        <div className="app-detail-main">
          <div className="app-detail-heading">
            <img src={publicUrl(app.icon_path)} alt={`${app.title} app icon`} width="88" height="88" />
            <div><span className="debug-badge">{app.build_type ? `${app.build_type.toUpperCase()} APK` : "APK"}</span><p>Version {app.version} · {displaySize(app.file_bytes)}</p></div>
          </div>
          <p className="content-note">{app.source}</p>
          <h2>File checksum</h2>
          <p className="checksum-block"><span>SHA-256</span><code>{app.sha256}</code></p>
          <h2>Package</h2>
          <p className="package-id">{app.package_id}</p>
          {app.min_sdk ? <p className="content-note">Requires Android API {app.min_sdk} or newer{app.target_sdk ? ` · built for API ${app.target_sdk}` : ""}{app.version_code ? ` · version code ${app.version_code}` : ""}.</p> : null}
          {app.permissions && app.permissions.length > 0 ? (
            <>
              <h2>Permissions requested</h2>
              <ul className="permission-list">
                {app.permissions.map((permission) => <li key={permission}>{permissionLabels[permission] ?? permission}</li>)}
              </ul>
            </>
          ) : null}
          {app.original_file_name ? <p className="content-note">Original file name: {app.original_file_name}</p> : null}
          {app.signing ? <p className="content-note">{app.signing}</p> : null}
          <p className="content-note">This APK has not been installed or device-tested here. Android’s normal confirmation step remains part of installation.</p>
          <Link className="text-link" to="/apps">Back to APK center</Link>
        </div>
        <aside className="app-detail-download">
          <ApkDownloadPanel app={app} onDownload={() => recordDownload(app.slug, app.title)} />
        </aside>
      </div>
    </article>
  );
}
