import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import { PageIntro } from "../components/PageIntro";
import type { ContentCollection, ContentRow } from "../data/content";
import { supabase, supabaseConfigured } from "../lib/supabase";

const collections: ContentCollection[] = ["projects", "skills", "experience", "education", "apps", "socials", "resume", "profile"];
const uploadTypes = [
  { extensions: [".apk"], mime: "application/vnd.android.package-archive", max: 24 * 1024 * 1024 },
  { extensions: [".pdf"], mime: "application/pdf", max: 10 * 1024 * 1024 },
  { extensions: [".jpg", ".jpeg", ".png", ".webp"], mime: "", max: 8 * 1024 * 1024 },
];

type EntryRow = ContentRow & { id: string; updated_at: string };
type UploadedFile = { url: string; name: string; size: number; sha256: string; kind: "apk" | "pdf" | "image" };

async function sha256Hex(file: File) {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
}

export function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [accessError, setAccessError] = useState("");

  useEffect(() => {
    if (!supabase) {
      setLoadingSession(false);
      return;
    }
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setSession(data.session);
    }).catch(() => {
      if (active) setAccessError("Could not restore the admin session. Check the network and reload this page.");
    }).finally(() => {
      if (active) setLoadingSession(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setAuthorized(false);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !session) {
      setAuthorized(false);
      return;
    }
    const client = supabase;
    let active = true;
    setCheckingRole(true);
    setAccessError("");
    void Promise.resolve().then(() => client.rpc("has_admin_access")).then(({ data, error }) => {
      if (!active) return;
      setAuthorized(!error && data === true);
      setAccessError(error ? "Could not confirm admin access. Check the database migration and try again." : "");
      setCheckingRole(false);
    }).catch(() => {
      if (!active) return;
      setAuthorized(false);
      setAccessError("Could not confirm admin access. Check your connection and the database migration.");
      setCheckingRole(false);
    });
    return () => { active = false; };
  }, [session]);

  if (!supabaseConfigured || !supabase) {
    return <AdminSetupState />;
  }
  if (loadingSession || checkingRole) {
    return <AdminStatusState message="Checking the secure admin session…" />;
  }
  if (!session) {
    return <AdminLogin />;
  }
  if (!authorized) {
    return <AdminAccessDenied error={accessError} />;
  }
  return <AdminWorkspace session={session} />;
}

function AdminSetupState() {
  return (
    <div className="inner-page admin-page">
      <PageIntro index="09" eyebrow="ADMIN / SETUP REQUIRED" title="The control room is not connected." description="Add your Supabase project URL and publishable key, then apply the included migration before signing in." />
      <div className="admin-message-card">
        <h2>Secure setup steps</h2>
        <ol>
          <li>Copy <code>.env.example</code> to <code>.env.local</code> and fill in the Supabase project URL and publishable key.</li>
          <li>Run the migration in <code>supabase/migrations/</code> using the Supabase SQL editor.</li>
          <li>Create your own Auth user in the Supabase dashboard, then allowlist its user ID in <code>public.admin_users</code>.</li>
          <li>Restart the dev server. Public sign-up is intentionally absent from this page.</li>
        </ol>
        <p>The browser key is publishable. Database policies enforce access; no service-role key belongs in this website.</p>
      </div>
    </div>
  );
}

function AdminStatusState({ message }: { message: string }) {
  return <div className="inner-page admin-page"><p className="admin-status" role="status">{message}</p></div>;
}

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (signInError) setError("Sign-in failed. Check the email and password, then try again.");
  }

  return (
    <div className="inner-page admin-page">
      <PageIntro index="09" eyebrow="ADMIN / SIGN IN" title="Authorized access only." description="Sign in with the admin user created in your Supabase dashboard. This page does not provide public account creation." />
      <form className="admin-form admin-login" onSubmit={handleSubmit}>
        <label htmlFor="admin-email">Email</label>
        <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
        <label htmlFor="admin-password">Password</label>
        <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
        {error ? <p className="admin-error" role="alert">{error}</p> : null}
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}

function AdminAccessDenied({ error }: { error: string }) {
  return (
    <div className="inner-page admin-page">
      <PageIntro index="09" eyebrow="ADMIN / ACCESS CHECK" title={error ? "Admin access could not be confirmed." : "This account is not an admin."} description={error ? "The role check did not complete. Check the connection or migration, then retry." : "Your account is authenticated, but it is not listed in the protected admin allowlist."} />
      {error ? <p className="admin-error" role="alert">{error}</p> : null}
      <button className="button button-quiet" type="button" onClick={() => void supabase?.auth.signOut()}>Sign out</button>
    </div>
  );
}

