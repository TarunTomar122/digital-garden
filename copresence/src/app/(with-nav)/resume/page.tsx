import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "/resume",
  "Resume",
  "Read Tarat's story, work experience, projects, and achievements, and download a resume."
);

import ResumeViewer, { ResumeDownloadButton } from "@/components/ResumeViewer";
import { generateResumeHtml } from "@/lib/resume-generate";


export default async function ResumePage() {
  const { html } = await generateResumeHtml();

  return (
    <main className="raw-doc">
      <div className="raw-doc-inner">
        {/* The story carries its own name header, so the page head stays a quiet aside. */}
        <header className="resume-head">
          <h1 className="sr-only">Resume</h1>
          <p className="note">
            Resumes are useless... I&apos;d rather tell you my story.
          </p>
          <ResumeDownloadButton html={html} />
        </header>
        <ResumeViewer html={html} />
      </div>
    </main>
  );
}
