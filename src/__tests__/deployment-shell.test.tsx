// Runtime validation coverage for the Vercel portal shell and employee letterhead.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "../App";
import { SystemDocumentationHub } from "../components/SystemDocumentationHub";
import { defaultDrivePdfs, extractDriveEmbedUrl } from "../components/GoogleDrivePdfViewer";
import { defaultDriveVideos } from "../components/GoogleDriveVideoPlayer";
import { OfficialDocumentLetterhead } from "../employee/portal-ui";

describe("Vercel portal shell", () => {
  it("renders the admin and employee portal controls beside the system title", () => {
    const markup = renderToStaticMarkup(<App />);

    expect(markup).toContain("SLTMOBITEL Quarters Management System");
    expect(markup).toContain('aria-label="Admin Portal"');
    expect(markup).toContain('aria-label="Employee Portal"');
  });

  it("renders the employee document with the SLTMOBITEL letterhead", () => {
    const markup = renderToStaticMarkup(
      <OfficialDocumentLetterhead title="Test Report" refNo="QMS-TEST-01" dateStr="2026-12-31">
        <p>Report content</p>
      </OfficialDocumentLetterhead>,
    );

    expect(markup).toContain('src="/sltmobitel-logo.webp"');
    expect(markup).toContain("SRI LANKA TELECOM PLC");
    expect(markup).toContain("Ref: QMS-TEST-01");
  });

  it("shows the report-based portal guides and source scope", () => {
    const markup = renderToStaticMarkup(<SystemDocumentationHub />);

    expect(markup).toContain("57 pages");
    expect(markup).toContain("Admin Portal Guide");
    expect(markup).toContain("Employee Portal Guide");
    expect(markup).toContain("Report-based guide");
    expect(markup).not.toContain("Documentation Draft");
  });

  it("uses the supplied walkthrough video and report PDF links", () => {
    expect(defaultDriveVideos[0].driveUrl).toBe(
      "https://drive.google.com/file/d/1tPTcq1rVcgysTKA2v45PS3qJXxrxyT4w/view?usp=sharing",
    );

    const report = defaultDrivePdfs.find((document) => document.id === "slt-qms-report");
    if (!report) throw new Error("The QMS report PDF is missing from the document list");
    expect(report?.title).toBe("SLT -  QMS Report.pdf");
    expect(report?.driveUrl).toBe(
      "https://drive.google.com/file/d/1Xx9B6rxZJDPZn5EOoOuhiqOidBrTATTK/view?usp=sharing",
    );
    expect(extractDriveEmbedUrl(report.driveUrl)).toBe(
      "https://drive.google.com/file/d/1Xx9B6rxZJDPZn5EOoOuhiqOidBrTATTK/preview",
    );
  });
});
