import { QRCodeSVG } from "qrcode.react";
import type { AppData, PublicContent } from "../data/content";

type ApkDownloadPanelProps = {
  app: PublicContent<AppData>;
  onDownload?: () => void;
};

export function getDownloadUrl(path: string, fileName: string) {
  let url: URL;
  if (/^https?:\/\//i.test(path)) {
    url = new URL(path);
  } else {
    const base = import.meta.env.BASE_URL.endsWith("/") ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
    url = new URL(`${base}${path.replace(/^\/+/, "")}`, window.location.origin);
  }
  if (url.origin !== window.location.origin) url.searchParams.set("download", fileName);
  return url.href;
}

export function ApkDownloadPanel({ app, onDownload }: ApkDownloadPanelProps) {
  const downloadUrl = getDownloadUrl(app.file_path, app.file_name);
  const isLocal = ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);

  return (
    <div className="apk-download-panel">
      <a className="button button-primary apk-download-button" href={downloadUrl} download={app.file_name} onClick={onDownload}>
        Download APK <span aria-hidden="true">↓</span>
      </a>
      <details className="apk-qr-details">
        <summary>Show download QR code</summary>
        {isLocal ? (
          <p className="content-note">A QR code will be available after the site is hosted at a public URL.</p>
        ) : (
          <div className="apk-qr-code">
            <QRCodeSVG value={downloadUrl} size={160} bgColor="#ffffff" fgColor="#050609" level="M" includeMargin />
            <span>Scans to this APK’s download URL</span>
          </div>
        )}
      </details>
    </div>
  );
}