function AdminWorkspace({ session }: { session: Session }) {
  const [entries, setEntries] = useState<EntryRow[]>([]);
  const [collection, setCollection] = useState<ContentCollection>("projects");
  const [entryId, setEntryId] = useState("");
  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dataJson, setDataJson] = useState("{}\n");
  const [published, setPublished] = useState(true);
  const [sortOrder, setSortOrder] = useState("0");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [uploaded, setUploaded] = useState<UploadedFile | null>(null);

  async function reloadEntries() {
    if (!supabase) return;
    const { data, error: loadError } = await supabase
      .from("site_content")
      .select("id, collection, slug, title, description, data, published, sort_order, updated_at")
      .order("collection", { ascending: true })
      .order("sort_order", { ascending: true });
    if (loadError) {
      setError("Could not load content. Confirm the migration and row security policies are applied.");
      return;
    }
    setEntries((data ?? []) as EntryRow[]);
    setError("");
  }

  useEffect(() => { void reloadEntries(); }, []);

  function clearEditor() {
    setEntryId("");
    setSlug("");
    setTitle("");
    setDescription("");
    setDataJson("{}\n");
    setPublished(true);
    setSortOrder("0");
    setNotice("");
    setError("");
  }

  function editEntry(entry: EntryRow) {
    setEntryId(entry.id);
    setCollection(entry.collection);
    setSlug(entry.slug);
    setTitle(entry.title);
    setDescription(entry.description);
    setDataJson(`${JSON.stringify(entry.data, null, 2)}\n`);
    setPublished(entry.published);
    setSortOrder(String(entry.sort_order));
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      setError("Use a lowercase slug with letters, numbers, and single hyphens.");
      return;
    }
    let parsed: unknown;
    try { parsed = JSON.parse(dataJson); } catch { setError("The content data must be valid JSON."); return; }
    if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") {
      setError("The content data must be a JSON object.");
      return;
    }
    if (!validateCollectionData(collection, parsed as Record<string, unknown>)) {
      setError(`The JSON is missing a required field for ${collection}. Review the field guide below.`);
      return;
    }

    setBusy(true);
    setError("");
    const values = {
      collection, slug, title: title.trim(), description: description.trim(),
      data: parsed as Record<string, unknown>, published, sort_order: Number(sortOrder), updated_at: new Date().toISOString(),
    };
    const result = entryId
      ? await supabase.from("site_content").update(values).eq("id", entryId)
      : await supabase.from("site_content").insert(values);
    setBusy(false);
    if (result.error) {
      setError(result.error.code === "23505" ? "That slug already exists in this collection." : "Save failed. Check the RLS migration and required content fields.");
      return;
    }
    setNotice("Content saved.");
    await reloadEntries();
    clearEditor();
    setNotice("Content saved.");
  }

  async function deleteEntry(entry: EntryRow) {
    if (!supabase || !window.confirm(`Delete “${entry.title}”? This removes the content row.`)) return;
    const { error: deleteError } = await supabase.from("site_content").delete().eq("id", entry.id);
    if (deleteError) setError("Delete failed. Check the RLS policies.");
    else {
      setNotice("Content deleted.");
      await reloadEntries();
      if (entryId === entry.id) clearEditor();
    }
  }

  async function uploadAsset(file: File) {
    if (!supabase) return;
    const extension = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
    const rule = uploadTypes.find((item) => item.extensions.includes(extension));
    if (!rule || file.size > rule.max || (file.type && rule.mime && file.type !== rule.mime)) {
      setError("Allowed files: APK up to 24 MiB, PDF up to 10 MiB, or JPG/PNG/WebP image up to 8 MiB.");
      return;
    }
    setBusy(true);
    setNotice("");
    setError("");
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");
    const path = `${session.user.id}/${Date.now()}-${safeName}`;
    const contentType = file.type || rule.mime;
    const { error: uploadError } = await supabase.storage.from("public-assets").upload(path, file, { contentType, upsert: false });
    setBusy(false);
    if (uploadError) {
      setError("Upload failed. Check the public-assets bucket and storage RLS policies.");
      return;
    }
    const { data } = supabase.storage.from("public-assets").getPublicUrl(path);
    setNotice(`Uploaded. Public URL: ${data.publicUrl}`);
    let sha256 = "";
    try { sha256 = await sha256Hex(file); } catch { /* hashing needs a secure (https) browser context */ }
    setUploaded({ url: data.publicUrl, name: file.name, size: file.size, sha256, kind: extension === ".apk" ? "apk" : extension === ".pdf" ? "pdf" : "image" });
  }

  function fillEditorFromUpload(target: "apps" | "resume") {
    if (!uploaded) return;
    setEntryId("");
    setCollection(target);
    setSlug("");
    setTitle("");
    setDescription("");
    setPublished(true);
    setSortOrder("0");
    setError("");
    setNotice("Template filled from the uploaded file. Complete the empty fields, then save.");
    const record = target === "apps"
      ? { version: "", package_id: "", file_name: uploaded.name, file_path: uploaded.url, icon_path: "", file_bytes: uploaded.size, sha256: uploaded.sha256, category: "", source: "Uploaded through the admin panel." }
      : { file_path: uploaded.url, file_name: uploaded.name };
    setDataJson(`${JSON.stringify(record, null, 2)}\n`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const selectedEntries = entries.filter((entry) => entry.collection === collection);

  return (
    <div className="inner-page admin-page">
      <div className="admin-topline">
        <div><p className="eyebrow"><span className="status-dot" /> SECURE CONTENT WORKSPACE</p><p className="admin-user">Signed in as {session.user.email}</p></div>
        <button className="button button-quiet" type="button" onClick={() => void supabase?.auth.signOut()}>Sign out</button>
      </div>
      <PageIntro index="09" eyebrow="ADMIN / CONTENT" title="Manage the universe." description="Content changes are checked by Supabase Auth and row-level database policies. Public pages only read entries marked published." />

      <div className="admin-workspace-grid">
        <section className="admin-entries" aria-labelledby="admin-content-heading">
          <div className="admin-list-heading">
            <div><p className="eyebrow">CONTENT LIBRARY</p><h2 id="admin-content-heading">Entries</h2></div>
            <label className="admin-collection-select">Collection
              <select value={collection} onChange={(event) => { setCollection(event.target.value as ContentCollection); clearEditor(); }}>
                {collections.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>
          <button className="button button-primary admin-new-button" type="button" onClick={clearEditor}>New entry <span aria-hidden="true">＋</span></button>
          <ul className="admin-entry-list">
            {selectedEntries.map((entry) => (
              <li key={entry.id}>
                <div><strong>{entry.title}</strong><small>{entry.slug} · {entry.published ? "Published" : "Draft"}</small></div>
                <div className="admin-entry-actions">
                  <button type="button" onClick={() => editEntry(entry)}>Edit</button>
                  <button type="button" className="danger-action" onClick={() => void deleteEntry(entry)}>Delete</button>
                </div>
              </li>
            ))}
            {selectedEntries.length === 0 ? <li className="admin-empty">No {collection} entries yet.</li> : null}
          </ul>
        </section>

        <section className="admin-editor-section" aria-labelledby="admin-editor-heading">
          <form className="admin-form admin-editor" onSubmit={saveEntry}>
            <div><p className="eyebrow">{entryId ? "EDIT ENTRY" : "NEW ENTRY"}</p><h2 id="admin-editor-heading">Content editor</h2></div>
            <label htmlFor="entry-collection">Collection</label>
            <select id="entry-collection" value={collection} onChange={(event) => { setCollection(event.target.value as ContentCollection); clearEditor(); }}>
              {collections.map((item) => <option key={item}>{item}</option>)}
            </select>
            <label htmlFor="entry-slug">Slug</label>
            <input id="entry-slug" required maxLength={80} value={slug} onChange={(event) => setSlug(event.target.value)} placeholder="example-project" />
            <label htmlFor="entry-title">Title</label>
            <input id="entry-title" required maxLength={140} value={title} onChange={(event) => setTitle(event.target.value)} />
            <label htmlFor="entry-description">Description</label>
            <textarea id="entry-description" rows={3} maxLength={1200} value={description} onChange={(event) => setDescription(event.target.value)} />
            <label htmlFor="entry-sort-order">Display order</label>
            <input id="entry-sort-order" type="number" min="0" max="9999" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} />
            <label htmlFor="entry-data">Structured data (JSON)</label>
            <textarea id="entry-data" className="json-editor" rows={11} value={dataJson} onChange={(event) => setDataJson(event.target.value)} spellCheck={false} />
            <label className="published-toggle"><input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} /> Published on the public site</label>
            <div className="admin-form-actions">
              <button className="button button-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Save entry"}</button>
              <button className="button button-quiet" type="button" onClick={clearEditor}>Clear</button>
            </div>
            {error ? <p className="admin-error" role="alert">{error}</p> : null}
            {notice ? <p className="admin-notice" role="status">{notice}</p> : null}
          </form>

          <section className="asset-upload-section" aria-labelledby="asset-upload-heading">
            <p className="eyebrow">PUBLIC ASSETS</p>
            <h2 id="asset-upload-heading">Upload APK, CV, or image</h2>
            <p>Files uploaded here are public downloads. Choose files you intend to publish.</p>
            <label htmlFor="admin-asset">Select file</label>
            <input id="admin-asset" type="file" accept=".apk,.pdf,.jpg,.jpeg,.png,.webp" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadAsset(file); event.currentTarget.value = ""; }} />
            {uploaded ? (
              <div className="upload-result" role="status">
                <p><strong>{uploaded.name}</strong> · {(uploaded.size / (1024 * 1024)).toFixed(2)} MiB</p>
                {uploaded.sha256 ? <p className="upload-hash">SHA-256: <code>{uploaded.sha256}</code></p> : <p className="content-note">SHA-256 could not be computed in this browser context.</p>}
                <p className="upload-hash">Public URL: <code>{uploaded.url}</code></p>
                <div className="admin-form-actions">
                  {uploaded.kind === "apk" ? <button className="button button-quiet" type="button" onClick={() => fillEditorFromUpload("apps")}>Use as APK record</button> : null}
                  {uploaded.kind === "pdf" ? <button className="button button-quiet" type="button" onClick={() => fillEditorFromUpload("resume")}>Use as CV record</button> : null}
                </div>
                {uploaded.kind === "apk" ? <p className="content-note">The template fills the file path, size and checksum. Version, package ID, icon and category still need your input. Read the package and version from the APK with <code>tools/apk-info.py</code>.</p> : null}
              </div>
            ) : null}
          </section>
        </section>
      </div>

      <details className="admin-schema-guide">
        <summary>Structured data field guide</summary>
        <dl>
          <div><dt>projects</dt><dd><code>{'{ "category": "...", "technologies": ["..."], "repository": "https://...", "featured": false }'}</code></dd></div>
          <div><dt>skills</dt><dd><code>{'{ "items": ["...", "..."] }'}</code></dd></div>
          <div><dt>education</dt><dd><code>{'{ "period": "...", "result": "...", "place": "..." }'}</code></dd></div>
          <div><dt>experience</dt><dd><code>{'{ "organization": "...", "period": "...", "arrangement": "..." }'}</code></dd></div>
          <div><dt>apps</dt><dd><code>{'{ "version": "1.0", "package_id": "...", "file_name": "...apk", "file_path": "...", "icon_path": "...", "file_bytes": 123, "sha256": "64 hex chars", "category": "...", "source": "..." }'}</code></dd></div>
          <div><dt>socials</dt><dd><code>{'{ "url": "https://...", "verified": true }'}</code></dd></div>
          <div><dt>resume</dt><dd><code>{'{ "file_path": "/cv/or-public-url.pdf", "file_name": "cv.pdf" }'}</code></dd></div>
          <div><dt>profile</dt><dd><code>{'{ "email": "...", "phone": "...", "location": "..." }'}</code></dd></div>
        </dl>
      </details>
    </div>
  );
}

