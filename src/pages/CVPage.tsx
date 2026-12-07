import { PageIntro } from "../components/PageIntro";
import { resumeContent } from "../data/content";
import { usePublicContent } from "../hooks/usePublicContent";
import { publicUrl } from "../lib/publicUrl";

export function CVPage() {
  const resumes = usePublicContent("resume", resumeContent);
  const cv = resumes[0];
  const fileUrl = publicUrl(cv?.file_path ?? "/cv/wali-hassan-cv.pdf");
  const fileName = cv?.file_name ?? "Wali_Hassan_Advanced_Professional_CV.pdf";

  return (
    <div className="inner-page cv-page">
      <PageIntro
        index="06"
        eyebrow="RESUME / ORIGINAL PDF"
        title="The professional overview."
        description="View or download the original CV supplied for this website. Its content has not been rewritten."
      />
      <div className="cv-actions">
        <a className="button button-primary" href={fileUrl} download={fileName}>Download original CV <span aria-hidden="true">↓</span></a>
        <a className="button button-quiet" href={fileUrl} target="_blank" rel="noreferrer">Open / print PDF <span aria-hidden="true">↗</span></a>
      </div>
      <div className="cv-preview-wrap">
        <iframe className="cv-preview" src={`${fileUrl}#view=FitH`} title="Wali Hassan original CV PDF" />
      </div>
      <p className="content-note">If your browser doesn’t display PDFs inline, use “Open / print PDF” or download the file.</p>
    </div>
  );
}