function validateCollectionData(collection: ContentCollection, data: Record<string, unknown>) {
  if (collection === "projects") {
    return typeof data.category === "string" && Array.isArray(data.technologies)
      && typeof data.repository === "string" && data.repository.startsWith("https://")
      && typeof data.featured === "boolean";
  }
  if (collection === "skills") return Array.isArray(data.items) && data.items.every((item) => typeof item === "string");
  if (collection === "apps") {
    return typeof data.version === "string" && typeof data.package_id === "string"
      && typeof data.file_name === "string" && typeof data.file_path === "string"
      && typeof data.icon_path === "string" && typeof data.file_bytes === "number"
      && typeof data.sha256 === "string" && /^[a-f0-9]{64}$/i.test(data.sha256)
      && typeof data.category === "string" && typeof data.source === "string";
  }
  if (collection === "socials") return typeof data.url === "string" && data.url.startsWith("https://") && typeof data.verified === "boolean";
  if (collection === "resume") return typeof data.file_path === "string" && typeof data.file_name === "string";
  if (collection === "profile") return typeof data.email === "string" && typeof data.phone === "string" && typeof data.location === "string";
  if (collection === "education") return typeof data.period === "string" && typeof data.result === "string" && typeof data.place === "string";
  return typeof data.organization === "string" && typeof data.period === "string" && typeof data.arrangement === "string";
}
